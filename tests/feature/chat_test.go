package feature_test

import (
	"encoding/json"
	"strings"
	"testing"

	"go.laravel.com/ai"
	"go.laravel.com/aitest"

	"app/agents"
	"app/database/factories"
	"app/jobs"
	"app/models"
	"app/tests"
)

func TestChatStreamsGroundedAnswersAndPersistsTheConversation(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	chunkText := "Rotate credentials every 90 days."
	document := client.Create(factories.Document.For(user), func(document *models.Document) {
		document.Title = "Security policy"
		document.Content = chunkText
	})

	embeddings := aitest.FakeEmbeddings(client)
	client.Attempt(jobs.IndexDocument{DocumentID: document.ID}).AssertSucceeded()

	embeddings.Respond(aitest.FakeEmbeddingFor(chunkText, models.EmbeddingDimensions))

	answer := "Rotate credentials every 90 days, according to the Security policy."
	fake := aitest.New(client).PreventStrayPrompts()
	fake.Respond(
		aitest.Call(agents.SearchKnowledgeBaseTool, map[string]any{"query": "credential rotation schedule"}),
		aitest.Text(answer),
	)

	response := client.ActingAs(&user).PostJSON("/chat", map[string]any{
		"message": "How often should I rotate credentials?",
	})
	response.AssertOK().AssertHeaderContains("Content-Type", "text/event-stream")

	end := sseEvent(t, response.Body, "stream_end")
	if end["text"] != answer {
		t.Errorf("stream_end text = %v, want %q", end["text"], answer)
	}

	conversationID, _ := end["conversation_id"].(string)
	if conversationID == "" {
		t.Fatalf("stream_end did not include a conversation_id: %v", end)
	}
	if !strings.Contains(response.Body, "text_delta") {
		t.Errorf("response did not stream text_delta events:\n%s", response.Body)
	}

	fake.AssertToolCalled(agents.SearchKnowledgeBaseTool)
	fake.AssertPromptedCount(2)
	fake.AssertPromptedText("rotate credentials")
	embeddings.AssertGenerated(func(request aitest.RecordedEmbedding) bool {
		return request.Purpose == ai.PurposeQuery && request.Contains("credential rotation schedule")
	})

	messages, err := ai.Conversations().Messages(
		client.ActingAs(&user).Context(),
		ai.ConversationID(conversationID),
		ai.OwnerFor(user.ID),
	)
	if err != nil {
		t.Fatalf("loading stored conversation: %v", err)
	}
	if len(messages) < 2 {
		t.Fatalf("stored %d messages, want at least 2", len(messages))
	}
	if got := messages[len(messages)-1].Text(); got != answer {
		t.Errorf("stored final message = %q, want %q", got, answer)
	}

	client.ActingAs(&user).Get("/chat?conversation="+conversationID).
		AssertOK().
		AssertInertia("Chat").
		AssertProp("activeConversationId", conversationID).
		AssertPropCount("messages", 2).
		AssertProp("messages.0.role", "user").
		AssertProp("messages.0.content", "How often should I rotate credentials?").
		AssertProp("messages.1.role", "assistant").
		AssertProp("messages.1.content", answer)
}

func TestChatPageListsOnlyTheUsersOwnConversations(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)

	fake := aitest.New(client).PreventStrayPrompts()
	fake.Respond(aitest.Text("First answer."), aitest.Text("Second answer."))

	client.ActingAs(&owner).PostJSON("/chat", map[string]any{"message": "Owner question"}).
		AssertOK().
		AssertSee("First answer.")
	client.ActingAs(&other).PostJSON("/chat", map[string]any{"message": "Other question"}).
		AssertOK().
		AssertSee("Second answer.")

	client.ActingAs(&owner).Get("/chat").
		AssertOK().
		AssertInertia("Chat").
		AssertPropCount("conversations", 1)

	client.ActingAs(&other).Get("/chat").
		AssertOK().
		AssertInertia("Chat").
		AssertPropCount("conversations", 1)
}

func TestUsersCannotReadContinueOrDeleteOtherUsersConversations(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)

	fake := aitest.New(client).PreventStrayPrompts()
	fake.Respond(aitest.Text("Private answer."))

	response := client.ActingAs(&owner).PostJSON("/chat", map[string]any{"message": "Private question"})
	response.AssertOK()
	conversationID, _ := sseEvent(t, response.Body, "stream_end")["conversation_id"].(string)
	if conversationID == "" {
		t.Fatal("missing conversation id")
	}

	client.ActingAs(&other).Get("/chat?conversation=" + conversationID).AssertNotFound()
	client.ActingAs(&other).Delete("/chat/" + conversationID).AssertNotFound()
	client.ActingAs(&other).PostJSON("/chat", map[string]any{
		"message":         "Trying to continue",
		"conversation_id": conversationID,
	}).AssertNotFound()

	fake.AssertPromptedCount(1)

	client.ActingAs(&owner).Get("/chat?conversation="+conversationID).
		AssertOK().
		AssertPropCount("messages", 2)
}

func TestUsersCanDeleteTheirOwnConversations(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	fake := aitest.New(client).PreventStrayPrompts()
	fake.Respond(aitest.Text("Temporary answer."))

	response := client.ActingAs(&user).PostJSON("/chat", map[string]any{"message": "Temporary question"})
	response.AssertOK()
	conversationID, _ := sseEvent(t, response.Body, "stream_end")["conversation_id"].(string)

	client.ActingAs(&user).Delete("/chat/" + conversationID).AssertRedirect("/chat")

	client.ActingAs(&user).Get("/chat").
		AssertOK().
		AssertInertia("Chat").
		AssertPropCount("conversations", 0)
}

func TestChatRequiresAMessage(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).From("/chat").PostJSON("/chat", map[string]any{
		"message": "   ",
	}).AssertInvalid("message")

	client.AssertDatabaseCount("agent_conversations", 0)
}

func sseEvent(t *testing.T, body string, event string) map[string]any {
	t.Helper()

	for _, block := range strings.Split(strings.ReplaceAll(body, "\r\n", "\n"), "\n\n") {
		var name, data string
		for _, line := range strings.Split(block, "\n") {
			switch {
			case strings.HasPrefix(line, "event:"):
				name = strings.TrimSpace(strings.TrimPrefix(line, "event:"))
			case strings.HasPrefix(line, "data:"):
				data = strings.TrimSpace(strings.TrimPrefix(line, "data:"))
			}
		}

		if name != event {
			continue
		}

		var payload map[string]any
		if err := json.Unmarshal([]byte(data), &payload); err != nil {
			t.Fatalf("decoding %q event data %q: %v", event, data, err)
		}

		return payload
	}

	t.Fatalf("no %q event in stream body:\n%s", event, body)
	return nil
}
