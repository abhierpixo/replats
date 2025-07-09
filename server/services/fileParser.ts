import { createWorker } from 'tesseract.js';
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
    // For now, use OCR to extract text from PDF since we don't have a proper PDF parser
    const worker = await createWorker('eng');
    
    // Convert buffer to a temporary file for tesseract processing
    const tempPath = `/tmp/temp_pdf_${Date.now()}.pdf`;
    fs.writeFileSync(tempPath, buffer);
    
    try {
      const { data: { text } } = await worker.recognize(tempPath);
      await worker.terminate();
      
      // Clean up temporary file
      fs.unlinkSync(tempPath);
      
      return {
        text: text.trim(),
        metadata: {
          wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
          hasImages: true
        }
      };
    } catch (ocrError) {
      await worker.terminate();
      fs.unlinkSync(tempPath);
      throw ocrError;
    }
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`PDF parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
