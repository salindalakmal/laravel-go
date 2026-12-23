package dashboard

import (
	"time"

	"go.laravel.com/ai"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

type DocumentSummary struct {
	ID        int64                 `json:"id"`
	Title     string                `json:"title"`
	Status    models.DocumentStatus `json:"status"`
	UpdatedAt time.Time             `json:"updated_at"`
}

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	documents := model.Query[models.Document]().WhereEq("user_id", user.ID)
	total, err := documents.Count(r)
	if err != nil {
		return web.Fail(err)
	}

	ready, err := model.Query[models.Document]().
		WhereEq("user_id", user.ID).
		WhereEq("status", models.DocumentStatusReady).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}

	pending, err := model.Query[models.Document]().
		WhereEq("user_id", user.ID).
		WhereEq("status", models.DocumentStatusPending).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}

	chunks, err := model.Query[models.DocumentChunk]().WhereEq("user_id", user.ID).Count(r)
	if err != nil {
		return web.Fail(err)
	}

	conversations, err := ai.Conversations().ListFor(r, ai.OwnerFromContext(r), 50)
	if err != nil {
		return web.Fail(err)
	}

	recent, err := model.Query[models.Document]().
		WhereEq("user_id", user.ID).
		Latest("updated_at").
		Limit(5).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	recentSummaries := make([]DocumentSummary, len(recent))
	for i, document := range recent {
		recentSummaries[i] = DocumentSummary{
			ID:        document.ID,
			Title:     document.Title,
			Status:    document.Status,
			UpdatedAt: document.UpdatedAt,
		}
	}

	return inertia.Render("Dashboard", inertia.Props{
		"stats": inertia.Props{
			"documents":     total,
			"ready":         ready,
			"pending":       pending,
			"chunks":        chunks,
			"conversations": len(conversations),
		},
		"recentDocuments": recentSummaries,
	})
}
