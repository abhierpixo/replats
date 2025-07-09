import { GoogleGenAI } from "@google/genai";
import { logAIError, logAISuccess } from "../utils/logger.js";

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GrammarAnalysis {
  score: number;
  issues: Array<{
    type: string;
    message: string;
    line?: number;
    suggestion?: string;
  }>;
}

export interface FormattingAnalysis {
  score: number;
  issues: Array<{
    type: string;
    message: string;
    suggestion: string;
  }>;
}

export interface ATSAnalysis {
  score: number;
  keywordMatchRate: number;
  issues: Array<{
    type: string;
    message: string;
    missingKeywords: string[];
    suggestions: string[];
  }>;
  suggestedKeywords: string[];
}

export interface CareerImpactAnalysis {
  score: number;
  issues: Array<{
    type: string;
    message: string;
    suggestions: string[];
  }>;
}

export interface OverallRecommendations {
  recommendations: Array<{
    category: string;
    priority: "high" | "medium" | "low";
    suggestion: string;
    impact: string;
  }>;
}

export async function analyzeGrammar(text: string): Promise<GrammarAnalysis> {
  try {
    const systemPrompt = `You are a professional grammar and spelling checker. Analyze the text for grammatical errors, spelling mistakes, and language issues. Provide a score from 0-100 and detailed issues with suggestions. Respond with JSON in this format: 
{'score': number, 'issues': [{'type': string, 'message': string, 'line': number, 'suggestion': string}]}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "number" },
            issues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  message: { type: "string" },
                  line: { type: "number" },
                  suggestion: { type: "string" }
                },
                required: ["type", "message"]
              }
            }
          },
          required: ["score", "issues"]
        }
      },
      contents: `Analyze this resume text for grammar and spelling issues:\n\n${text}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return {
        score: Math.max(0, Math.min(100, result.score || 0)),
        issues: result.issues || [],
      };
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    const { userMessage } = logAIError("gemini", "grammar", error as Error);
    return { 
      score: 0, 
      issues: [{ 
        type: "error", 
        message: userMessage, 
        suggestion: "Please try again" 
      }] 
    };
  }
}

export async function analyzeFormatting(text: string): Promise<FormattingAnalysis> {
  try {
    const systemPrompt = `You are a resume formatting expert. Analyze the text for formatting consistency, structure, and professional presentation. Look for font inconsistencies, spacing issues, section organization, and overall layout. Provide a score from 0-100 and detailed issues with suggestions. Respond with JSON in this format: 
{'score': number, 'issues': [{'type': string, 'message': string, 'suggestion': string}]}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "number" },
            issues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  message: { type: "string" },
                  suggestion: { type: "string" }
                },
                required: ["type", "message", "suggestion"]
              }
            }
          },
          required: ["score", "issues"]
        }
      },
      contents: `Analyze this resume text for formatting and structure issues:\n\n${text}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return {
        score: Math.max(0, Math.min(100, result.score || 0)),
        issues: result.issues || [],
      };
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    const { userMessage } = logAIError("gemini", "formatting", error as Error);
    return { 
      score: 0, 
      issues: [{ 
        type: "error", 
        message: userMessage, 
        suggestion: "Please try again" 
      }] 
    };
  }
}

export async function analyzeATS(text: string, targetKeywords?: string[]): Promise<ATSAnalysis> {
  try {
    const systemPrompt = `You are an ATS (Applicant Tracking System) compatibility expert. 

IMPORTANT: First analyze the resume to identify the candidate's job field/industry (e.g., Product Manager, Marketing, Sales, Engineering, Finance, etc.), then provide keywords ONLY relevant to that specific field.

Your analysis should:
1. Identify the job role/industry from the resume content
2. Suggest keywords specific to that field/role 
3. Calculate keyword match rate based on industry-relevant terms already present
4. Provide ATS optimization suggestions specific to their career field

DO NOT suggest generic tech keywords unless the resume is clearly for a technical role.

Examples:
- Product Manager resume → product strategy, roadmapping, user research, stakeholder management, OKRs, A/B testing
- Marketing resume → SEO, content marketing, lead generation, campaign management, analytics, brand management  
- Sales resume → pipeline management, CRM, lead qualification, revenue growth, client relationship management
- Finance resume → financial analysis, budgeting, forecasting, compliance, risk management, Excel modeling

Provide a score from 0-100, keyword match rate, issues, and job-relevant suggested keywords. Respond with JSON in this format: 
{'score': number, 'keywordMatchRate': number, 'issues': [{'type': string, 'message': string, 'missingKeywords': [string], 'suggestions': [string]}], 'suggestedKeywords': [string]}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "number" },
            keywordMatchRate: { type: "number" },
            issues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  message: { type: "string" },
                  missingKeywords: {
                    type: "array",
                    items: { type: "string" }
                  },
                  suggestions: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["type", "message", "missingKeywords", "suggestions"]
              }
            },
            suggestedKeywords: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["score", "keywordMatchRate", "issues", "suggestedKeywords"]
        }
      },
      contents: `Analyze this resume text for ATS compatibility:\n\n${text}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return {
        score: Math.max(0, Math.min(100, result.score || 0)),
        keywordMatchRate: Math.max(0, Math.min(100, result.keywordMatchRate || 0)),
        issues: result.issues || [],
        suggestedKeywords: result.suggestedKeywords || [],
      };
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    const { userMessage } = logAIError("gemini", "ats", error as Error);
    return { 
      score: 0, 
      keywordMatchRate: 0,
      issues: [{ type: "error", message: userMessage, missingKeywords: [], suggestions: ["Please try again"] }],
      suggestedKeywords: []
    };
  }
}

export async function analyzeCareerImpact(text: string): Promise<CareerImpactAnalysis> {
  try {
    const systemPrompt = `You are a career development expert. Analyze the resume for career impact and achievement effectiveness in the context of the candidate's specific industry and role.

First identify the candidate's job field/industry from the resume, then evaluate:
1. Quantified accomplishments relevant to their field
2. Leadership examples appropriate to their role level  
3. Career progression within their industry
4. Value-added contributions specific to their profession
5. Industry-specific metrics and KPIs

Provide field-specific suggestions for improvement. For example:
- Product Managers: user engagement metrics, feature adoption rates, revenue impact
- Sales: quota achievement, pipeline growth, client retention rates
- Marketing: conversion rates, lead generation, campaign ROI
- Engineering: performance improvements, system scalability, code quality metrics

Provide a score from 0-100 and detailed issues with job-relevant suggestions. Respond with JSON in this format: 
{'score': number, 'issues': [{'type': string, 'message': string, 'suggestions': [string]}]}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "number" },
            issues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  message: { type: "string" },
                  suggestions: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["type", "message", "suggestions"]
              }
            }
          },
          required: ["score", "issues"]
        }
      },
      contents: `Analyze this resume text for career impact and achievements:\n\n${text}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return {
        score: Math.max(0, Math.min(100, result.score || 0)),
        issues: result.issues || [],
      };
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    const { userMessage } = logAIError("gemini", "career", error as Error);
    return { 
      score: 0, 
      issues: [{ 
        type: "error", 
        message: userMessage, 
        suggestions: ["Please try again"] 
      }] 
    };
  }
}

export async function generateImprovedResume(
  originalText: string,
  grammarAnalysis: GrammarAnalysis,
  formattingAnalysis: FormattingAnalysis,
  atsAnalysis: ATSAnalysis,
  careerImpactAnalysis: CareerImpactAnalysis
): Promise<string> {
  const prompt = `You are a professional resume writer. Given the original resume text and analysis results, rewrite the resume to fix all identified issues while maintaining the person's authentic experience and achievements.

ORIGINAL RESUME:
${originalText}

ANALYSIS RESULTS:
- Grammar Issues: ${grammarAnalysis.issues.length} found
- Formatting Issues: ${formattingAnalysis.issues.length} found  
- ATS Issues: Low keyword optimization (${atsAnalysis.score}/100)
- Career Impact Issues: ${careerImpactAnalysis.issues.length} found

KEY IMPROVEMENTS TO MAKE:
1. Fix all grammar and spelling errors
2. Improve formatting consistency and structure
3. Add relevant industry keywords naturally
4. Quantify achievements with specific metrics
5. Use stronger action verbs
6. Improve overall readability and flow

REQUIREMENTS:
- Keep all original factual information (dates, companies, roles, education)
- Maintain professional tone
- Add suggested keywords: ${atsAnalysis.suggestedKeywords.join(', ')}
- Quantify achievements where possible
- Use consistent formatting
- Make it ATS-friendly

Return ONLY the improved resume text, no explanations or comments.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
    });

    return response.text || originalText;
  } catch (error) {
    const { userMessage } = logAIError("gemini", "improve", error as Error);
    throw new Error(userMessage);
  }
}

export async function generateRecommendations(
  grammarAnalysis: GrammarAnalysis,
  formattingAnalysis: FormattingAnalysis,
  atsAnalysis: ATSAnalysis,
  careerImpactAnalysis: CareerImpactAnalysis
): Promise<OverallRecommendations> {
  try {
    const analysisData = {
      grammar: grammarAnalysis,
      formatting: formattingAnalysis,
      ats: atsAnalysis,
      careerImpact: careerImpactAnalysis
    };

    const systemPrompt = `You are a professional resume consultant. Based on the analysis results provided, generate prioritized recommendations for improving the resume. Focus on actionable suggestions with clear impact explanations. Respond with JSON in this format: 
{'recommendations': [{'category': string, 'priority': 'high'|'medium'|'low', 'suggestion': string, 'impact': string}]}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string" },
                  priority: { 
                    type: "string",
                    enum: ["high", "medium", "low"]
                  },
                  suggestion: { type: "string" },
                  impact: { type: "string" }
                },
                required: ["category", "priority", "suggestion", "impact"]
              }
            }
          },
          required: ["recommendations"]
        }
      },
      contents: `Generate improvement recommendations based on this analysis data:\n\n${JSON.stringify(analysisData, null, 2)}`,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return {
        recommendations: result.recommendations || [],
      };
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    console.error("Recommendations generation failed:", error);
    return { recommendations: [] };
  }
}