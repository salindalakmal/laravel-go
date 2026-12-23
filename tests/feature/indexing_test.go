package feature_test

import (
	"errors"
	"strings"
	"testing"

	"go.laravel.com/ai"
	"go.laravel.com/aitest"
	"go.laravel.com/model"

	"app/actions"
	"app/database/factories"
	"app/jobs"
	"app/models"
	"app/tests"
)

func TestIndexDocumentEmbedsAndStoresChunks(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	document := client.Create(factories.Document.For(user), func(document *models.Document) {
		document.Title = "Deployment notes"
		document.Content = "Deploy on Tuesdays.\n\nRoll back with the previous tag."
		document.Status = models.DocumentStatusPending
	})

	embeddings := aitest.FakeEmbeddings(client)

	client.Attempt(jobs.IndexDocument{DocumentID: document.ID}).AssertSucceeded()

	embeddings.AssertGenerated(func(request aitest.RecordedEmbedding) bool {
		return request.Dimensions == models.EmbeddingDimensions &&
			request.Purpose == ai.PurposeDocument &&
			request.Contains("Deploy on Tuesdays.")
	})

	chunks, err := model.Query[models.DocumentChunk]().
		WhereEq("document_id", document.ID).
		OrderBy("chunk_index").
		Get(client.Context())
	if err != nil {
		t.Fatalf("loading chunks: %v", err)
	}
	if len(chunks) != 1 {
		t.Fatalf("created %d chunks, want 1", len(chunks))
	}

	chunk := chunks[0]
	if chunk.UserID != user.ID {
		t.Errorf("chunk user_id = %d, want %d", chunk.UserID, user.ID)
	}
	if chunk.Title != "Deployment notes" {
		t.Errorf("chunk title = %q, want %q", chunk.Title, "Deployment notes")
	}
	if len(chunk.Embedding) != models.EmbeddingDimensions {
		t.Errorf("embedding dimensions = %d, want %d", len(chunk.Embedding), models.EmbeddingDimensions)
	}
	if !strings.Contains(chunk.Content, "Roll back with the previous tag.") {
		t.Errorf("chunk content = %q, want it to include both paragraphs", chunk.Content)
	}

	updated, err := model.Find[models.Document](client.Context(), document.ID)
	if err != nil {
		t.Fatalf("reloading document: %v", err)
	}
	if updated.Status != models.DocumentStatusReady {
		t.Errorf("document status = %q, want %q", updated.Status, models.DocumentStatusReady)
	}
}

func TestIndexDocumentSplitsLongContentIntoMultipleChunks(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	paragraph := strings.Repeat("knowledge ", 200)
	document := client.Create(factories.Document.For(user), func(document *models.Document) {
		document.Content = paragraph + "\n\n" + paragraph
	})

	sch := aitest.FakeEmbeddings(client)

	client.Attempt(jobs.IndexDocument{DocumentID: document.ID}).AssertSucceeded()

	chunks, err := model.Query[models.DocumentChunk]().WhereEq("document_id", document.ID).Get(client.Context())
	if err != nil {
		t.Fatalf("loading chunks: %v", err)
	}
	if len(chunks) < 2 {
		t.Fatalf("created %d chunks, want at least 2", len(chunks))
	}

	sch.AssertGeneratedTimes(1)
}

func TestIndexDocumentFailureLeavesTheDocumentRetryable(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	document := client.Create(factories.Document.For(user))

	embeddings := aitest.FakeEmbeddings(client).RespondErr(errors.New("provider unavailable"))

	client.Attempt(jobs.IndexDocument{DocumentID: document.ID}).AssertFailed()

	embeddings.AssertGeneratedTimes(1)

	_, err := model.Query[models.DocumentChunk]().WhereEq("document_id", document.ID).Count(client.Context())
	if err != nil {
		t.Fatalf("counting chunks: %v", err)
	}
	chunks, err := model.Query[models.DocumentChunk]().WhereEq("document_id", document.ID).Get(client.Context())
	if err != nil {
		t.Fatalf("loading chunks: %v", err)
	}
	if len(chunks) != 0 {
		t.Errorf("stored %d chunks after a failed embedding call, want 0", len(chunks))
	}

	if err := (jobs.IndexDocument{DocumentID: document.ID}).Failed(client.Context(), errors.New("provider unavailable")); err != nil {
		t.Fatalf("running failed hook: %v", err)
	}

	updated, err := model.Find[models.Document](client.Context(), document.ID)
	if err != nil {
		t.Fatalf("reloading document: %v", err)
	}
	if updated.Status != models.DocumentStatusFailed {
		t.Errorf("document status = %q, want %q", updated.Status, models.DocumentStatusFailed)
	}
}

func TestSplitContentKeepsShortParagraphsTogether(t *testing.T) {
	chunks := actions.SplitContent("First paragraph.\n\nSecond paragraph.\n\nThird paragraph.")

	if len(chunks) != 1 {
		t.Fatalf("SplitContent returned %d chunks, want 1", len(chunks))
	}
	if chunks[0] != "First paragraph.\n\nSecond paragraph.\n\nThird paragraph." {
		t.Errorf("chunk = %q", chunks[0])
	}
}

func TestSplitContentOverlapsLongParagraphs(t *testing.T) {
	long := strings.Repeat("a", 2000)
	chunks := actions.SplitContent(long)

	if len(chunks) != 2 {
		t.Fatalf("SplitContent returned %d chunks, want 2", len(chunks))
	}
	if len([]rune(chunks[0])) != 1200 {
		t.Errorf("first chunk length = %d, want 1200", len([]rune(chunks[0])))
	}
	if len([]rune(chunks[1])) != 950 {
		t.Errorf("second chunk length = %d, want 950", len([]rune(chunks[1])))
	}
	if chunks[1][:150] != chunks[0][1050:] {
		t.Errorf("second chunk does not start with the overlapping tail of the first")
	}
}

func TestSplitContentIgnoresBlankContent(t *testing.T) {
	if chunks := actions.SplitContent(" \n\n \t \n\n "); len(chunks) != 0 {
		t.Errorf("SplitContent returned %d chunks for blank content, want 0", len(chunks))
	}
}
