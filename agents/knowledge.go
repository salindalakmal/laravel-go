package agents

import (
	"context"
	"errors"

	"go.laravel.com/ai"

	"app/actions"
	"app/models"
)

const SearchKnowledgeBaseTool = "search_knowledge_base"

var KnowledgeBase = ai.Agent("knowledge-base").
	Model(ai.Balanced).
	MaxSteps(6).
	Instructions(
		"You answer questions using only the user's personal knowledge base. " +
			"Always call the search_knowledge_base tool before answering a question. " +
			"Answer in clear, concise prose and mention the titles of the documents you relied on. " +
			"If the search returns no relevant passages, say that the knowledge base does not contain the answer instead of guessing.",
	).
	Tools(ai.SimilaritySearchUsing(
		SearchKnowledgeBaseTool,
		"Search the user's knowledge base documents for passages relevant to a question.",
		func(ctx context.Context, query string) ([]actions.Source, error) {
			user := models.CurrentUser(ctx)
			if user == nil {
				return nil, errors.New("authentication required")
			}

			return actions.SearchChunks(ctx, user.ID, query, 6)
		},
	))
