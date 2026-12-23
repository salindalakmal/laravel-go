package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createDocumentChunksTable(ctx context.Context) error {
	return schema.Create(ctx, "document_chunks", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("document_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("title")
		table.Text("content")
		table.Integer("chunk_index")
		// Embeddings are stored as bracketed float lists because the bundled
		// PostgreSQL build doesn't ship the pgvector extension.
		table.Text("embedding")
		table.Timestamps()

		table.Index("user_id")
		table.Index("document_id", "chunk_index")
	})
}
