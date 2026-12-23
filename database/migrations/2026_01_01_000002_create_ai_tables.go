package migrations

import (
	"context"

	"go.laravel.com/ai"
)

func createAITables(ctx context.Context) error {
	return ai.CreateTables(ctx)
}
