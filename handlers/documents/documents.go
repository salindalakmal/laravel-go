package documents

import (
	"io"
	"strings"
	"time"
	"unicode/utf8"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/queue"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/jobs"
	"app/models"
)

type documentSummary struct {
	ID        int64                 `json:"id"`
	Title     string                `json:"title"`
	Status    models.DocumentStatus `json:"status"`
	Preview   string                `json:"preview"`
	Chunks    int                   `json:"chunks"`
	UpdatedAt time.Time             `json:"updated_at"`
	CreatedAt time.Time             `json:"created_at"`
}

type StoreDocument struct {
	Title   string      `json:"title"`
	Content string      `json:"content"`
	File    *web.Upload `json:"file"`
}

func (f *StoreDocument) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Content, rule.Max(200000)),
		rule.Field(&f.File, rule.File, rule.Extensions("md", "markdown", "txt"), rule.Max(2048)),
	)
}

type UpdateDocument struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

func (f *UpdateDocument) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Content, rule.Required, rule.Max(200000)),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	documents, err := model.Query[models.Document]().
		WhereEq("user_id", user.ID).
		WithCount("chunks").
		Latest("updated_at").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	summaries := make([]documentSummary, len(documents))
	for i, document := range documents {
		summaries[i] = summarize(document)
	}

	return inertia.Render("Documents/Index", inertia.Props{"documents": summaries})
}

func Show(r *web.Request) *web.Response {
	document, err := model.FromRoute[models.Document](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateDocument(&document)); err != nil {
		return web.Fail(err)
	}

	chunks, err := model.Query[models.DocumentChunk]().WhereEq("document_id", document.ID).Count(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Documents/Show", inertia.Props{
		"document":   document,
		"chunkCount": chunks,
	})
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Documents/Create")
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreDocument]()
	if err != nil {
		return web.Fail(err)
	}

	content := form.Content
	if form.File != nil {
		file, err := form.File.Open()
		if err != nil {
			return web.Fail(err)
		}
		defer file.Close()

		data, err := io.ReadAll(file)
		if err != nil {
			return web.Fail(err)
		}
		content = strings.TrimPrefix(string(data), "\ufeff")
	}

	if strings.TrimSpace(content) == "" {
		return web.Invalid("content", "Write some content or upload a Markdown or text file.")
	}

	document := models.Document{
		UserID:  models.CurrentUser(r).ID,
		Title:   form.Title,
		Content: content,
		Status:  models.DocumentStatusPending,
	}
	if err := model.Create(r, &document); err != nil {
		return web.Fail(err)
	}

	if _, err := queue.Dispatch(r, jobs.IndexDocument{DocumentID: document.ID}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Document saved and queued for indexing.")

	return web.RedirectRoute("documents.show", &document)
}

func Edit(r *web.Request) *web.Response {
	document, err := model.FromRoute[models.Document](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateDocument(&document)); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Documents/Edit", inertia.Props{"document": document})
}

func Update(r *web.Request) *web.Response {
	document, err := model.FromRoute[models.Document](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateDocument(&document)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateDocument]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &document, db.Values{
		"title":   form.Title,
		"content": form.Content,
		"status":  models.DocumentStatusPending,
	}); err != nil {
		return web.Fail(err)
	}

	if _, err := queue.Dispatch(r, jobs.IndexDocument{DocumentID: document.ID}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Changes saved and the document is being re-indexed.")

	return web.RedirectRoute("documents.show", &document)
}

func Destroy(r *web.Request) *web.Response {
	document, err := model.FromRoute[models.Document](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteDocument(&document)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &document); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Document deleted.")

	return web.RedirectRoute("documents.index")
}

func summarize(document models.Document) documentSummary {
	chunks := 0
	if document.ChunksCount != nil {
		chunks = *document.ChunksCount
	}

	return documentSummary{
		ID:        document.ID,
		Title:     document.Title,
		Status:    document.Status,
		Preview:   preview(document.Content, 180),
		Chunks:    chunks,
		UpdatedAt: document.UpdatedAt,
		CreatedAt: document.CreatedAt,
	}
}

func preview(content string, limit int) string {
	content = strings.Join(strings.Fields(content), " ")
	if utf8.RuneCountInString(content) <= limit {
		return content
	}

	runes := []rune(content)
	return strings.TrimSpace(string(runes[:limit])) + "…"
}
