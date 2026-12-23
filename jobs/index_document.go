package jobs

import (
	"context"

	"go.laravel.com/db"

	"app/actions"
	"app/models"
)

type IndexDocument struct {
	DocumentID int64
}

func (j IndexDocument) Handle(ctx context.Context) error {
	return actions.IndexDocument(ctx, j.DocumentID)
}

func (j IndexDocument) Failed(ctx context.Context, err error) error {
	_, updateErr := db.Table("documents").
		WhereEq("id", j.DocumentID).
		Update(ctx, db.Values{"status": models.DocumentStatusFailed})

	return updateErr
}
