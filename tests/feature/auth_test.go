package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/documents").AssertRedirect("/login")
	client.Get("/chat").AssertRedirect("/login")
}

func TestGuestsCanViewLoginAndRegisterPages(t *testing.T) {
	client := tests.New(t)

	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
	client.Get("/register").AssertOK().AssertInertia("Auth/Register")
}

func TestUsersCanRegister(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {"Ada Lovelace"},
		"email":                 {"ADA@Example.com"},
		"password":              {"password123"},
		"password_confirmation": {"password123"},
	}).AssertRedirect("/dashboard").AssertAuthenticated()

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")

	user, err := model.Query[models.User]().WhereEq("email", "ada@example.com").First(client.Context())
	if err != nil {
		t.Fatalf("finding registered user: %v", err)
	}
	if user.Name != "Ada Lovelace" {
		t.Errorf("registered user name = %q, want %q", user.Name, "Ada Lovelace")
	}
}

func TestRegistrationValidatesInput(t *testing.T) {
	client := tests.New(t)

	client.From("/register").Post("/register", url.Values{
		"name":                  {""},
		"email":                 {"not-an-email"},
		"password":              {"short"},
		"password_confirmation": {"different"},
	}).AssertRedirectBackWithErrors("name", "email", "password").AssertGuest()
}

func TestUsersCanLogInAndLogOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")

	client.Post("/logout", nil).AssertRedirect("/").AssertGuest()
	client.Get("/dashboard").AssertRedirect("/login")
}

func TestLoginRejectsInvalidCredentials(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.From("/login").Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"wrong-password"},
	}).AssertRedirectBackWithErrors("email").AssertGuest()
}
