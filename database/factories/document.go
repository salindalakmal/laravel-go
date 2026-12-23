package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Document = factory.New(func(fake *factory.Faker) models.Document {
	return models.Document{
		Title:   fake.Sentence(),
		Content: fake.Paragraph(),
	}
}).For(User)

func Ready(_ *factory.Faker, document *models.Document) {
	document.Status = models.DocumentStatusReady
}

func Failed(_ *factory.Faker, document *models.Document) {
	document.Status = models.DocumentStatusFailed
}
