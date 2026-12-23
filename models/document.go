package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/model"
)

type DocumentStatus string

const (
	DocumentStatusPending DocumentStatus = "pending"
	DocumentStatusReady   DocumentStatus = "ready"
	DocumentStatusFailed  DocumentStatus = "failed"
)

type Document struct {
	model.Model

	ID        int64          `json:"id"`
	UserID    int64          `json:"user_id"`
	Title     string         `json:"title"`
	Content   string         `json:"content"`
	Status    DocumentStatus `json:"status" db:",default"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`

	User        *User           `json:"user,omitzero" model:"belongs_to"`
	Chunks      []DocumentChunk `json:"chunks,omitzero" model:"has_many"`
	ChunksCount *int            `json:"chunks_count,omitzero" model:"count"`
}

func UpdateDocument(document *Document) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == document.UserID)
	}
}

func DeleteDocument(document *Document) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == document.UserID)
	}
}
