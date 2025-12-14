import fs from "fs";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import path from "path";

const extractPDF = async (filePath) => {
  console.log("WHAT IS PDF PARSE:", pdfParse);

  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);  
  return data.text;
};

const extractDOCX = async (filePath) => {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
};

const extractTXT = (filePath) => {
  return fs.readFileSync(filePath, "utf8");
};

export const extractText = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".pdf") return extractPDF(filePath);
  if (ext === ".docx") return extractDOCX(filePath);
  if (ext === ".txt") return extractTXT(filePath);

  throw new Error("Unsupported file type: " + ext);
};

export default extractText;
