import mongoose from "mongoose";

const NotesSchema = new mongoose.Schema(
  {
    userId: String,
    fileName: String,
    content: String,
  },
  { timestamps: true }
);

export default mongoose.model("Notes", NotesSchema);
