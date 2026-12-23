package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/model"
	"go.laravel.com/queuetest"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/jobs"
	"app/models"
	"app/tests"
)

func TestDocumentsIndexOnlyListsTheUsersOwnDocuments(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)

	client.Create(factories.Document.For(owner), func(document *models.Document) {
		document.Title = "Mine"
	})
	client.Create(factories.Document.For(other), func(document *models.Document) {
		document.Title = "Theirs"
	})

	client.ActingAs(&owner).Get("/documents").
		AssertOK().
		AssertInertia("Documents/Index").
		AssertPropCount("documents", 1).
		AssertProp("documents.0.title", "Mine")
}

func TestUsersCanCreateDocumentsAndQueueIndexing(t *testing.T) {
	client := tests.New(t)
	queued := queuetest.New(client)
	user := client.Create(factories.User)

	client.ActingAs(&user).Post("/documents", url.Values{
		"title":   {"Runbook"},
		"content": {"Restart the service with systemctl restart atlas."},
	}).AssertRedirectContains("/documents/")

	document, err := model.Query[models.Document]().WhereEq("title", "Runbook").First(client.Context())
	if err != nil {
		t.Fatalf("finding created document: %v", err)
	}
	if document.UserID != user.ID {
		t.Errorf("document user_id = %d, want %d", document.UserID, user.ID)
	}
	if document.Status != models.DocumentStatusPending {
		t.Errorf("document status = %q, want %q", document.Status, models.DocumentStatusPending)
	}

	queued.AssertPushed(func(job queuetest.Job[jobs.IndexDocument]) bool {
		return job.Job.DocumentID == document.ID
	})
}

func TestUsersCanUploadMarkdownDocuments(t *testing.T) {
	client := tests.New(t)
	queued := queuetest.New(client)
	user := client.Create(factories.User)

	client.ActingAs(&user).Upload("/documents", url.Values{
		"title": {"Uploaded guide"},
	}, webtest.File{
		Field:   "file",
		Name:    "guide.md",
		Content: []byte("\ufeff# Guide\n\nUploaded body content."),
	}).AssertRedirectContains("/documents/")

	document, err := model.Query[models.Document]().WhereEq("title", "Uploaded guide").First(client.Context())
	if err != nil {
		t.Fatalf("finding uploaded document: %v", err)
	}
	if document.Content != "# Guide\n\nUploaded body content." {
		t.Errorf("document content = %q, want uploaded markdown", document.Content)
	}

	queued.AssertPushed[jobs.IndexDocument]()
}

func TestUploadsRejectUnsupportedFileTypes(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).From("/documents/create").Upload("/documents", url.Values{
		"title": {"Binary"},
	}, webtest.File{
		Field:   "file",
		Name:    "report.pdf",
		Content: []byte("%PDF-1.7 fake"),
	}).AssertRedirectBackWithErrors("file")

	client.AssertDatabaseCount("documents", 0)
}

func TestDocumentCreationRequiresContent(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).From("/documents/create").Post("/documents", url.Values{
		"title": {"Empty"},
	}).AssertRedirectBackWithErrors("content")

	client.AssertDatabaseCount("documents", 0)
}

func TestUsersCanViewAndUpdateTheirOwnDocuments(t *testing.T) {
	client := tests.New(t)
	queued := queuetest.New(client)
	user := client.Create(factories.User)
	document := client.Create(factories.Document.For(user), func(document *models.Document) {
		document.Title = "Original"
		document.Content = "Original content"
		document.Status = models.DocumentStatusReady
	})

	client.ActingAs(&user).Get(fmt.Sprintf("/documents/%d", document.ID)).
		AssertOK().
		AssertInertia("Documents/Show").
		AssertProp("document.title", "Original")

	client.ActingAs(&user).Put(fmt.Sprintf("/documents/%d", document.ID), url.Values{
		"title":   {"Updated"},
		"content": {"Updated content with new details."},
	}).AssertRedirect(fmt.Sprintf("/documents/%d", document.ID))

	updated, err := model.Find[models.Document](client.Context(), document.ID)
	if err != nil {
		t.Fatalf("reloading document: %v", err)
	}
	if updated.Title != "Updated" || updated.Content != "Updated content with new details." {
		t.Errorf("document not updated: %+v", updated)
	}
	if updated.Status != models.DocumentStatusPending {
		t.Errorf("document status = %q, want %q", updated.Status, models.DocumentStatusPending)
	}

	queued.AssertPushed(func(job queuetest.Job[jobs.IndexDocument]) bool {
		return job.Job.DocumentID == document.ID
	})
}

func TestUsersCannotAccessOtherUsersDocuments(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	document := client.Create(factories.Document.For(owner))

	path := fmt.Sprintf("/documents/%d", document.ID)

	client.ActingAs(&other).Get(path).AssertForbidden()
	client.ActingAs(&other).Get(path + "/edit").AssertForbidden()
	client.ActingAs(&other).Put(path, url.Values{
		"title":   {"Hijacked"},
		"content": {"Changed by another user."},
	}).AssertForbidden()
	client.ActingAs(&other).Delete(path).AssertForbidden()

	client.AssertModelExists(&document)
}

func TestUsersCanDeleteTheirOwnDocuments(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	document := client.Create(factories.Document.For(user))

	client.ActingAs(&user).Delete(fmt.Sprintf("/documents/%d", document.ID)).AssertRedirect("/documents")
	client.AssertModelMissing(&document)
}

func TestDashboardSummarizesTheUsersLibrary(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	client.Create(factories.Document.For(user), func(document *models.Document) {
		document.Status = models.DocumentStatusReady
	})
	client.Create(factories.Document.For(user), func(document *models.Document) {
		document.Status = models.DocumentStatusPending
	})
	client.Create(factories.Document)

	client.ActingAs(&user).Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("stats.documents", 2).
		AssertProp("stats.ready", 1).
		AssertProp("stats.pending", 1)
}
