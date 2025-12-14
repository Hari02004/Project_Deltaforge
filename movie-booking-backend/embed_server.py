from sentence_transformers import SentenceTransformer
from fastapi import FastAPI
import uvicorn
from pydantic import BaseModel
# Create FastAPI server
app = FastAPI()

# Load UNLIMITED embedding model (FREE forever)
print("Loading embedding model... Please wait.")
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
print("Model loaded successfully!")



class EmbedRequest(BaseModel):
    text: str

@app.post("/embed")
async def embed(request: EmbedRequest):
    embedding = model.encode(request.text).tolist()
    return {"embedding": embedding}


if __name__ == "__main__":
    print("Starting embedding server on http://localhost:8000...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
