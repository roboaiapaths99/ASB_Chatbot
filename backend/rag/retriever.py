from pathlib import Path
import chromadb
from sentence_transformers import SentenceTransformer

print("Loading embedding model...")

model = SentenceTransformer("all-MiniLM-L6-v2")

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "chroma_db"

print(f"Using ChromaDB: {DB_PATH}")

client = chromadb.PersistentClient(
    path=str(DB_PATH)
)

collection = client.get_collection(
    "asb_knowledge"
)

print("Collection loaded successfully")


def retrieve(query, n_results=3):
    embedding = model.encode(query).tolist()

    results = collection.query(
        query_embeddings=[embedding],
        n_results=n_results
    )

    return results["documents"][0]


if __name__ == "__main__":

    while True:

        query = input("\nQuestion: ")

        if query.lower() == "exit":
            break

        docs = retrieve(query)

        print("\nRESULTS:\n")

        for i, doc in enumerate(docs, 1):
            print(f"\n--- Result {i} ---\n")
            print(doc[:600])