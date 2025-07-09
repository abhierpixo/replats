import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
// STRIPE TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
// import Stripe from "stripe";
import { storage } from "./storage";
import { parseFile, validateFileType, validateFileSize } from "./services/fileParser";
import { performCompleteAnalysis } from "./services/analysisEngine";
import { insertResumeSchema, insertPaymentSchema } from "@shared/schema";
import { templates, generateTemplatedResume, getTemplateById } from "./services/templateEngine";
import { createImprovedResumeFromAnalysis } from "./services/resumeImprover";
import { generatePdfBuffer, generateDocxBuffer } from "./services/fileGenerator";
import { analyzeGrammar, analyzeFormatting, analyzeATS, analyzeCareerImpact, generateRecommendations } from "./services/gemini";

// STRIPE TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
// if (!process.env.STRIPE_SECRET_KEY) {
//   console.warn('Warning: STRIPE_SECRET_KEY not found. Payment functionality will be limited.');
// }

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_default', {
//   apiVersion: "2025-06-30.basil",
// });

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Test route
  app.get("/api/test", (req, res) => {
    res.json({ message: "API is working", timestamp: new Date().toISOString() });
  });

  // Debug route to check POST handling
  app.post("/api/debug", (req, res) => {
    res.json({ message: "POST endpoint working", body: req.body });
  });

  // Raw Gemini API endpoint for resume scoring
  app.post("/api/gemini-score", async (req, res) => {
    try {
      console.log('=== GEMINI RAW SCORING API CALLED ===');
      
      const { resumeText } = req.body;
      
      if (!resumeText || typeof resumeText !== 'string') {
        return res.status(400).json({ 
          error: "Missing resumeText in request body",
          instruction: "Send JSON: { \"resumeText\": \"your resume content here\" }"
        });
      }

      console.log(`Processing text: ${resumeText.length} characters`);
      console.log(`Content preview: "${resumeText.substring(0, 200)}..."`);
      
      // Direct Gemini API calls
      console.log('Making Gemini API calls...');
      
      const analysisTimeout = 30000; // 30 seconds timeout
      const [grammarAnalysis, formattingAnalysis, atsAnalysis, careerImpactAnalysis] = await Promise.race([
        Promise.all([
          analyzeGrammar(resumeText),
          analyzeFormatting(resumeText),
          analyzeATS(resumeText),
          analyzeCareerImpact(resumeText)
        ]),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Gemini API calls timed out')), analysisTimeout)
        )
      ]) as any;
      
      console.log('Gemini analysis complete, generating recommendations...');
      
      const recommendations = await generateRecommendations(
        grammarAnalysis,
        formattingAnalysis, 
        atsAnalysis,
        careerImpactAnalysis
      );

      // Calculate overall score
      const overallScore = Math.round(
        (grammarAnalysis.score + formattingAnalysis.score + 
         atsAnalysis.score + careerImpactAnalysis.score) / 4
      );

      const response = {
        success: true,
        analysis: {
          overallScore,
          breakdown: {
            grammar: {
              score: grammarAnalysis.score,
              issues: grammarAnalysis.issues,
              description: "Grammar, spelling, and language quality"
            },
            formatting: {
              score: formattingAnalysis.score,
              issues: formattingAnalysis.issues,
              description: "Layout, structure, and visual presentation"
            },
            atsCompatibility: {
              score: atsAnalysis.score,
              keywordMatchRate: atsAnalysis.keywordMatchRate,
              issues: atsAnalysis.issues,
              suggestedKeywords: atsAnalysis.suggestedKeywords,
              description: "Applicant Tracking System optimization"
            },
            careerImpact: {
              score: careerImpactAnalysis.score,
              issues: careerImpactAnalysis.issues,
              description: "Achievement quantification and impact demonstration"
            }
          },
          recommendations: recommendations.recommendations
        },
        metadata: {
          textLength: resumeText.length,
          wordCount: resumeText.split(/\s+/).filter(w => w.length > 0).length,
          processingTime: new Date().toISOString()
        },
        instructions: {
          usage: "Direct Gemini API analysis of resume text",
          scoring: "Scores are out of 100 for each category",
          categories: [
            "Grammar: Language quality and correctness",
            "Formatting: Visual structure and presentation", 
            "ATS Compatibility: Keyword optimization for tracking systems",
            "Career Impact: Achievement quantification and impact"
          ]
        }
      };

      console.log('=== GEMINI ANALYSIS COMPLETE ===');
      console.log(`Overall Score: ${overallScore}/100`);
      console.log(`Grammar: ${grammarAnalysis.score}/100`);
      console.log(`Formatting: ${formattingAnalysis.score}/100`);
      console.log(`ATS: ${atsAnalysis.score}/100`);
      console.log(`Career Impact: ${careerImpactAnalysis.score}/100`);
      console.log(`Recommendations: ${recommendations.recommendations?.length || 0} items`);
      
      res.json(response);
      
    } catch (error: any) {
      console.error('Gemini scoring error:', error);
      res.status(500).json({ 
        error: error.message || "Failed to score resume with Gemini",
        instruction: "Ensure resumeText is provided and Gemini API is accessible"
      });
    }
  });

  // Get all available templates
  app.get("/api/templates", (req, res) => {
    try {
      const allTemplates = templates.map(template => ({
        id: template.id,
        name: template.name,
        description: template.description,
        style: template.style,
        color: template.color
      }));
      
      res.json({ templates: allTemplates });
    } catch (error) {
      console.error("Templates route error:", error);
      res.status(500).json({ message: "Error fetching templates", error: error.message });
    }
  });
  
  // Upload and analyze resume
  app.post("/api/upload", upload.single('resume'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const { buffer, originalname } = req.file;
      
      // Validate file
      validateFileSize(buffer);
      const fileType = validateFileType(originalname);
      
      // Parse file content
      const parsedContent = await parseFile(buffer, fileType, originalname);
      
      console.log(`File upload: ${originalname}, Type: ${fileType}, Content length: ${parsedContent.text.length}`);
      console.log(`Content preview: ${parsedContent.text.substring(0, 100)}...`);
      
      if (!parsedContent.text.trim()) {
        return res.status(400).json({ message: "No readable text found in the file" });
      }
      
      // Create resume record
      const resumeData = {
        filename: originalname,
        originalText: parsedContent.text,
        fileType: fileType,
      };
      
      const validatedData = insertResumeSchema.parse(resumeData);
      const resume = await storage.createResume(validatedData);
      
      // Start analysis in background
      setTimeout(async () => {
        try {
          console.log(`Starting analysis for resume ${resume.id}...`);
          await storage.updateResumeStatus(resume.id, "analyzing");
          
          console.log(`Performing complete analysis for resume ${resume.id}...`);
          const analysisResult = await performCompleteAnalysis(resume.id, parsedContent.text);
          console.log(`Analysis completed for resume ${resume.id}, saving results...`);
          
          await storage.createAnalysisResult(analysisResult);
          await storage.updateResumeStatus(resume.id, "completed");
          console.log(`Analysis fully completed for resume ${resume.id}`);
        } catch (error) {
          console.error(`Analysis failed for resume ${resume.id}:`, error);
          await storage.updateResumeStatus(resume.id, "failed");
        }
      }, 1000);
      
      res.json({ 
        resumeId: resume.id, 
        status: "uploaded", 
        filename: originalname,
        wordCount: parsedContent.metadata?.wordCount || 0
      });
      
    } catch (error: any) {
      console.error("Upload error:", error);
      res.status(400).json({ message: error.message || "Upload failed" });
    }
  });
  
  // Get analysis status and results
  app.get("/api/analysis/:resumeId", async (req, res) => {
    try {
      const resumeId = parseInt(req.params.resumeId);
      
      const resume = await storage.getResume(resumeId);
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      const analysis = await storage.getAnalysisResult(resumeId);
      const payment = await storage.getPayment(resumeId);
      
      res.json({
        status: resume.analysisStatus,
        analysis: analysis || null,
        isPaid: payment?.status === "succeeded" || false,
        resumeId
      });
      
    } catch (error: any) {
      console.error("Analysis fetch error:", error);
      res.status(500).json({ message: "Failed to fetch analysis" });
    }
  });
  
  // TEMPORARY PAYMENT SIMULATION ENDPOINT FOR TESTING
  app.post("/api/simulate-payment", async (req, res) => {
    try {
      const { resumeId } = req.body;
      
      if (!resumeId) {
        return res.status(400).json({ message: "Resume ID required" });
      }
      
      const resume = await storage.getResume(resumeId);
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      // Create a payment record with succeeded status
      const paymentData = {
        resumeId,
        userId: null,
        amount: 499, // $4.99 in cents
        currency: "usd",
        status: "succeeded" as const,
        stripePaymentIntentId: `pi_test_${Date.now()}`, // Simulated payment intent ID
      };
      
      await storage.createPayment(paymentData);
      
      res.json({ 
        success: true, 
        message: "Payment simulated successfully",
        resumeId 
      });
      
    } catch (error: any) {
      console.error("Payment simulation error:", error);
      res.status(500).json({ message: "Failed to simulate payment" });
    }
  });

  // STRIPE PAYMENT ROUTES TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
  // Create payment intent
  /* app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { resumeId, amount = 499 } = req.body; // Default $4.99
      
      if (!resumeId) {
        return res.status(400).json({ message: "Resume ID required" });
      }
      
      const resume = await storage.getResume(resumeId);
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      // Check if already paid
      const existingPayment = await storage.getPayment(resumeId);
      if (existingPayment?.status === "succeeded") {
        return res.status(400).json({ message: "Resume already paid for" });
      }
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount), // Amount in cents
        currency: "usd",
        metadata: {
          resumeId: resumeId.toString(),
        },
      });
      
      // Store payment record
      const paymentData = {
        resumeId,
        userId: null,
        stripePaymentIntentId: paymentIntent.id,
        amount,
        status: "pending",
      };
      
      const validatedPayment = insertPaymentSchema.parse(paymentData);
      await storage.createPayment(validatedPayment);
      
      res.json({ clientSecret: paymentIntent.client_secret });
      
    } catch (error: any) {
      console.error("Payment intent creation error:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  }); */
  
  // STRIPE WEBHOOK TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
  /* app.post("/api/webhook/stripe", async (req, res) => {
    try {
      const event = req.body;
      
      // In production, verify the webhook signature
      // const sig = req.headers['stripe-signature'];
      // const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
      
      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const resumeId = parseInt(paymentIntent.metadata.resumeId);
        
        // Update payment status
        const payment = await storage.getPayment(resumeId);
        if (payment) {
          await storage.updatePaymentStatus(payment.id, "succeeded");
        }
      }
      
      res.json({ received: true });
      
    } catch (error: any) {
      console.error("Webhook error:", error);
      res.status(400).json({ message: "Webhook error" });
    }
  }); */
  
  // Get resume details
  app.get("/api/resume/:resumeId", async (req, res) => {
    try {
      const resumeId = parseInt(req.params.resumeId);
      const resume = await storage.getResume(resumeId);
      
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      res.json({
        id: resume.id,
        filename: resume.filename,
        status: resume.analysisStatus,
        createdAt: resume.createdAt,
      });
      
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch resume" });
    }
  });

  // Template selection endpoint
  app.post("/api/select-template", async (req, res) => {
    try {
      const { resumeId, templateId, customizations } = req.body;
      
      if (!resumeId || !templateId) {
        return res.status(400).json({ message: "Resume ID and template ID are required" });
      }
      
      // Update resume with selected template
      await storage.updateResumeTemplate(resumeId, templateId);
      
      res.json({ 
        success: true, 
        message: "Template selected successfully",
        resumeId,
        templateId 
      });
      
    } catch (error: any) {
      console.error("Template selection error:", error);
      res.status(500).json({ message: "Failed to select template" });
    }
  });

  // Get available templates endpoint
  app.get("/api/templates", async (req, res) => {
    try {
      const { templates } = await import('./services/templateRenderer');
      res.json({ templates });
    } catch (error: any) {
      console.error("Templates fetch error:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  // Generate improved resume endpoint
  app.post("/api/generate-improved-resume/:resumeId", async (req, res) => {
    try {
      const resumeId = parseInt(req.params.resumeId);
      const { format = "txt", templateId } = req.body; // Default to txt if no format specified
      
      if (!resumeId) {
        return res.status(400).json({ message: "Invalid resume ID" });
      }
      
      // Validate format
      if (!["pdf", "docx", "txt"].includes(format)) {
        return res.status(400).json({ message: "Invalid format. Supported formats: pdf, docx, txt" });
      }
      
      // Check if payment is completed for this resume
      const payment = await storage.getPayment(resumeId);
      if (!payment || payment.status !== "succeeded") {
        return res.status(403).json({ message: "Payment required to generate improved resume" });
      }
      
      // Get the analysis results and resume from storage
      const analysisResult = await storage.getAnalysisResult(resumeId);
      if (!analysisResult) {
        throw new Error('Analysis results not found - please wait for analysis to complete');
      }
      
      const resume = await storage.getResume(resumeId);
      if (!resume) {
        throw new Error('Resume not found');
      }

      let improvedText: string;
      
      try {
        console.log(`Creating improved resume for ${resumeId} using template system...`);
        
        // Check if a template is selected
        const selectedTemplateId = templateId || resume.selectedTemplate;
        
        if (selectedTemplateId) {
          // Use template system to generate improved resume
          const { renderResumeWithTemplate } = await import('./services/templateRenderer');
          improvedText = await renderResumeWithTemplate(
            resumeId,
            selectedTemplateId,
            resume.originalText,
            analysisResult
          );
          
          console.log(`Template-based resume created for ${resumeId}, template: ${selectedTemplateId}`);
        } else {
          // Fallback to traditional improvement without template
          const { createImprovedResumeFromAnalysis, addRecommendationsAppendix } = await import('./services/resumeImprover');
          
          improvedText = await createImprovedResumeFromAnalysis(resumeId);
          improvedText = addRecommendationsAppendix(improvedText, analysisResult);
          
          console.log(`Traditional improved resume created for ${resumeId}`);
        }
        
      } catch (error) {
        console.error('Error creating improved resume:', error);
        // Fallback to basic resume content with analysis suggestions
        improvedText = resume.originalText || 'Resume content not available';
        
        // Add basic improvement note
        if (analysisResult) {
          improvedText = `IMPROVED RESUME (Based on Analysis Score: ${analysisResult.overallScore}/100)
Generated using Resume Review Pro Analysis
${templateId ? `Template: ${templateId}` : 'No template selected'}

${improvedText}

--- ANALYSIS SUMMARY ---
Overall Score: ${analysisResult.overallScore}/100
Grammar Score: ${analysisResult.grammarScore}/100
Formatting Score: ${analysisResult.formattingScore}/100
ATS Score: ${analysisResult.atsScore}/100
Career Impact Score: ${analysisResult.careerImpactScore}/100

--- PRIORITY RECOMMENDATIONS ---
${analysisResult.recommendations.slice(0, 5).map((rec, i) => 
  `${i + 1}. [${rec.priority.toUpperCase()}] ${rec.suggestion}`
).join('\n')}`;
        }
      }
      
      // Get original resume for filename
      const resumeRecord = await storage.getResume(resumeId);
      const baseFilename = resumeRecord?.filename?.replace(/\.[^/.]+$/, "") || `resume-${resumeId}`;
      
      if (format === "txt") {
        // For TXT, return as downloadable file
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Content-Disposition', `attachment; filename="${baseFilename}-improved.txt"`);
        res.send(improvedText);
      } else {
        // For PDF and DOCX, try binary generation with fallback
        try {
          const { generatePdfBuffer, generateDocxBuffer } = await import('./services/fileGenerator');
          
          let buffer: Buffer;
          let mimeType: string;
          let fileExtension: string;
          
          if (format === "pdf") {
            buffer = await generatePdfBuffer(improvedText);
            mimeType = 'application/pdf';
            fileExtension = 'pdf';
          } else { // docx
            buffer = await generateDocxBuffer(improvedText);
            mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
            fileExtension = 'docx';
          }
          
          res.json({
            success: true,
            filename: `${baseFilename}-improved.${fileExtension}`,
            mimeType,
            data: buffer.toString('base64'),
            resumeId,
            format
          });
          
        } catch (binaryError) {
          console.error(`Binary generation failed for ${format}:`, binaryError);
          
          // Fallback to TXT with clear message
          res.setHeader('Content-Type', 'application/json');
          res.json({
            success: true,
            fallback: true,
            originalFormat: format,
            actualFormat: 'txt',
            filename: `${baseFilename}-improved.txt`,
            improvedText,
            message: `${format.toUpperCase()} generation temporarily unavailable. Providing TXT format instead.`,
            resumeId,
            format: 'txt'
          });
        }
      }
      
    } catch (error: any) {
      console.error("Generate improved resume error:", error);
      res.status(500).json({ message: error.message || "Failed to generate improved resume" });
    }
  });



  // Select template for a resume
  app.post("/api/resume/:resumeId/template", async (req, res) => {
    try {
      const { resumeId } = req.params;
      const { templateId } = req.body;
      
      if (!templateId) {
        return res.status(400).json({ message: "Template ID is required" });
      }
      
      // Validate template exists
      const template = getTemplateById(templateId);
      if (!template) {
        return res.status(400).json({ message: "Invalid template ID" });
      }
      
      // Update resume with selected template
      const resume = await storage.getResume(parseInt(resumeId));
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      // Update the selectedTemplate field (this would require updating the storage interface)
      // For now, we'll store it in a simple way
      res.json({ 
        success: true, 
        message: `Template ${template.name} selected for resume ${resumeId}`,
        templateId,
        templateName: template.name
      });
      
    } catch (error: any) {
      console.error("Select template error:", error);
      res.status(500).json({ message: error.message || "Failed to select template" });
    }
  });

  // Generate resume with selected template
  app.post("/api/resume/:resumeId/generate-template", async (req, res) => {
    try {
      const { resumeId } = req.params;
      const { templateId, format = "html" } = req.body;
      
      if (!templateId) {
        return res.status(400).json({ message: "Template ID is required" });
      }
      
      // Get resume and analysis
      const resume = await storage.getResume(parseInt(resumeId));
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      // Get analysis results for improved content
      const analysisResult = await storage.getAnalysisResult(parseInt(resumeId));
      let improvedContent = resume.originalText;
      
      if (analysisResult) {
        try {
          improvedContent = await createImprovedResumeFromAnalysis(parseInt(resumeId));
        } catch (error) {
          console.log("Using original content as improved content failed:", error);
        }
      }
      
      // Generate templated resume
      const templatedResume = generateTemplatedResume(templateId, resume.originalText, improvedContent);
      
      if (format === "html") {
        res.json({
          success: true,
          html: templatedResume,
          templateId,
          resumeId: parseInt(resumeId)
        });
      } else if (format === "pdf") {
        // Generate PDF from HTML template
        const buffer = await generatePdfBuffer(templatedResume);
        const baseFilename = resume.filename?.replace(/\.[^/.]+$/, "") || `resume-${resumeId}`;
        
        res.json({
          success: true,
          filename: `${baseFilename}-${templateId}.pdf`,
          mimeType: 'application/pdf',
          data: buffer.toString('base64'),
          templateId,
          resumeId: parseInt(resumeId)
        });
      } else {
        res.status(400).json({ message: "Unsupported format. Use 'html' or 'pdf'" });
      }
      
    } catch (error: any) {
      console.error("Generate template resume error:", error);
      res.status(500).json({ message: error.message || "Failed to generate templated resume" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
