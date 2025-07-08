import { GoogleGenAI } from "@google/genai";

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
    console.error("Grammar analysis failed:", error);
    return { score: 0, issues: [{ type: "error", message: "Analysis failed", suggestion: "Please try again" }] };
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
    console.error("Formatting analysis failed:", error);
    return { score: 0, issues: [{ type: "error", message: "Analysis failed", suggestion: "Please try again" }] };
  }
}

export async function analyzeATS(text: string, targetKeywords?: string[]): Promise<ATSAnalysis> {
  const keywords = targetKeywords || [
    "JavaScript", "React", "Node.js", "Python", "AWS", "Docker", "Git", "Agile", "Scrum", "DevOps", "CI/CD", 
    "TypeScript", "SQL", "NoSQL", "REST API", "GraphQL", "Microservices", "Cloud", "Kubernetes", "Jenkins"
  ];

  try {
    const systemPrompt = `You are an ATS (Applicant Tracking System) compatibility expert. Analyze the resume text for keyword optimization, ATS-friendly formatting, and industry-relevant terms. Check against these keywords: ${keywords.join(", ")}. Calculate keyword match rate as percentage. Provide a score from 0-100, keyword match rate, issues, and suggested keywords. Respond with JSON in this format: 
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
    console.error("ATS analysis failed:", error);
    return { 
      score: 0, 
      keywordMatchRate: 0,
      issues: [{ type: "error", message: "Analysis failed", missingKeywords: [], suggestions: ["Please try again"] }],
      suggestedKeywords: []
    };
  }
}

export async function analyzeCareerImpact(text: string): Promise<CareerImpactAnalysis> {
  try {
    const systemPrompt = `You are a career coach and resume expert. Analyze the resume text for career impact, achievement descriptions, quantifiable results, and professional growth demonstration. Look for strong action verbs, specific accomplishments, and measurable outcomes. Provide a score from 0-100 and detailed feedback. Respond with JSON in this format: 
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
    console.error("Career impact analysis failed:", error);
    return { score: 0, issues: [{ type: "error", message: "Analysis failed", suggestions: ["Please try again"] }] };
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
    console.error("Error generating improved resume:", error);
    throw new Error(`Failed to generate improved resume: ${error}`);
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