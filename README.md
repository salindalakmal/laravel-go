# Atlas — AI Knowledge Base

Atlas is a private AI knowledge base built on Laravel for Go, Inertia v3, React, TypeScript, and Tailwind CSS.

- Register or log in; every document and conversation is scoped to its owner.
- Add documents by pasting Markdown/text or uploading a `.md` / `.txt` file.
- A queued job splits each document into paragraph-aligned chunks (1,200 runes with 150-rune overlap) and embeds them with `AI_EMBEDDINGS_PROVIDER` (1,024 dimensions).
- Chat streams answers over SSE. The `knowledge-base` agent searches the signed-in user's chunks with the `search_knowledge_base` tool before answering, and conversations are persisted in `agent_conversations`.
- Embeddings are stored as text in `document_chunks.embedding` and ranked with cosine similarity in Go, so the app does not require the `pgvector` extension. Add pgvector and a vector index later if your library grows large enough to need ANN search.

## Running the app

1. Configure AI providers in `.env`:

   ```dotenv
   AI_PROVIDER=laravel-cloud
   AI_EMBEDDINGS_PROVIDER=laravel-cloud
   LARAVEL_CLOUD_MODEL_GATEWAY_API_KEY=your-gateway-key
   LARAVEL_CLOUD_EMBEDDING_DIMENSIONS=1024
   ```

   OpenAI, Gemini, and Anthropic keys are also supported by the framework; set `AI_PROVIDER` / `AI_EMBEDDINGS_PROVIDER` and the matching key.

2. Prepare the database and frontend:

   ```shell
   laravel migrate
   npm install
   npm run build
   ```

3. Start the server and a queue worker (document indexing runs in the background):

   ```shell
   laravel serve
   laravel queue:work
   ```

4. Run checks:

   ```shell
   go test ./...
   npm run check
   npm run build
   ```

## About Laravel

Laravel for Go is a full-stack web framework built for ambitious applications. We believe building software should be a productive, rewarding experience from day one. Laravel gives you everything you need out of the box by handling the foundational pieces of modern web development, such as:

- [Simple, fast routing engine](https://laravel.com/go/docs/routing).
- Expressive [request validation](https://laravel.com/go/docs/validation).
- Multiple back-ends for [session](https://laravel.com/go/docs/session) and [cache](https://laravel.com/go/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/go/docs/models).
- Database agnostic [schema migrations](https://laravel.com/go/docs/migrations).
- [Robust background job processing](https://laravel.com/go/docs/queues).
- [Concurrent task management](https://laravel.com/go/docs/tasks).
- [Durable, fault-tolerant workflows](https://laravel.com/go/docs/workflows).
- [Real-time event broadcasting](https://laravel.com/go/docs/broadcasting).
- Modern full-stack frontend integration with [Inertia](https://laravel.com/go/docs/inertia).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel for Go has extensive and thorough [documentation](https://laravel.com/go/docs), making it a breeze to get started with the framework. If you're new to Laravel for Go, start with the [installation guide](https://laravel.com/go/docs/installation).

## Contributing

We welcome bug reports and feature ideas as [issues](https://github.com/laravel/go/issues). This repository doesn't accept pull requests from outside contributors. Instead, once the Laravel team approves an issue, an agent makes the change and opens the pull request. To learn what makes a good issue and what happens after you open one, check out the [contribution guide](CONTRIBUTING.md).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

Please review [our security policy](https://github.com/laravel/go/security/policy) on how to report security vulnerabilities.

## License

Laravel for Go is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
