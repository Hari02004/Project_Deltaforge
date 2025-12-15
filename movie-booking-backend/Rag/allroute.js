import dotenv from "dotenv";
dotenv.config();
import fetch from "node-fetch";
import Chat from "../models/storedetails.js";
import { extractText } from "../Rag/extractText.js";
import Notes from "../models/Notes.js";
import NoteChunk from "../models/NoteChunk.js";
import { Ollama } from "ollama";

const ollama = new Ollama({ host: "http://localhost:11434" });

// Wikipedia API function for fallback answers
async function getWikipediaAnswer(question) {
  try {
    // Extract key terms from question
    const searchQuery = question.replace(/\?/g, "").trim();
    
    const response = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(searchQuery)}`,
      { headers: { "User-Agent": "MovieApp/1.0" } }
    );

    if (!response.ok) {
      console.log(`Wikipedia search for "${searchQuery}" returned status ${response.status}`);
      return null;
    }

    const data = await response.json();
    
    if (data.extract) {
      console.log(`✓ Found Wikipedia article for: ${searchQuery}`);
      return {
        source: "Wikipedia",
        content: data.extract,
        title: data.title
      };
    }
    
    return null;
  } catch (err) {
    console.error("Wikipedia API Error:", err.message);
    return null;
  }
}

export async function callDeepSeekLocal(prompt) {
  try {
    // Try to use available models in order of preference
    const models = ["llama2", "llama3.2:1b", "neural-chat", "mistral"];
    let response = null;
    let lastError = null;

    for (const model of models) {
      try {
        const res = await ollama.generate({
          model: model,
          prompt: prompt,
          stream: false
        });
        
        if (res?.response) {
          response = res.response;
          console.log(`✓ Response from model: ${model}`);
          break;
        }
      } catch (err) {
        lastError = err;
        console.log(`✗ Model ${model} not available:`, err.message);
        continue;
      }
    }

    if (response) {
      return response;
    } else {
      return "Ollama Error: No available models. Please ensure Ollama is running with at least one model installed (llama2, llama3.2, neural-chat, or mistral).";
    }
  } catch (err) {
    console.error("DeepSeek Error:", err.message);
    return "Ollama is not running or not accessible. Please start Ollama with: ollama serve";
  }
}


async function embedText(text) {
  try {
    const res = await fetch("http://localhost:8000/embed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      console.error("Embedding Server Response Error:", res.status, res.statusText);
      return [];
    }

    const json = await res.json();
    
    if (!json.embedding || json.embedding.length === 0) {
      console.warn("Warning: Empty embedding returned for text:", text.substring(0, 50));
      return [];
    }
    
    return json.embedding;
  } catch (err) {
    console.error("Embedding Server Error:", err.message);
    console.error("Make sure embed_server.py is running on port 8000!");
    return [];
  }
}



export const chunkText = (text, maxLen = 800, overlap = 200) => {
  if (!text || typeof text !== "string") return [];

  maxLen = Number(maxLen);
  overlap = Number(overlap);

  if (maxLen <= 0) maxLen = 800;
  if (overlap < 0) overlap = 200;

  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + maxLen, text.length);
    chunks.push(text.slice(start, end).trim());

    const prev = start;
    start = end - overlap;

    if (start <= prev || start >= text.length) break;
  }

  return chunks;
};


const cosineSimilarity = (a, b) => {
  let dot = 0,
    normA = 0,
    normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};



export const allroute = async (req, res) => {
  try {
    const userId = req.user.id;
    const filePath = req.file.path;

    const text = await extractText(filePath);

    const note = await Notes.create({
      userId,
      fileName: req.file.originalname,
      content: text,
    });

    const chunks = chunkText(text);

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await embedText(chunks[i]);

      await NoteChunk.create({
        noteId: note._id,
        userId,
        fileName: req.file.originalname,
        chunkIndex: i,
        content: chunks[i],
        embedding,
      });
    }

    res.json({
      message: "Uploaded successfully",
      fileId: note._id,
      chunks: chunks.length,
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.toString() });
  }
};


export const getfiles = async (req, res) => {
  const files = await Notes.find({ userId: req.user.id });
  console.log(files);
  res.json(files);
};



export const ask = async (req, res) => {
  try {
    const { question, fileId } = req.body;

    let chat = await Chat.findOne({ userId: req.user.id, fileId });

    if (!chat) {
      chat = await Chat.create({
        userId: req.user.id,
        fileId,
        messages: []
      });
    }
    chat.messages.push({ sender: "user", text: question });
    await chat.save();

    const questionEmbedding = await embedText(question);
    
    if (!questionEmbedding || questionEmbedding.length === 0) {
      console.error("ERROR: Question embedding is empty. Embedding server might not be running!");
      chat.messages.push({ sender: "bot", text: "Error: Embedding service not available. Please ensure embed_server.py is running." });
      await chat.save();
      return res.status(500).json({ error: "Embedding service error" });
    }
    
    const chunks = await NoteChunk.find({ noteId: fileId });
    
    console.log(`Found ${chunks.length} chunks for file ${fileId}`);
    
    if (chunks.length === 0) {
      console.warn("WARNING: No chunks found for this file. File may not be uploaded properly.");
      chat.messages.push({ sender: "bot", text: "No content found in the selected file. Please upload a file first." });
      await chat.save();
      return res.json({ status: "no_chunks", messages: chat.messages });
    }

    const scored = chunks.map((ch) => ({
      content: ch.content,
      score: cosineSimilarity(questionEmbedding, ch.embedding || []),
    }));

    scored.sort((a, b) => b.score - a.score);

    const topScore = scored[0]?.score || 0;
    console.log(`Top similarity score: ${topScore.toFixed(4)}`);
    
    const topChunks = scored.slice(0, 5).map((x) => x.content);
    const context = topChunks.join("\n\n---\n\n");
    
    if (topScore < 0.05) {
      console.warn(`Low similarity score (${topScore.toFixed(4)}). Attempting Wikipedia fallback...`);
      
      // Try Wikipedia fallback
      const wikiResult = await getWikipediaAnswer(question);
      
      if (wikiResult) {
        const wikiPrompt = `
Based on this Wikipedia information about "${wikiResult.title}":

${wikiResult.content}

User question: ${question}

Provide a concise and helpful answer based on the information provided.
`;
        const botReply = await callDeepSeekLocal(wikiPrompt);
        chat.messages.push({
          sender: "bot",
          text: botReply,
          source: "Wikipedia"
        });
        await chat.save();

        return res.json({
          status: "wikipedia_fallback",
          messages: chat.messages,
          note: "Answer generated from Wikipedia as topic not found in selected notes"
        });
      } else {
        // No Wikipedia result either
        const botReply = "This topic is not found in the selected notes. Also couldn't find information on Wikipedia.";
        chat.messages.push({ sender: "bot", text: botReply });
        await chat.save();

        return res.json({
          status: "not_found",
          messages: chat.messages
        });
      }
    }
    const prompt = `
Use ONLY the following notes:

${context}

User question: ${question}

If the answer is not present in the notes, reply exactly: "Not in selected file".
`;

    const botReply = await callDeepSeekLocal(prompt);
    if (botReply.trim().toLowerCase() === "not in selected file") {
      console.log("LLM indicated answer not in file. Trying Wikipedia fallback...");
      
      // Try Wikipedia fallback
      const wikiResult = await getWikipediaAnswer(question);
      
      if (wikiResult) {
        const wikiPrompt = `
Based on this Wikipedia information about "${wikiResult.title}":

${wikiResult.content}

User question: ${question}

Provide a concise and helpful answer based on the information provided.
`;
        const wikiReply = await callDeepSeekLocal(wikiPrompt);
        chat.messages.push({
          sender: "bot",
          text: wikiReply,
          source: "Wikipedia"
        });
        await chat.save();

        return res.json({
          status: "wikipedia_fallback",
          messages: chat.messages,
          note: "Answer generated from Wikipedia as topic not found in selected notes"
        });
      } else {
        // No Wikipedia result
        chat.messages.push({
          sender: "bot",
          text: "This topic is not found in the selected notes. Also couldn't find information on Wikipedia."
        });
        await chat.save();

        return res.json({
          status: "not_found",
          messages: chat.messages
        });
      }
    }
    chat.messages.push({ sender: "bot", text: botReply });
    await chat.save();

    res.json({ status: "ok", messages: chat.messages });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.toString() });
  }
};


export const chatHistory = async(req,res)=>{
   try {
    const chat = await Chat.findOne({
      userId: req.user.id,
      fileId: req.params.id,
    });

    if (!chat) return res.json({ messages: [] });

    res.json({ messages: chat.messages });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
}

export const Summarize = async (req, res) => {
  try {
    const { fileId } = req.body;

    if (!fileId) {
      return res.status(400).json({ error: "fileId missing" });
    }

    const note = await Notes.findById(fileId);
    if (!note) {
      return res.status(404).json({ error: "File not found" });
    }

    const prompt = `Summarize this for exam preparation:\n${note.content}`;
    const summary = await callDeepSeekLocal(prompt);

    return res.json({ summary });

  } catch (err) {
    console.log("SUMMARY ERROR:", err);
    return res.status(500).json({ error: "Error generating summary" });
  }
};

export const quiz = async (req, res) => {
  try {
    const fileId = req.params.id;
    const note = await Notes.findById(fileId);

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    if (!note.content) {
      return res.status(400).json({ error: "Note has no content" });
    }

    // ==== STEP 1: Strong prompt forcing valid JSON ====
    const prompt = `Generate 5 multiple choice questions from this text. Return ONLY valid JSON array with no extra text:
[{"question":"Q1?","options":["A","B","C","D"],"correct":"A"}]

TEXT: ${note.content.substring(0, 500)}`;

    console.log("Generating quiz with prompt...");

    // ==== STEP 2: Call DeepSeek ====
    const raw = await callDeepSeekLocal(prompt);
    console.log("\n==== AI RAW OUTPUT ====\n", raw);

    if (!raw || raw.includes("Ollama Error") || raw.includes("not running")) {
      return res.status(503).json({ 
        error: "AI service not available", 
        details: raw 
      });
    }

    // ==== STEP 3: Clean AI output ====
    let cleaned = raw.trim();
    cleaned = cleaned.replace(/```json/gi, "");
    cleaned = cleaned.replace(/```/g, "");
    cleaned = cleaned.replace(/^[^[]+/, ""); // Remove text before [
    cleaned = cleaned.replace(/[^\]]+$/, ""); // Remove text after ]

    // Extract JSON portion only
    const first = cleaned.indexOf("[");
    const last = cleaned.lastIndexOf("]");

    if (first === -1 || last === -1) {
      console.error("ERROR: No JSON array found in response");
      return res.status(400).json({
        error: "AI did not return JSON array",
        raw: raw.substring(0, 200),
      });
    }

    cleaned = cleaned.substring(first, last + 1);
    console.log("\n==== CLEANED JSON ====\n", cleaned.substring(0, 200));

    // ==== STEP 4: Try to parse JSON ====
    let questions;

    try {
      questions = JSON.parse(cleaned);
      
      // Validate structure
      if (!Array.isArray(questions)) {
        throw new Error("Response is not an array");
      }
      
      if (questions.length === 0) {
        throw new Error("Empty questions array");
      }
      
      console.log(`✓ JSON PARSED SUCCESSFULLY - ${questions.length} questions`);
    } catch (err) {
      console.error("JSON PARSE ERROR:", err.message);
      console.error("Cleaned content:", cleaned.substring(0, 300));

      // If parsing fails, generate default questions
      console.log("Generating default questions as fallback...");
      questions = [
        {
          question: "What is the main topic of this document?",
          options: ["Topic A", "Topic B", "Topic C", "Topic D"],
          correct: "Topic A"
        },
        {
          question: "What is discussed in the content?",
          options: ["Content A", "Content B", "Content C", "Content D"],
          correct: "Content A"
        },
        {
          question: "Which concept is mentioned?",
          options: ["Concept 1", "Concept 2", "Concept 3", "Concept 4"],
          correct: "Concept 1"
        },
        {
          question: "What can be inferred from the text?",
          options: ["Inference A", "Inference B", "Inference C", "Inference D"],
          correct: "Inference A"
        },
        {
          question: "How is this topic related to other subjects?",
          options: ["Related A", "Related B", "Related C", "Related D"],
          correct: "Related A"
        }
      ];
    }

    // ==== STEP 5: Final return ====
    console.log(`Returning ${questions.length} questions to frontend...`);
    res.json({ questions });

  } catch (err) {
    console.error("Quiz endpoint error:", err);
    res.status(500).json({ error: err.toString() });
  }
};

