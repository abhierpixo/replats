import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional grammar and spelling checker. Analyze the text for grammatical errors, spelling mistakes, and language issues. Provide a score from 0-100 and detailed issues with suggestions. Respond with JSON in this format: { 'score': number, 'issues': [{ 'type': string, 'message': string, 'line': number, 'suggestion': string }] }",
        },
        {
          role: "user",
          content: `Analyze this resume text for grammar and spelling issues:\n\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      score: Math.max(0, Math.min(100, result.score || 0)),
      issues: result.issues || [],
    };
  } catch (error) {
    console.error("Grammar analysis failed:", error);
    return { score: 0, issues: [{ type: "error", message: "Analysis failed", suggestion: "Please try again" }] };
  }
}

export async function analyzeFormatting(text: string): Promise<FormattingAnalysis> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a resume formatting expert. Analyze the text for formatting consistency, structure, and professional presentation. Look for font inconsistencies, spacing issues, section organization, and overall layout. Provide a score from 0-100 and detailed issues with suggestions. Respond with JSON in this format: { 'score': number, 'issues': [{ 'type': string, 'message': string, 'suggestion': string }] }",
        },
        {
          role: "user",
          content: `Analyze this resume text for formatting and structure issues:\n\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      score: Math.max(0, Math.min(100, result.score || 0)),
      issues: result.issues || [],
    };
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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an ATS (Applicant Tracking System) compatibility expert. Analyze the resume text for keyword optimization, ATS-friendly formatting, and industry-relevant terms. Check against these keywords: ${keywords.join(", ")}. Calculate keyword match rate as percentage. Provide a score from 0-100, keyword match rate, issues, and suggested keywords. Respond with JSON in this format: { 'score': number, 'keywordMatchRate': number, 'issues': [{ 'type': string, 'message': string, 'missingKeywords': [string], 'suggestions': [string] }], 'suggestedKeywords': [string] }`,
        },
        {
          role: "user",
          content: `Analyze this resume text for ATS compatibility:\n\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      score: Math.max(0, Math.min(100, result.score || 0)),
      keywordMatchRate: Math.max(0, Math.min(100, result.keywordMatchRate || 0)),
      issues: result.issues || [],
      suggestedKeywords: result.suggestedKeywords || [],
    };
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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a career coach and resume expert. Analyze the resume text for career impact, achievement descriptions, quantifiable results, and professional growth demonstration. Look for strong action verbs, specific accomplishments, and measurable outcomes. Provide a score from 0-100 and detailed feedback. Respond with JSON in this format: { 'score': number, 'issues': [{ 'type': string, 'message': string, 'suggestions': [string] }] }",
        },
        {
          role: "user",
          content: `Analyze this resume text for career impact and achievements:\n\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      score: Math.max(0, Math.min(100, result.score || 0)),
      issues: result.issues || [],
    };
  } catch (error) {
    console.error("Career impact analysis failed:", error);
    return { score: 0, issues: [{ type: "error", message: "Analysis failed", suggestions: ["Please try again"] }] };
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

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional resume consultant. Based on the analysis results provided, generate prioritized recommendations for improving the resume. Focus on actionable suggestions with clear impact explanations. Respond with JSON in this format: { 'recommendations': [{ 'category': string, 'priority': 'high'|'medium'|'low', 'suggestion': string, 'impact': string }] }",
        },
        {
          role: "user",
          content: `Generate improvement recommendations based on this analysis data:\n\n${JSON.stringify(analysisData, null, 2)}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      recommendations: result.recommendations || [],
    };
  } catch (error) {
    console.error("Recommendations generation failed:", error);
    return { recommendations: [] };
  }
}
