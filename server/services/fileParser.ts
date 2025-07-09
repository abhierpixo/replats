import * as mammoth from 'mammoth';
import * as fs from 'fs';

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
    // For now, provide a helpful message for PDF files
    // In a production environment, you would use a proper PDF parsing library
    // that doesn't have import issues like pdf2pic or pdfjs-dist
    console.log('PDF file received, but PDF parsing is temporarily disabled to prevent startup errors.');
    
    // Return a message asking user to convert to text format
    const errorMessage = `PDF parsing is currently unavailable. Please convert your PDF to a text (.txt) or Word (.docx) file and try again. 

If your PDF contains mostly text, you can:
1. Open it in a PDF viewer
2. Select all text (Ctrl+A / Cmd+A)
3. Copy and paste into a text document
4. Save as .txt or .docx file

This will ensure better text extraction quality for resume analysis.`;

    return {
      text: errorMessage,
      metadata: {
        wordCount: 0,
        hasImages: false
      }
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`PDF processing failed: Please use .txt or .docx format instead.`);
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
