import os
from pathlib import Path
from openai import OpenAI
from pymilvus import MilvusClient

# Docker Model Runner OpenAI-compatible endpoint (host)
DMR_BASE_URL = os.getenv("DMR_BASE_URL", "http://localhost:12434/engines/llama.cpp/v1")
EMBED_MODEL = os.getenv("EMBED_MODEL", "huggingface.co/CompendiumLabs/bge-small-en-v1.5-gguf:latest")
CHAT_MODEL = os.getenv("CHAT_MODEL", "huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF:latest")
MILVUS_URI = os.getenv("MILVUS_URI", "http://localhost:19530")
COLLECTION_NAME = "printer_manual"

llm_client = OpenAI(base_url=DMR_BASE_URL, api_key="dockermodelrunner")


def load_chunks(data_dir: Path) -> list[dict]:
    """Split all markdown files in data/ into chunks with metadata."""
    chunks = []
    idx = 1
    for md_path in sorted(data_dir.glob("*.md")):
        sections = md_path.read_text(encoding="utf-8").split("\n## ")
        for sec in sections:
            text = sec.strip()
            if not text or text.startswith("# "):
                continue
            model = "P100" if "LaserJet P100" in text and "P200" not in text else "P200"
            chunks.append({
                "id": idx,
                "text": text,
                "model": model,
                "source": md_path.name,
            })
            idx += 1
    return chunks


def embed_texts(texts: list[str]) -> list[list[float]]:
    resp = llm_client.embeddings.create(model=EMBED_MODEL, input=texts)
    return [item.embedding for item in resp.data]


def index_manual(milvus: MilvusClient, chunks: list[dict]) -> None:
    vectors = embed_texts([c["text"] for c in chunks])
    dim = len(vectors[0])

    if milvus.has_collection(COLLECTION_NAME):
        milvus.drop_collection(COLLECTION_NAME)

    milvus.create_collection(
        collection_name=COLLECTION_NAME,
        dimension=dim,
        metric_type="COSINE",
    )
    rows = [{**chunk, "vector": vec} for chunk, vec in zip(chunks, vectors)]
    milvus.insert(collection_name=COLLECTION_NAME, data=rows)
    print(f"Indexed {len(rows)} chunks (dim={dim}) into Milvus collection '{COLLECTION_NAME}'.")


def answer_question(milvus: MilvusClient, question: str, model_filter: str = "P200") -> str:
    q_vec = embed_texts([question])[0]
    hits = milvus.search(
        collection_name=COLLECTION_NAME,
        data=[q_vec],
        filter=f'model == "{model_filter}"',
        limit=2,
        output_fields=["text", "source"],
    )[0]

    context = "\n\n".join(
        f"[{h['entity']['source']} | score={h['distance']:.3f}]\n{h['entity']['text']}"
        for h in hits
    )
    completion = llm_client.chat.completions.create(
        model=CHAT_MODEL,
        temperature=0.2,
        messages=[
            {
                "role": "system",
                "content": "You are a printer support assistant. Answer using only the provided manual context.",
            },
            {
                "role": "user",
                "content": f"Context:\n{context}\n\nQuestion: {question}",
            },
        ],
    )
    return completion.choices[0].message.content


def main():
    milvus = MilvusClient(uri=MILVUS_URI)
    chunks = load_chunks(Path(__file__).parent / "data")
    index_manual(milvus, chunks)

    print("\nAttu UI available at: http://localhost:8000")
    print("Ask a question (or type 'quit'):\n")
    while True:
        q = input("> ").strip()
        if not q or q.lower() in {"quit", "exit"}:
            break
        print("\n" + answer_question(milvus, q) + "\n")


if __name__ == "__main__":
    main()
