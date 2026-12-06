# Project 1 — RAG Question-Answering with Milvus, Attu & Docker Model Runner

An end-to-end RAG QA application using:
- **Milvus Standalone** (vector database on `localhost:19530`)
- **Attu** (Milvus web UI on `http://localhost:8000`)
- **Docker Model Runner** (local OpenAI-compatible embeddings + LLM on `localhost:12434`)

## 1. Enable Docker Model Runner & Pull Models

In Docker Desktop, enable **Docker Model Runner** (with host-side TCP support on port `12434`), then pull the embedding and chat models:

```bash
docker model pull huggingface.co/CompendiumLabs/bge-small-en-v1.5-gguf
docker model pull huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF
```

## 2. Start Milvus & Attu with Docker Compose

```bash
cd project-1
docker compose up -d
```

Open **Attu** in your browser at **http://localhost:8000** (`Milvus Address: milvus:19530`) to inspect collections, vectors, and metadata.

## 3. Run the RAG QA App

```bash
pip install -r requirements.txt
python rag_qa.py
```

Example question:
> `My P200 blinks amber twice—what part do I need?`
