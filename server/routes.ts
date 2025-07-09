import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
// STRIPE TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
// import Stripe from "stripe";
import { storage } from "./storage";
import { parseFile, validateFileType, validateFileSize } from "./services/fileParser";
import { performCompleteAnalysis, generateImprovedResumeForId } from "./services/analysisEngine";
import { insertResumeSchema, insertPaymentSchema } from "@shared/schema";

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

  // Generate improved resume endpoint
  app.post("/api/generate-improved-resume/:resumeId", async (req, res) => {
    try {
      const resumeId = parseInt(req.params.resumeId);
      const { format = "txt" } = req.body; // Default to txt if no format specified
      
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
      
      // Add timeout for AI generation to prevent 502 errors
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout - AI service taking too long')), 25000); // 25 second timeout
      });
      
      const improvedText = await Promise.race([
        generateImprovedResumeForId(resumeId),
        timeoutPromise
      ]) as string;
      
      // Get original resume for filename
      const resume = await storage.getResume(resumeId);
      const baseFilename = resume?.filename?.replace(/\.[^/.]+$/, "") || `resume-${resumeId}`;
      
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

  const httpServer = createServer(app);
  return httpServer;
}
