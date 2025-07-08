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

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
