/**
 * @fileoverview Middleware for handling multi-part document uploads via Multer.
 * Configured specifically for RAG (Retrieval-Augmented Generation) ingestion.
 * * Architecture Note: 
 * Uses memory storage instead of disk storage. This minimizes I/O latency on the Node.js 
 * server, as files are buffered in memory and immediately streamed to the Python FastAPI 
 * backend for vectorization.
 */

import multer from "multer";

/**
 * Validates incoming files against a strict whitelist of MIME types supported 
 * by the downstream LangChain extractors (PDF, DOCX, TXT, MD).
 * * @param req - The Express Request object.
 * @param file - The Multer file object being processed.
 * @param callback - The Multer callback to accept or reject the file.
 */
const fileFilter: multer.Options["fileFilter"] = (req, file, callback) => {
  const allowedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
    "text/plain",
    "text/markdown",
    "text/x-markdown",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    // Cast to 'any' required by multer types when rejecting with an Error object
    callback(
      new Error(
        "Invalid file type. Only PDF, DOCX, TXT, and MD are allowed.",
      ) as any,
      false,
    );
  }
};

/**
 * The exported Multer instance configured for document ingestion.
 * - Storage: In-memory (buffer)
 * - Max Size: 10 MB per file
 * - Max Count: 10 files per request
 */
export const uploadDocuments = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
});
