package chats

import (
	"strings"

	"go.laravel.com/ai"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/agents"
)

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type ChatInput struct {
	Message        string `json:"message"`
	ConversationID string `json:"conversation_id"`
}

func (f *ChatInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Message, rule.Required, rule.Max(4000)),
	)
}

func Index(r *web.Request) *web.Response {
	owner := ai.OwnerFromContext(r)

	conversations, err := ai.Conversations().ListFor(r, owner, 50)
	if err != nil {
		return web.Fail(err)
	}

	activeID := r.URL.Query().Get("conversation")
	messages := []Message{}

	if activeID != "" {
		history, err := ai.Conversations().Messages(r, ai.ConversationID(activeID), owner)
		if err != nil {
			return web.Fail(err)
		}
		messages = displayMessages(history)
	}

	return inertia.Render("Chat", inertia.Props{
		"conversations":        conversations,
		"activeConversationId": activeID,
		"messages":             messages,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[ChatInput]()
	if err != nil {
		return web.Fail(err)
	}

	owner := ai.OwnerFromContext(r)
	conversationID := ai.ConversationID(form.ConversationID)
	if conversationID != "" {
		if _, err := ai.Conversations().Find(r, conversationID, owner); err != nil {
			return web.Fail(err)
		}
	}

	return agents.KnowledgeBase.Prompt(form.Message).
		Conversation(conversationID, owner).
		Stream(r).
		Response()
}

func Destroy(r *web.Request) *web.Response {
	conversationID := ai.ConversationID(r.PathValue("conversation"))
	if err := ai.Conversations().Delete(r, conversationID, ai.OwnerFromContext(r)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Conversation deleted.")

	return web.RedirectRoute("chat.index")
}

func displayMessages(messages []ai.Message) []Message {
	out := make([]Message, 0, len(messages))
	for _, message := range messages {
		if message.Role != ai.RoleUser && message.Role != ai.RoleAssistant {
			continue
		}

		text := strings.TrimSpace(message.Text())
		if text == "" {
			continue
		}

		out = append(out, Message{Role: string(message.Role), Content: text})
	}

	return out
}
