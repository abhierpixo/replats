
import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
});

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  filename: text("filename").notNull(),
  originalText: text("original_text").notNull(),
  fileType: text("file_type").notNull(),
  analysisStatus: text("analysis_status").notNull().default("pending"),
  selectedTemplate: text("selected_template"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const analysisResults = pgTable("analysis_results", {
  id: serial("id").primaryKey(),
  resumeId: integer("resume_id").notNull(),
  overallScore: integer("overall_score").notNull(),
  grammarScore: integer("grammar_score").notNull(),
  formattingScore: integer("formatting_score").notNull(),
  atsScore: integer("ats_score").notNull(),
  careerImpactScore: integer("career_impact_score").notNull(),
  grammarIssues: jsonb("grammar_issues").$type<Array<{
    type: string;
    message: string;
    line?: number;
    suggestion?: string;
  }>>().notNull().default([]),
  formattingIssues: jsonb("formatting_issues").$type<Array<{
    type: string;
    message: string;
    suggestion: string;
  }>>().notNull().default([]),
  atsIssues: jsonb("ats_issues").$type<Array<{
    type: string;
    message: string;
    missingKeywords: string[];
    suggestions: string[];
  }>>().notNull().default([]),
  careerImpactIssues: jsonb("career_impact_issues").$type<Array<{
    type: string;
    message: string;
    suggestions: string[];
  }>>().notNull().default([]),
  recommendations: jsonb("recommendations").$type<Array<{
    category: string;
    priority: "high" | "medium" | "low";
    suggestion: string;
    impact: string;
  }>>().notNull().default([]),
  keywordMatchRate: integer("keyword_match_rate").notNull(),
  suggestedKeywords: jsonb("suggested_keywords").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  resumeId: integer("resume_id").notNull(),
  userId: integer("user_id"),
  stripePaymentIntentId: text("stripe_payment_intent_id").notNull(),
  amount: integer("amount").notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
});

export const insertResumeSchema = createInsertSchema(resumes).pick({
  filename: true,
  originalText: true,
  fileType: true,
});

export const insertAnalysisResultSchema = createInsertSchema(analysisResults).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).pick({
  resumeId: true,
  userId: true,
  stripePaymentIntentId: true,
  amount: true,
  status: true,
});

// Resume template schemas
export const resumeTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(["modern", "classic", "executive", "creative", "technical", "academic", "minimalist", "corporate", "startup", "traditional"]),
  description: z.string(),
  previewImage: z.string(),
  colorScheme: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    text: z.string(),
    background: z.string(),
  }),
  layout: z.object({
    columns: z.number(),
    headerStyle: z.enum(["centered", "left-aligned", "split", "banner"]),
    sectionSpacing: z.enum(["compact", "normal", "spacious"]),
    fontFamily: z.string(),
    fontSize: z.object({
      name: z.number(),
      title: z.number(),
      section: z.number(),
      body: z.number(),
    }),
  }),
  sections: z.object({
    header: z.object({
      includePhoto: z.boolean(),
      showSocialLinks: z.boolean(),
      layout: z.enum(["traditional", "modern", "minimal"]),
    }),
    summary: z.object({
      position: z.enum(["top", "after-contact", "sidebar"]),
      style: z.enum(["paragraph", "bullets", "highlight-box"]),
    }),
    experience: z.object({
      dateFormat: z.enum(["month-year", "year-only", "full-date"]),
      showCompanyLogo: z.boolean(),
      bulletStyle: z.enum(["standard", "custom", "none"]),
    }),
    education: z.object({
      includeGPA: z.boolean(),
      showInstitutionLogo: z.boolean(),
      position: z.enum(["after-experience", "sidebar", "top"]),
    }),
    skills: z.object({
      format: z.enum(["list", "bars", "tags", "grid"]),
      showProficiency: z.boolean(),
      groupByCategory: z.boolean(),
    }),
  }),
  industryTags: z.array(z.string()),
  careerLevel: z.enum(["entry", "mid", "senior", "executive"]),
  atsOptimized: z.boolean(),
});

export const templateSelectionSchema = z.object({
  resumeId: z.number(),
  templateId: z.string(),
  customizations: z.object({
    colorScheme: resumeTemplateSchema.shape.colorScheme.optional(),
    layout: resumeTemplateSchema.shape.layout.partial().optional(),
    sections: resumeTemplateSchema.shape.sections.partial().optional(),
  }).optional(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type ResumeTemplate = z.infer<typeof resumeTemplateSchema>;
export type TemplateSelection = z.infer<typeof templateSelectionSchema>;
