package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/chats"
	"app/handlers/dashboard"
	"app/handlers/documents"
	"app/handlers/registrations"
	"app/handlers/sessions"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
		route.Get("/register", registrations.Create).Name("register")
		route.Post("/register", registrations.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/dashboard", dashboard.Show).Name("dashboard")

		route.Resource("documents", routing.Resource{
			Index:   documents.Index,
			Create:  documents.Create,
			Store:   documents.Store,
			Show:    documents.Show,
			Edit:    documents.Edit,
			Update:  documents.Update,
			Destroy: documents.Destroy,
		})

		route.Get("/chat", chats.Index).Name("chat.index")
		route.Post("/chat", chats.Store).Name("chat.store")
		route.Delete("/chat/{conversation}", chats.Destroy).Name("chat.destroy")

		route.Post("/logout", sessions.Destroy).Name("logout")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
