import { createWorker } from 'tesseract.js';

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
    // For production, you would use a proper PDF parser like pdf-parse
    // For now, we'll implement a basic text extraction simulation
    const text = buffer.toString('utf-8');
    
    // Basic PDF text extraction - in production use pdf-parse or similar
    let extractedText = '';
    
    // Simple heuristic: look for readable text patterns
    const lines = text.split('\n');
    for (const line of lines) {
      // Filter out binary content and keep readable text
      if (line.match(/^[A-Za-z0-9\s.,;:!?()-]+$/)) {
        extractedText += line + '\n';
      }
    }
    
    if (extractedText.trim().length === 0) {
      // Fallback: try to extract any printable characters
      extractedText = text.replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    
    return {
      text: extractedText,
      metadata: {
        wordCount: extractedText.split(/\s+/).filter(word => word.length > 0).length,
        hasImages: text.includes('/Image') || text.includes('/XObject')
      }
    };
  } catch (error) {
    throw new Error(`PDF parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function parseDocx(buffer: Buffer): Promise<ParsedContent> {
  try {
    // For production, you would use mammoth or similar library
    // For now, we'll implement a basic DOCX text extraction
    const text = buffer.toString('utf-8');
    
    // Basic DOCX text extraction - look for document content
    let extractedText = '';
    
    // DOCX files are XML-based, try to extract text from document.xml patterns
    const xmlMatches = text.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
    if (xmlMatches) {
      extractedText = xmlMatches
        .map(match => match.replace(/<[^>]+>/g, ''))
        .join(' ');
    } else {
      // Fallback: extract readable text
      extractedText = text.replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    
    return {
      text: extractedText,
      metadata: {
        wordCount: extractedText.split(/\s+/).filter(word => word.length > 0).length
      }
    };
  } catch (error) {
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
