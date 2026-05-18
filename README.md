# Chatbot

A full-stack AI chatbot application with user authentication, persistent conversation history, and local LLM inference powered by [Ollama](https://ollama.com).

## Features

- **User authentication** — Register and log in with email and password (JWT-based, bcrypt hashing)
- **Persistent conversations** — Create, switch between, and delete conversations; history is saved to a database
- **Context-aware AI responses** — Full conversation history is sent to the LLM on each turn
- **Auto-generated titles** — Conversation titles are derived from the first message
- **Dark-themed UI** — Clean, modern interface with sidebar, typing indicator, and suggestion chips

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js, TypeScript |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Database | Neon (serverless PostgreSQL) |
| Authentication | JSON Web Tokens (JWT) + bcryptjs |
| LLM Engine | Ollama (runs locally) |
| HTTP client | Axios |
| Routing | React Router v7 |

## Project Structure

```
Chatbot/
├── backend/
│   ├── src/
│   │   ├── app.ts                         # Express app entry point
│   │   ├── config/                        # DB connection, env vars
│   │   ├── controllers/                   # HTTP request handlers
│   │   ├── middleware/                    # JWT auth, error handling
│   │   ├── repositories/                  # Database operations
│   │   ├── routes/                        # Route definitions
│   │   ├── services/                      # Business logic, Ollama integration
│   │   └── types/                         # Shared TypeScript interfaces
│   └── migration.sql                      # Database schema
└── frontend/
    └── src/
        ├── components/                    # Auth form, chat window, sidebar
        ├── context/                       # AuthContext (global auth state)
        ├── hooks/                         # useAuth, useChat
        ├── pages/                         # LoginPage, RegisterPage, ChatPage
        ├── services/                      # Axios API clients
        └── types/                         # Shared TypeScript interfaces
```

## Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- [Ollama](https://ollama.com) installed and running locally
- A [Neon](https://neon.tech) account with a PostgreSQL database

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd Chatbot
```

### 2. Set up the database

Run the migration script against your Neon database to create the required tables:

```bash
# Using psql (replace <connection-string> with your Neon connection string)
psql "<connection-string>" -f backend/migration.sql
```

Alternatively, paste the contents of `backend/migration.sql` into the Neon SQL editor.

### 3. Configure the backend

Create a `.env` file inside the `backend/` directory:

```env
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
PORT=3001
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens (use a long random string) |
| `JWT_EXPIRES_IN` | Token expiry duration (e.g. `7d`, `24h`) |
| `OLLAMA_BASE_URL` | Base URL of your local Ollama instance |
| `OLLAMA_MODEL` | Ollama model to use (must be pulled first) |
| `PORT` | Port the backend server listens on |

### 4. Pull the Ollama model

```bash
ollama pull llama3.2
```

Replace `llama3.2` with whichever model you set in `OLLAMA_MODEL`.

### 5. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## Running the Application

You need to start three things: Ollama, the backend server, and the frontend dev server.

### Start Ollama

```bash
ollama serve
```

### Start the backend

```bash
cd backend
npm run dev
```

The API will be available at `http://localhost:3001`.

### Start the frontend

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:5173`.

## API Reference

All conversation routes require an `Authorization: Bearer <token>` header.

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Log in and receive a JWT |
| `GET` | `/api/conversations` | List all conversations for the current user |
| `POST` | `/api/conversations` | Create a new conversation |
| `GET` | `/api/conversations/:id/messages` | Fetch messages in a conversation |
| `POST` | `/api/conversations/:id/messages` | Send a message and receive an AI reply |
| `DELETE` | `/api/conversations/:id` | Delete a conversation |

## Database Schema

```sql
users          (id, email, password_hash, created_at)
conversations  (id, user_id, title, created_at, updated_at)
messages       (id, conversation_id, role, content, created_at)
```

Messages have a `role` column that is either `user` or `assistant`. The full message history for a conversation is passed to the LLM on each request to maintain context.
