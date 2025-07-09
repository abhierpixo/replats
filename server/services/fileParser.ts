import * as mammoth from 'mammoth';
import * as fs from 'fs';
import { createWorker } from 'tesseract.js';
import { fromBuffer } from 'pdf2pic';
import PDFParser from 'pdf2json';
// Remove pdfjs-dist due to ESM compatibility issues - using pdf2json only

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
  
  // Method 1: Try pdf2json first (lightweight and reliable)
  try {
    console.log('Attempting PDF text extraction with pdf2json...');
    const extractedText = await extractTextWithPdf2json(buffer);
    
    if (extractedText && extractedText.length > 50) {
      console.log(`Successfully extracted ${extractedText.length} characters from PDF using pdf2json`);
      return {
        text: extractedText,
        metadata: {
          wordCount: extractedText.split(/\s+/).filter(word => word.length > 0).length,
          hasImages: false
        }
      };
    }
    throw new Error('Insufficient text extracted with pdf2json');
  } catch (pdf2jsonError) {
    console.log('pdf2json failed, falling back to OCR:', pdf2jsonError);
    
    // Method 2: OCR fallback for image-based PDFs
      try {
        console.log('Converting PDF to image for OCR...');
        const convert = fromBuffer(buffer, {
          density: 150,
          saveFilename: "page",
          savePath: "/tmp",
          format: "png",
          width: 600,
          height: 800
        });
        
        const conversionPromise = convert(1, { responseType: "buffer" });
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('PDF conversion timeout')), 20000)
        );
        
        const pageImage = await Promise.race([conversionPromise, timeoutPromise]) as any;
        
        if (!pageImage?.buffer || pageImage.buffer.length === 0) {
          throw new Error('Failed to convert PDF to image');
        }
        
        console.log('PDF converted to image, starting OCR...');
        
        let worker;
        try {
          worker = await createWorker('eng');
          
          const ocrPromise = worker.recognize(pageImage.buffer);
          const ocrTimeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('OCR timeout')), 30000)
          );
          
          const { data: { text } } = await Promise.race([ocrPromise, ocrTimeoutPromise]) as any;
          
          const cleanText = text.trim();
          
          if (!cleanText || cleanText.length < 20) {
            throw new Error('Insufficient text extracted from PDF with OCR');
          }
          
          console.log(`Successfully extracted ${cleanText.length} characters from PDF using OCR`);
          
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
      } catch (ocrError) {
        console.error('All PDF parsing methods failed:', { pdf2jsonError, ocrError });
        
        // Final fallback message
        const fallbackMessage = `PDF text extraction failed. For the most accurate analysis:

1. Copy all text from your PDF and paste into a new text file (.txt)
2. Upload the text file for analysis

OR

1. Save your PDF as a Word document (.docx) 
2. Upload the Word document

This ensures we can extract all your resume content for the best analysis.`;

        return {
          text: fallbackMessage,
          metadata: {
            wordCount: 0,
            hasImages: false
          }
        };
      }
    }
  }

// Helper function for pdf2json
async function extractTextWithPdf2json(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();
    
    pdfParser.on('pdfParser_dataError', (errData: any) => {
      reject(new Error(`pdf2json error: ${errData.parserError}`));
    });
    
    pdfParser.on('pdfParser_dataReady', (pdfData: any) => {
      try {
        let text = '';
        
        if (pdfData && pdfData.Pages) {
          for (const page of pdfData.Pages) {
            if (page.Texts) {
              for (const textItem of page.Texts) {
                if (textItem.R) {
                  for (const run of textItem.R) {
                    if (run.T) {
                      text += decodeURIComponent(run.T) + ' ';
                    }
                  }
                }
              }
            }
          }
        }
        
        // Fix spaced-out characters and clean text properly
        let cleanText = text.trim()
          .replace(/\s+/g, ' ') // Replace multiple spaces with single space
          .replace(/\s+([.,!?;:])/g, '$1') // Remove space before punctuation
          .replace(/([a-zA-Z])\s+([a-zA-Z])/g, (match, p1, p2) => {
            // If two single letters are separated by space, check if they should be joined
            if (p1.length === 1 && p2.length === 1) {
              return p1 + p2; // Join single spaced letters
            }
            return match;
          });
        
        // Additional cleaning for common PDF parsing artifacts
        cleanText = cleanText
          .replace(/([A-Z])\s+([A-Z])\s+([A-Z])/g, '$1$2$3') // Join uppercase letters
          .replace(/([a-z])\s+([a-z])/g, '$1$2') // Join lowercase letters
          .replace(/(\d)\s+(\d)/g, '$1$2') // Join digits
          .trim();
        
        resolve(cleanText);
      } catch (error) {
        reject(error);
      }
    });
    
    // Set timeout
    setTimeout(() => {
      reject(new Error('pdf2json timeout'));
    }, 15000);
    
    pdfParser.parseBuffer(buffer);
  });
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
