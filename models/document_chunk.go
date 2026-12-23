package models

import (
	"database/sql/driver"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/model"
)

// EmbeddingDimensions matches the embeddings stored in document_chunks and the
// dimensions requested from the embeddings provider.
const EmbeddingDimensions = 1024

// Embedding is stored as bracketed text in document_chunks.embedding instead of
// [db.Vector] so the schema doesn't require the pgvector extension, which the
// local PostgreSQL build doesn't ship.
type Embedding []float32

func (e Embedding) Value() (driver.Value, error) {
	return db.Vector(e).Value()
}

func (e *Embedding) Scan(src any) error {
	var vector db.Vector
	if err := vector.Scan(src); err != nil {
		return err
	}

	*e = Embedding(vector)

	return nil
}

type DocumentChunk struct {
	model.Model

	ID         int64     `json:"id"`
	DocumentID int64     `json:"document_id"`
	UserID     int64     `json:"user_id"`
	Title      string    `json:"title"`
	Content    string    `json:"content"`
	ChunkIndex int       `json:"chunk_index"`
	Embedding  Embedding `json:"-"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`

	Document *Document `json:"document,omitzero" model:"belongs_to"`
}
