"""
Agentic Deep-Search over Private Data (inspired by zilliztech/deep-searcher).
Runs 100% locally against Milvus (localhost:19530) + Docker Model Runner (localhost:12434).
"""

import json
import os
from openai import OpenAI
from pymilvus import MilvusClient

DMR_BASE_URL = os.getenv("DMR_BASE_URL", "http://localhost:12434/engines/llama.cpp/v1")
EMBED_MODEL = os.getenv("EMBED_MODEL", "huggingface.co/CompendiumLabs/bge-small-en-v1.5-gguf:latest")
CHAT_MODEL = os.getenv("CHAT_MODEL", "huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF:latest")
MILVUS_URI = os.getenv("MILVUS_URI", "http://localhost:19530")
COLLECTION_NAME = "printer_manual"

llm = OpenAI(base_url=DMR_BASE_URL, api_key="dockermodelrunner")
milvus = MilvusClient(uri=MILVUS_URI)


def embed(text: str) -> list[float]:
    return llm.embeddings.create(model=EMBED_MODEL, input=[text]).data[0].embedding


def chat(system: str, user: str) -> str:
    resp = llm.chat.completions.create(
        model=CHAT_MODEL,
        temperature=0.1,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
    )
    return resp.choices[0].message.content.strip()


def generate_sub_queries(question: str) -> list[str]:
    raw = chat(
        "Break the user question into 2 to 3 short, focused search queries. Return a JSON array of strings only.",
        question,
    )
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, list) and parsed:
            return [str(q) for q in parsed[:3]]
    except Exception:
        pass
    # Fallback split on clauses if small model returns non-JSON
    parts = [p.strip(" ?.") for p in question.replace(" and ", ",").split(",") if len(p.strip()) > 4]
    return parts[:3] or [question]


def search_milvus(queries: list[str], seen: dict[int, dict]) -> list[dict]:
    new_hits = []
    for q in queries:
        hits = milvus.search(
            collection_name=COLLECTION_NAME,
            data=[embed(q)],
            filter='model == "P200"',
            limit=1,
            output_fields=["text", "source"],
        )[0]
        for h in hits:
            doc_id = h["id"]
            if doc_id not in seen:
                seen[doc_id] = {"id": doc_id, "text": h["entity"]["text"], "score": h["distance"]}
                new_hits.append(seen[doc_id])
    return new_hits


def reflect_gaps(question: str, sub_queries: list[str], chunks: list[dict]) -> list[str]:
    context = "\n".join(f"- {c['text']}" for c in chunks)
    raw = chat(
        "Check if the context answers every part of the question. "
        "If anything is missing, return a JSON array of 1-2 follow-up search queries; otherwise return [].",
        f"Question: {question}\nPrevious queries: {sub_queries}\nRetrieved:\n{context}",
    )
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, list):
            return [str(q) for q in parsed[:2]]
    except Exception:
        pass
    return []


def deep_search(question: str, max_iter: int = 2) -> str:
    seen: dict[int, dict] = {}
    queries = generate_sub_queries(question)
    print(f"[1] Sub-queries: {queries}")

    for step in range(max_iter):
        added = search_milvus(queries, seen)
        print(f"[2.{step + 1}] Retrieved {len(added)} new chunk(s) (total={len(seen)})")
        follow_ups = reflect_gaps(question, queries, list(seen.values()))
        if not follow_ups:
            print("[3] Reflection: no gaps remaining.")
            break
        print(f"[3] Reflection follow-ups: {follow_ups}")
        queries = follow_ups

    context = "\n\n".join(f"[{c['id']} | score={c['score']:.3f}] {c['text']}" for c in seen.values())
    return chat(
        "Synthesize a clear, accurate answer using ONLY the retrieved private manual chunks.",
        f"Question: {question}\n\nPrivate Context:\n{context}",
    )


if __name__ == "__main__":
    sample_q = "My P200 blinks amber twice—what is wrong, is the part under warranty, and how do I reset Wi-Fi?"
    print(f"Question: {sample_q}\n")
    print("\n=== Final Answer ===\n" + deep_search(sample_q))
