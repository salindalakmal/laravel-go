package actions

import (
	"context"
	"fmt"
	"math"
	"regexp"
	"sort"
	"strings"
	"unicode/utf8"

	"go.laravel.com/ai"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

const (
	chunkSize     = 1200
	chunkOverlap  = 150
	minSimilarity = 0.35
)

var paragraphBreak = regexp.MustCompile(`\n\s*\n`)

// Source is a knowledge base passage returned to the answering agent.
type Source struct {
	DocumentID int64  `json:"document_id"`
	Title      string `json:"title"`
	Content    string `json:"content"`
	ChunkIndex int    `json:"chunk_index"`
}

func IndexDocument(ctx context.Context, documentID int64) error {
	document, err := model.Find[models.Document](ctx, documentID)
	if err != nil {
		return err
	}

	if _, err := model.Query[models.DocumentChunk]().WhereEq("document_id", document.ID).Delete(ctx); err != nil {
		return err
	}

	chunks := SplitContent(document.Content)
	if len(chunks) > 0 {
		embedded, err := ai.Embeddings(chunks...).
			Dimensions(models.EmbeddingDimensions).
			ForDocument().
			Cache().
			Run(ctx)
		if err != nil {
			return fmt.Errorf("embedding document %d: %w", document.ID, err)
		}

		rows := make([]models.DocumentChunk, len(chunks))
		for i, content := range chunks {
			rows[i] = models.DocumentChunk{
				DocumentID: document.ID,
				UserID:     document.UserID,
				Title:      document.Title,
				Content:    content,
				ChunkIndex: i,
				Embedding:  models.Embedding(embedded.Embeddings[i]),
			}
		}
		if err := model.CreateMany(ctx, rows); err != nil {
			return err
		}
	}

	_, err = model.Query[models.Document]().
		WhereEq("id", document.ID).
		Update(ctx, db.Values{"status": models.DocumentStatusReady})

	return err
}

func SearchChunks(ctx context.Context, userID int64, query string, limit int) ([]Source, error) {
	embedded, err := ai.Embed(query).
		Dimensions(models.EmbeddingDimensions).
		ForQuery().
		Cache().
		Run(ctx)
	if err != nil {
		return nil, fmt.Errorf("embedding search query: %w", err)
	}

	chunks, err := model.Query[models.DocumentChunk]().
		WhereEq("user_id", userID).
		Get(ctx)
	if err != nil {
		return nil, err
	}

	type scored struct {
		chunk      models.DocumentChunk
		similarity float64
	}

	matches := make([]scored, 0, len(chunks))
	for _, chunk := range chunks {
		similarity := cosineSimilarity(embedded.Embedding, chunk.Embedding)
		if similarity >= minSimilarity {
			matches = append(matches, scored{chunk: chunk, similarity: similarity})
		}
	}

	sort.SliceStable(matches, func(i, j int) bool {
		return matches[i].similarity > matches[j].similarity
	})

	if len(matches) > limit {
		matches = matches[:limit]
	}

	sources := make([]Source, len(matches))
	for i, match := range matches {
		sources[i] = Source{
			DocumentID: match.chunk.DocumentID,
			Title:      match.chunk.Title,
			Content:    match.chunk.Content,
			ChunkIndex: match.chunk.ChunkIndex,
		}
	}

	return sources, nil
}

func cosineSimilarity(a, b []float32) float64 {
	if len(a) == 0 || len(a) != len(b) {
		return 0
	}

	var dot, normA, normB float64
	for i := range a {
		av, bv := float64(a[i]), float64(b[i])
		dot += av * bv
		normA += av * av
		normB += bv * bv
	}
	if normA == 0 || normB == 0 {
		return 0
	}

	return dot / (math.Sqrt(normA) * math.Sqrt(normB))
}

// SplitContent breaks a document into paragraph-aligned chunks of at most
// chunkSize runes, with overlapping windows for paragraphs that are too long.
func SplitContent(content string) []string {
	content = strings.ReplaceAll(content, "\r\n", "\n")

	var chunks []string
	var current strings.Builder

	flush := func() {
		if text := strings.TrimSpace(current.String()); text != "" {
			chunks = append(chunks, text)
		}
		current.Reset()
	}

	for _, paragraph := range paragraphBreak.Split(content, -1) {
		paragraph = strings.TrimSpace(paragraph)
		if paragraph == "" {
			continue
		}

		if utf8.RuneCountInString(paragraph) > chunkSize {
			flush()
			chunks = append(chunks, splitLongParagraph(paragraph)...)
			continue
		}

		if current.Len() > 0 && utf8.RuneCountInString(current.String())+2+utf8.RuneCountInString(paragraph) > chunkSize {
			flush()
		}
		if current.Len() > 0 {
			current.WriteString("\n\n")
		}
		current.WriteString(paragraph)
	}
	flush()

	return chunks
}

func splitLongParagraph(paragraph string) []string {
	runes := []rune(paragraph)
	step := chunkSize - chunkOverlap

	var chunks []string
	for start := 0; start < len(runes); start += step {
		end := min(start+chunkSize, len(runes))
		if text := strings.TrimSpace(string(runes[start:end])); text != "" {
			chunks = append(chunks, text)
		}
		if end == len(runes) {
			break
		}
	}

	return chunks
}
