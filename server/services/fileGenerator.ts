import * as puppeteer from 'puppeteer';
import * as officegen from 'officegen';

/**
 * Generates a PDF buffer from resume text using Puppeteer
 */
export async function generatePdfBuffer(resumeText: string): Promise<Buffer> {
  let browser: puppeteer.Browser | null = null;
  
  try {
    browser = await puppeteer.launch({
      headless: true,
      // Try Chromium first, fall back to auto-detection
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-125.0.6422.141/bin/chromium-browser',
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-web-security',
        '--no-first-run',
        '--disable-extensions',
        '--disable-default-apps'
      ],
      timeout: 30000 // 30 second timeout
    });
    
    const page = await browser.newPage();
    
    // Create professional HTML with proper styling
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        @page {
          margin: 0.75in;
          size: A4;
        }
        body {
          font-family: 'Times New Roman', serif;
          font-size: 11pt;
          line-height: 1.4;
          margin: 0;
          padding: 0;
          color: #000;
        }
        h1, h2, h3 {
          font-weight: bold;
          margin: 16px 0 8px 0;
        }
        h1 {
          font-size: 16pt;
          text-align: center;
          border-bottom: 2px solid #000;
          padding-bottom: 8px;
          margin-bottom: 16px;
        }
        h2 {
          font-size: 13pt;
          text-transform: uppercase;
          border-bottom: 1px solid #666;
          padding-bottom: 4px;
        }
        h3 {
          font-size: 11pt;
          margin-bottom: 4px;
        }
        p {
          margin: 8px 0;
        }
        ul {
          margin: 8px 0;
          padding-left: 20px;
        }
        li {
          margin: 4px 0;
        }
        .contact-info {
          text-align: center;
          margin-bottom: 20px;
          font-size: 10pt;
        }
      </style>
    </head>
    <body>
      ${formatResumeHtml(resumeText)}
    </body>
    </html>
    `;
    
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0.75in',
        right: '0.75in',
        bottom: '0.75in',
        left: '0.75in'
      }
    });
    
    return Buffer.from(pdfBuffer);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error(`Failed to generate PDF: ${error?.message || 'Unknown error'}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('Error closing browser:', closeError);
      }
    }
  }
}

/**
 * Generates a DOCX buffer from resume text using officegen
 */
export async function generateDocxBuffer(resumeText: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const docx = officegen('docx');
      
      // Configure document properties
      docx.setDocTitle('Professional Resume');
      docx.setDocSubject('Improved Resume');
      docx.setDocKeywords('resume, professional, career');
      
      // Split text into sections and format appropriately
      const sections = parseResumeText(resumeText);
      
      sections.forEach((section, index) => {
        if (section.type === 'header') {
          // Add header text with larger font
          const header = docx.createP();
          header.addText(section.content, {
            font_size: 16,
            bold: true,
            align: 'center'
          });
          
          if (index === 0) {
            // Add line after main header
            const line = docx.createP();
            line.addHorizontalLine();
          }
        } else if (section.type === 'section_title') {
          // Add section title
          const title = docx.createP();
          title.addText(section.content, {
            font_size: 13,
            bold: true,
            underline: true
          });
        } else if (section.type === 'content') {
          // Add regular content
          const content = docx.createP();
          content.addText(section.content, {
            font_size: 11
          });
        } else if (section.type === 'bullet') {
          // Add bullet point
          const bullet = docx.createP();
          bullet.addText(`• ${section.content}`, {
            font_size: 11
          });
        }
      });
      
      // Generate the buffer
      const chunks: Buffer[] = [];
      
      docx.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
      });
      
      docx.on('end', () => {
        const buffer = Buffer.concat(chunks);
        resolve(buffer);
      });
      
      docx.on('error', (error: Error) => {
        reject(new Error(`Failed to generate DOCX: ${error.message}`));
      });
      
      docx.generate();
      
    } catch (error) {
      reject(new Error(`Failed to generate DOCX: ${error.message}`));
    }
  });
}

/**
 * Formats resume text as HTML with proper styling
 */
function formatResumeHtml(resumeText: string): string {
  const lines = resumeText.split('\n');
  let html = '';
  let isFirstLine = true;
  
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) {
      html += '<br>';
      return;
    }
    
    // Detect headers (usually the first significant line or lines in all caps)
    if (isFirstLine && trimmed.length > 0) {
      html += `<h1>${escapeHtml(trimmed)}</h1>`;
      isFirstLine = false;
    }
    // Detect contact info (email, phone patterns)
    else if (trimmed.includes('@') || /\(\d{3}\)|\d{3}-\d{3}-\d{4}/.test(trimmed)) {
      html += `<div class="contact-info">${escapeHtml(trimmed)}</div>`;
    }
    // Detect section headers (all caps, ends with colon, or short lines)
    else if (trimmed === trimmed.toUpperCase() && trimmed.length > 3 && trimmed.length < 50) {
      html += `<h2>${escapeHtml(trimmed)}</h2>`;
    }
    // Detect job titles or subsection headers
    else if (trimmed.length < 80 && (trimmed.includes(' - ') || trimmed.includes(' | '))) {
      html += `<h3>${escapeHtml(trimmed)}</h3>`;
    }
    // Detect bullet points
    else if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
      html += `<li>${escapeHtml(trimmed.substring(1).trim())}</li>`;
    }
    // Regular paragraph text
    else {
      html += `<p>${escapeHtml(trimmed)}</p>`;
    }
  });
  
  return html;
}

/**
 * Parses resume text into structured sections for DOCX generation
 */
function parseResumeText(resumeText: string): Array<{type: string, content: string}> {
  const lines = resumeText.split('\n');
  const sections: Array<{type: string, content: string}> = [];
  let isFirstLine = true;
  
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;
    
    if (isFirstLine && trimmed.length > 0) {
      sections.push({ type: 'header', content: trimmed });
      isFirstLine = false;
    }
    else if (trimmed.includes('@') || /\(\d{3}\)|\d{3}-\d{3}-\d{4}/.test(trimmed)) {
      sections.push({ type: 'content', content: trimmed });
    }
    else if (trimmed === trimmed.toUpperCase() && trimmed.length > 3 && trimmed.length < 50) {
      sections.push({ type: 'section_title', content: trimmed });
    }
    else if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
      sections.push({ type: 'bullet', content: trimmed.substring(1).trim() });
    }
    else {
      sections.push({ type: 'content', content: trimmed });
    }
  });
  
  return sections;
}

/**
 * Escapes HTML characters
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}