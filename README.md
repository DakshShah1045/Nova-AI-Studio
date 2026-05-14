# SaaS Custom AI Chatbot MVP

Production-ready MVP (clean baseline) for a SaaS-style chatbot platform using:
- Node.js + Express backend
- HTML/CSS/Vanilla JS frontend
- Gemini embeddings + chat for RAG
- JSON file storage with user-level isolation
- Embeddable website widget

## Folder Structure

```
/backend
  server.js
  /routes
  /controllers
  /services
  rag.js
  embedding.js
  /utils
  /data
/frontend
  index.html
  style.css
  script.js
  embed.html
  embed.js
/widget
  widget.js
.env.example
README.md
```

## Setup

1. Install backend dependencies:
   - `cd backend`
   - `npm install`

2. Create env file in project root:
   - Copy `.env.example` to `.env`
   - Add `GEMINI_API_KEY`

3. Start server:
   - From `backend`: `npm run dev` (or `npm start`)

4. Open app:
   - `http://localhost:4000`

## API Endpoints

- `POST /api/auth/register`
  - Body: `{ "email": "a@b.com", "password": "123456" }`

- `POST /api/auth/login`
  - Body: `{ "email": "a@b.com", "password": "123456" }`

- `POST /api/upload` (auth required)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "jsonData": { ... }, "chatbotId": "optional_bot_id" }`

- `POST /api/chat` (auth required)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "chatbotId": "bot_xxx", "question": "..." }`

- `POST /api/public/chat` (for widget)
  - Body: `{ "chatbotId": "bot_xxx", "question": "..." }`

## Sample Upload and Queries

- Sample JSON file: `backend/data/sample-upload.json`
- Example queries after upload:
  - "What is the refund policy?"
  - "What is Acme CRM pricing?"
  - "Do you offer onboarding?"
  - Out-of-scope check: "What is office address?" -> should return `Not available in provided data`

## Widget Usage

Embed this in any website:

```html
<script
  src="http://localhost:4000/widget/widget.js"
  data-chatbot-id="bot_your_id_here"
  data-api-base="http://localhost:4000"
></script>
```

## Notes

- RAG flow: chunk -> embed -> cosine retrieve -> grounded answer
- Strict answer policy in system prompt: no hallucinations outside context
- Storage is JSON-based now, designed so service layer can be swapped to DB later
- Default models:
  - Chat: `gemini-2.0-flash`
  - Embeddings: `gemini-embedding-001`

## Scale Later (MongoDB + Vector DB)

1. Replace `storageService` with repositories:
   - `UserRepository` -> MongoDB users
   - `DatasetRepository` -> MongoDB metadata
2. Store vectors in Pinecone/Qdrant/Weaviate:
   - Upsert `{ userId, chatbotId, chunkText, embedding }`
   - Query by `chatbotId` + similarity
3. Add queues:
   - Async chunk/embedding jobs via BullMQ/SQS
4. Add per-tenant quotas and rate limits

## Monetization Ideas

- Usage-based pricing (tokens + messages)
- Tiered plans by number of chatbots and monthly uploads
- White-label widget customization
- Team seats + RBAC for enterprise
- Analytics add-on (top questions, unanswered intents)
