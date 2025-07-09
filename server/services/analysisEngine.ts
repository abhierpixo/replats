import { 
  analyzeGrammar, 
  analyzeFormatting, 
  analyzeATS, 
  analyzeCareerImpact, 
  generateRecommendations,
  generateImprovedResume 
} from './gemini';
import { storage } from '../storage';
import type { InsertAnalysisResult } from '@shared/schema';

export interface AnalysisProgress {
  step: string;
  progress: number;
  message: string;
}

export async function performCompleteAnalysis(
  resumeId: number, 
  text: string,
  onProgress?: (progress: AnalysisProgress) => void
): Promise<InsertAnalysisResult> {
  
  try {
    console.log(`Starting analysis for resume ${resumeId} with text length: ${text.length}`);
    
    // Step 1: Grammar Analysis
    onProgress?.({ step: 'grammar', progress: 20, message: 'Analyzing grammar and spelling...' });
    console.log(`Step 1: Grammar analysis for resume ${resumeId}`);
    const grammarAnalysis = await analyzeGrammar(text);
    console.log(`Grammar analysis complete for resume ${resumeId}:`, grammarAnalysis.score);
    
    // Step 2: Formatting Analysis
    onProgress?.({ step: 'formatting', progress: 40, message: 'Checking formatting consistency...' });
    console.log(`Step 2: Formatting analysis for resume ${resumeId}`);
    const formattingAnalysis = await analyzeFormatting(text);
    console.log(`Formatting analysis complete for resume ${resumeId}:`, formattingAnalysis.score);
    
    // Step 3: ATS Analysis
    onProgress?.({ step: 'ats', progress: 60, message: 'Evaluating ATS compatibility...' });
    console.log(`Step 3: ATS analysis for resume ${resumeId}`);
    const atsAnalysis = await analyzeATS(text);
    console.log(`ATS analysis complete for resume ${resumeId}:`, atsAnalysis.score);
    
    // Step 4: Career Impact Analysis
    onProgress?.({ step: 'career', progress: 80, message: 'Analyzing career impact...' });
    console.log(`Step 4: Career impact analysis for resume ${resumeId}`);
    const careerImpactAnalysis = await analyzeCareerImpact(text);
    console.log(`Career impact analysis complete for resume ${resumeId}:`, careerImpactAnalysis.score);
    
    // Step 5: Generate Recommendations
    onProgress?.({ step: 'recommendations', progress: 90, message: 'Generating recommendations...' });
    console.log(`Step 5: Generating recommendations for resume ${resumeId}`);
    const recommendations = await generateRecommendations(
      grammarAnalysis,
      formattingAnalysis,
      atsAnalysis,
      careerImpactAnalysis
    );
    console.log(`Recommendations generated for resume ${resumeId}:`, recommendations.recommendations.length);
    
    // Calculate overall score
    const overallScore = Math.round(
      (grammarAnalysis.score + 
       formattingAnalysis.score + 
       atsAnalysis.score + 
       careerImpactAnalysis.score) / 4
    );
    
    // Prepare analysis result
    const analysisResult: InsertAnalysisResult = {
      resumeId,
      overallScore,
      grammarScore: Math.round(grammarAnalysis.score),
      formattingScore: Math.round(formattingAnalysis.score),
      atsScore: Math.round(atsAnalysis.score),
      careerImpactScore: Math.round(careerImpactAnalysis.score),
      grammarIssues: grammarAnalysis.issues,
      formattingIssues: formattingAnalysis.issues,
      atsIssues: atsAnalysis.issues,
      careerImpactIssues: careerImpactAnalysis.issues,
      recommendations: recommendations.recommendations,
      keywordMatchRate: Math.round(atsAnalysis.keywordMatchRate),
      suggestedKeywords: atsAnalysis.suggestedKeywords,
    };
    
    onProgress?.({ step: 'complete', progress: 100, message: 'Analysis complete!' });
    
    return analysisResult;
    
  } catch (error) {
    console.error('Analysis failed:', error);
    throw new Error(`Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function generateAnalysisSummary(analysis: InsertAnalysisResult): {
  strengths: string[];
  weaknesses: string[];
  priorities: string[];
} {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const priorities: string[] = [];
  
  // Identify strengths (scores >= 80)
  if (analysis.grammarScore >= 80) {
    strengths.push("Excellent grammar and spelling");
  }
  if (analysis.formattingScore >= 80) {
    strengths.push("Professional formatting and structure");
  }
  if (analysis.atsScore >= 80) {
    strengths.push("Strong ATS compatibility");
  }
  if (analysis.careerImpactScore >= 80) {
    strengths.push("Impactful career achievements");
  }
  
  // Identify weaknesses (scores < 60)
  if (analysis.grammarScore < 60) {
    weaknesses.push("Grammar and spelling need improvement");
  }
  if (analysis.formattingScore < 60) {
    weaknesses.push("Formatting inconsistencies detected");
  }
  if (analysis.atsScore < 60) {
    weaknesses.push("Poor ATS compatibility");
  }
  if (analysis.careerImpactScore < 60) {
    weaknesses.push("Career achievements lack impact");
  }
  
  // Prioritize improvements based on high-priority recommendations
  const highPriorityRecs = analysis.recommendations.filter(rec => rec.priority === 'high');
  priorities.push(...highPriorityRecs.map(rec => rec.suggestion));
  
  return { strengths, weaknesses, priorities };
}

export async function generateImprovedResumeForId(resumeId: number): Promise<string> {
  try {
    console.log(`Generating improved resume for ${resumeId}`);
    
    // Get the original resume and analysis
    const resume = await storage.getResume(resumeId);
    if (!resume) {
      throw new Error("Resume not found");
    }
    
    const analysis = await storage.getAnalysisResult(resumeId);
    if (!analysis) {
      throw new Error("Analysis not found - please analyze the resume first");
    }
    
    // Generate improved version using AI
    const improvedText = await generateImprovedResume(
      resume.content,
      {
        score: analysis.grammarScore,
        issues: analysis.grammarIssues || []
      },
      {
        score: analysis.formattingScore,
        issues: analysis.formattingIssues || []
      },
      {
        score: analysis.atsScore,
        keywordMatchRate: analysis.keywordMatchRate || 0,
        issues: analysis.atsIssues || [],
        suggestedKeywords: analysis.suggestedKeywords || []
      },
      {
        score: analysis.careerImpactScore,
        issues: analysis.careerImpactIssues || []
      }
    );
    
    console.log(`Improved resume generated for ${resumeId}, length: ${improvedText.length}`);
    return improvedText;
    
  } catch (error) {
    console.error(`Failed to generate improved resume for ${resumeId}:`, error);
    throw error;
  }
}
