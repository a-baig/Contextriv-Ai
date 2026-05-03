# ContextRiv AI

> An embeddable RAG-powered chatbot platform. Upload your documents, create a chatbot, and embed it on any website with a single script tag.

Note: The initial version of this project was build with plain Javascript. Recently it was completely migrated to Typescript with some architectural changes also. The current UI might be different from what shown in video but the functionality of this project remains same.

![Contextriv Screenshot](Contextriv-AI-MVP-Video.gif)

---

## What is ContextrivAI?

ContextrivAI is a no code platform that helps businesses create chatbots for their business and embed it to their website. It utilizes the power of Retrieval Augmented Generation (RAG) by sourcing from PDF, TXT, or DOC documents while answering the queries. As a user, you only need to upload your documents and update some basic configurations and our platform handles the rest from document ingestion to chunking and vector databases. Just copy the provided embed script onto your website and your chatbot will be live.

## Architecture

ContextRiv is built as a three-service architecture:

```
Client Website
    │
    │  <script> embed tag
    ▼
┌─────────────────────┐         ┌─────────────────────┐
│   Node.js Backend   │────────▶│   Python AI Backend  │
│   (TypeScript)      │         │   (FastAPI)          │
│                     │         │                      │
│ - Authentication    │         │ - Document ingestion │
│ - Chatbot CRUD      │         │ - Vector embeddings  │
│ - Origin validation │         │ - RAG pipeline       │
│ - Embed serving     │         │ - LLM integration    │
└─────────────────────┘         └─────────────────────┘
         │                               │
         ▼                               ▼
    MongoDB                          ChromaDB
  (User & chatbot                 (Vector storage)
     metadata)
```

---

## Tech Stack

**Frontend**

- React.js + TypeScript
- Vite
- TailwindCSS
- shadcn/ui

**Backend — Node.js**

- Express.js + TypeScript
- Better-auth
- Mongoose + MongoDB

**Backend — AI**

- FastAPI + Python
- LangChain
- ChromaDB
- HuggingFace

---

## Features

- 📄 **Multi-format document support** — PDF, Word, TXT, Markdown with fallback loaders and quality validation
- 🤖 **RAG-powered responses** — context-aware answers grounded in your documents with source citations
- 🔗 **Embeddable widget** — single script tag embed with origin-based access control
- 🔐 **Authentication** — session-based auth via Better-auth
- 🛡️ **Access control** — whitelist specific domains per chatbot
- 📊 **Processing reports** — per-file ingestion status with failure reasons

---

## Project Structure

```
Contextriv-Ai/
├── Frontend/
├── Backend-Web-TypeScript/
└── Backend-AI/
```

---

## Getting Started

### Prerequisites

- Node.js
- Python
- pnpm
- MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/a-baig/Contextriv-Ai.git
cd Contextriv-Ai
```

### 2. Frontend Setup

```bash
cd Frontend
pnpm install
cp .env.example .env
# Fill in your environment variables
pnpm run dev
```

### 3. Node.js Backend Setup

```bash
cd Backend-Web-TypeScript
pnpm install
cp .env.example .env
# Fill in your environment variables
pnpm run dev
```

### 4. Python AI Backend Setup

```bash
cd Backend-AI
python -m venv .venv
source .venv/bin/activate        # Mac/Linux
.venv\Scripts\activate           # Windows
pip install -r requirements.txt
cp .env.example .env
# Fill in your environment variables
python main.py
```

---

## Embedding a Chatbot

Once you create a chatbot and whitelist your domain, embed it on any webpage:

```html
<script src="YOUR_BACKEND_URL/api/embed/CHATBOT_ID"></script>
```

The widget will appear as a floating chat button on your website.

---

## Roadmap For Version 2 (V2)

- [ ] Multi-provider LLM support (Gemini, Groq, OpenRouter)
- [ ] BYOK — Bring Your Own Key for paid models
- [ ] RAG evaluation with RAGAS
- [ ] Chat history and analytics dashboard
- [ ] Rate limiting per chatbot
- [ ] Live deployment


## License
MIT

## Author

**Muhammad Armghan Baig**
AI Graduate | Full Stack Developer
[LinkedIn](https://linkedin.com/in/armghan-baig) · [GitHub](https://github.com/a-baig)
