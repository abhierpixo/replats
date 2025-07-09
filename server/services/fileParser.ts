import * as mammoth from 'mammoth';
import * as fs from 'fs';
import { createWorker } from 'tesseract.js';
import { fromBuffer } from 'pdf2pic';

export interface ParsedContent {
  text: string;
  metadata?: {
    pageCount?: number;
    wordCount?: number;
    hasImages?: boolean;
  };
}

export async function parseFile(buffer: Buffer, fileType: string, filename: string): Promise<ParsedContent> {
  console.log(`Starting to parse ${fileType} file: ${filename}`);
  
  try {
    // Validate inputs
    if (!buffer || buffer.length === 0) {
      throw new Error('File buffer is empty or invalid');
    }
    
    if (!fileType || !filename) {
      throw new Error('File type and filename are required');
    }
    
    switch (fileType.toLowerCase()) {
      case 'txt':
        return parseTxt(buffer);
      case 'pdf':
        return await parsePdf(buffer);
      case 'docx':
        return await parseDocx(buffer);
      default:
        throw new Error(`Unsupported file type: ${fileType}`);
    }
  } catch (error) {
    console.error(`Error parsing file ${filename}:`, error);
    
    // Return a fallback instead of throwing to prevent app crashes
    const fallbackText = `File parsing failed for ${filename}. 

Please try:
1. Converting to a different format (TXT or DOCX)
2. Ensuring the file is not corrupted
3. Reducing file size if it's very large

Upload the converted file for analysis.`;
    
    return {
      text: fallbackText,
      metadata: {
        wordCount: 0,
        hasImages: false
      }
    };
  }
}

function parseTxt(buffer: Buffer): ParsedContent {
  const text = buffer.toString('utf-8');
  return {
    text: text.trim(),
    metadata: {
      wordCount: text.split(/\s+/).filter(word => word.length > 0).length
    }
  };
}

async function parsePdf(buffer: Buffer): Promise<ParsedContent> {
  console.log('Attempting to parse PDF...');
  
  // Validate PDF buffer first
  if (!buffer || buffer.length === 0) {
    throw new Error('Invalid or empty PDF buffer');
  }
  
  // Check if buffer starts with PDF signature
  const pdfSignature = buffer.subarray(0, 4).toString();
  if (!pdfSignature.includes('%PDF')) {
    console.warn('Buffer does not appear to be a valid PDF file');
  }
  
  try {
    // Try pdf2pic conversion with error handling
    console.log('Converting PDF to image for OCR...');
    const convert = fromBuffer(buffer, {
      density: 150,           // Reduced density for stability
      saveFilename: "page",
      savePath: "/tmp",
      format: "png",
      width: 600,
      height: 800
    });
    
    // Convert first page with timeout
    const conversionPromise = convert(1, { responseType: "buffer" });
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('PDF conversion timeout')), 30000)
    );
    
    const pageImage = await Promise.race([conversionPromise, timeoutPromise]) as any;
    
    if (!pageImage?.buffer || pageImage.buffer.length === 0) {
      throw new Error('Failed to convert PDF to image - empty result');
    }
    
    console.log('PDF converted to image, starting OCR...');
    
    // Use OCR to extract text from the image
    let worker;
    try {
      worker = await createWorker('eng');
      
      // Set OCR timeout and options
      const ocrPromise = worker.recognize(pageImage.buffer);
      const ocrTimeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('OCR timeout')), 45000)
      );
      
      const { data: { text } } = await Promise.race([ocrPromise, ocrTimeoutPromise]) as any;
      
      const cleanText = text.trim();
      
      if (!cleanText || cleanText.length < 20) {
        throw new Error('Insufficient text extracted from PDF');
      }
      
      console.log(`Successfully extracted ${cleanText.length} characters from PDF`);
      
      return {
        text: cleanText,
        metadata: {
          wordCount: cleanText.split(/\s+/).filter(word => word.length > 0).length,
          hasImages: true
        }
      };
    } finally {
      if (worker) {
        await worker.terminate();
      }
    }
    
  } catch (error) {
    console.error('PDF parsing error:', error);
    
    // Provide a helpful fallback message but don't crash the app
    const fallbackMessage = `PDF text extraction failed. To analyze your resume:

1. Save your PDF as a Word document (.docx) or text file (.txt)
2. Upload the converted file for analysis

This ensures better text extraction and more accurate resume analysis.`;

    return {
      text: fallbackMessage,
      metadata: {
        wordCount: 0,
        hasImages: false
      }
    };
  }
}

async function parseDocx(buffer: Buffer): Promise<ParsedContent> {
  try {
    // Use mammoth to properly extract text from DOCX files
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value;
    
    return {
      text: text.trim(),
      metadata: {
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length
      }
    };
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error(`DOCX parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function validateFileType(filename: string): string {
  const extension = filename.split('.').pop()?.toLowerCase();
  
  if (!extension) {
    throw new Error('File must have an extension');
  }
  
  const supportedTypes = ['pdf', 'docx', 'txt'];
  if (!supportedTypes.includes(extension)) {
    throw new Error(`Unsupported file type: ${extension}. Supported types: ${supportedTypes.join(', ')}`);
  }
  
  return extension;
}

export function validateFileSize(buffer: Buffer, maxSizeMB: number = 10): void {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (buffer.length > maxSizeBytes) {
    throw new Error(`File too large. Maximum size is ${maxSizeMB}MB`);
  }
}
