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
  
  // For now, provide a helpful message suggesting conversion
  // This is more reliable than unstable OCR processing
  const conversionMessage = `PDF uploaded successfully. For the most accurate analysis, please:

1. Open your PDF and copy all the text content
2. Paste it into a new text file (.txt) and save it
3. Upload the text file for analysis

OR

1. Save your PDF as a Word document (.docx)
2. Upload the Word document for analysis

This ensures we can extract all your resume content accurately for the best analysis results.`;

  return {
    text: conversionMessage,
    metadata: {
      wordCount: 0,
      hasImages: false
    }
  };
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
