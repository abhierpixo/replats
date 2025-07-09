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
  try {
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
    throw new Error(`Failed to parse ${fileType} file: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
  try {
    console.log('Attempting to parse PDF with OCR...');
    
    // Convert PDF to images using pdf2pic
    const convert = fromBuffer(buffer, {
      density: 200,           // Higher density for better OCR
      saveFilename: "page",
      savePath: "/tmp",
      format: "png",
      width: 800,
      height: 1200
    });
    
    // Convert first page (most resumes are single page)
    const pageImage = await convert(1, { responseType: "buffer" });
    
    if (!pageImage.buffer) {
      throw new Error('Failed to convert PDF to image');
    }
    
    // Use OCR to extract text from the image
    const worker = await createWorker('eng');
    
    try {
      const { data: { text } } = await worker.recognize(pageImage.buffer);
      await worker.terminate();
      
      const cleanText = text.trim();
      
      if (!cleanText || cleanText.length < 50) {
        throw new Error('Insufficient text extracted from PDF');
      }
      
      return {
        text: cleanText,
        metadata: {
          wordCount: cleanText.split(/\s+/).filter(word => word.length > 0).length,
          hasImages: true
        }
      };
    } catch (ocrError) {
      await worker.terminate();
      throw ocrError;
    }
    
  } catch (error) {
    console.error('PDF parsing error:', error);
    
    // If OCR fails, provide a helpful fallback message
    const fallbackMessage = `PDF processing encountered an issue. For best results, please:

1. Convert your PDF to a text (.txt) or Word (.docx) file, or
2. Copy and paste the text directly from your PDF into a text file
3. Upload the text/Word file for analysis

This will ensure accurate text extraction and better resume analysis.`;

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
