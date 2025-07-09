import { storage } from '../storage';
import type { AnalysisResult, Resume } from '@shared/schema';

/**
 * Creates an improved resume using stored analysis results instead of AI service
 */
export async function createImprovedResumeFromAnalysis(resumeId: number): Promise<string> {
  // Get the original resume
  const resume = await storage.getResume(resumeId);
  if (!resume) {
    throw new Error('Resume not found');
  }

  // Get the analysis results
  const analysisResult = await storage.getAnalysisResult(resumeId);
  if (!analysisResult) {
    throw new Error('Analysis results not found');
  }

  // Start with the original resume content (use originalText field from schema)
  let improvedContent = resume.originalText || resume.content || '';
  
  console.log(`Resume ${resumeId} content length: ${improvedContent.length}`);
  console.log(`Resume ${resumeId} filename: ${resume.filename}`);
  console.log(`Resume ${resumeId} content preview: ${improvedContent.substring(0, 100)}...`);
  
  // If content is empty, there might be an issue with storage
  if (!improvedContent) {
    console.error(`Warning: Resume ${resumeId} has no content stored`);
    improvedContent = 'Original resume content not available. Please re-upload your resume.';
  }

  // Apply improvements based on stored analysis
  improvedContent = applyGrammarImprovements(improvedContent, analysisResult);
  improvedContent = applyFormattingImprovements(improvedContent, analysisResult);
  improvedContent = applyATSImprovements(improvedContent, analysisResult);
  improvedContent = applyCareerImpactImprovements(improvedContent, analysisResult);

  // Add improvement header
  const improvementHeader = `IMPROVED RESUME (Score: ${analysisResult.overallScore}/100)
Generated using Resume Review Pro Analysis
Original Score: ${analysisResult.overallScore}/100 | Grammar: ${analysisResult.grammarScore}/100 | Formatting: ${analysisResult.formattingScore}/100 | ATS: ${analysisResult.atsScore}/100 | Career Impact: ${analysisResult.careerImpactScore}/100

=====================================

`;

  return improvementHeader + improvedContent;
}

/**
 * Apply grammar improvements based on analysis
 */
function applyGrammarImprovements(content: string, analysis: AnalysisResult): string {
  let improved = content;

  // Parse grammar issues if they exist
  try {
    const grammarData = typeof analysis.grammarAnalysis === 'string' 
      ? JSON.parse(analysis.grammarAnalysis) 
      : analysis.grammarAnalysis;

    if (grammarData?.issues) {
      // Fix common grammar issues
      improved = improved
        .replace(/\bi\b/g, 'I') // Capitalize I
        .replace(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, 
          (match) => match.charAt(0).toUpperCase() + match.slice(1).toLowerCase()) // Capitalize months
        .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
          (match) => match.charAt(0).toUpperCase() + match.slice(1).toLowerCase()) // Capitalize days
        .replace(/\s+/g, ' ') // Fix multiple spaces
        .replace(/\n\s*\n\s*\n/g, '\n\n'); // Fix multiple line breaks
    }
  } catch (error) {
    console.error('Error parsing grammar analysis:', error);
  }

  return improved;
}

/**
 * Apply formatting improvements based on analysis
 */
function applyFormattingImprovements(content: string, analysis: AnalysisResult): string {
  let improved = content;

  // Parse formatting issues if they exist
  try {
    const formattingData = typeof analysis.formattingAnalysis === 'string' 
      ? JSON.parse(analysis.formattingAnalysis) 
      : analysis.formattingAnalysis;

    if (formattingData?.issues) {
      // Improve section headers
      improved = improved
        .replace(/^([A-Z\s]+)$/gm, (match) => match.toUpperCase()) // Ensure section headers are uppercase
        .replace(/^(.+?)\s*$/gm, (match) => match.trim()) // Remove trailing spaces
        .replace(/\n{3,}/g, '\n\n') // Limit line breaks to maximum 2
        .replace(/^\s*•\s*/gm, '• ') // Standardize bullet points
        .replace(/^\s*-\s*/gm, '• '); // Convert dashes to bullet points
    }
  } catch (error) {
    console.error('Error parsing formatting analysis:', error);
  }

  return improved;
}

/**
 * Apply ATS improvements based on analysis
 */
function applyATSImprovements(content: string, analysis: AnalysisResult): string {
  let improved = content;

  // Parse ATS issues if they exist
  try {
    const atsData = typeof analysis.atsAnalysis === 'string' 
      ? JSON.parse(analysis.atsAnalysis) 
      : analysis.atsAnalysis;

    if (atsData?.suggestedKeywords) {
      // Add a skills section if it doesn't exist
      if (!improved.match(/SKILLS|TECHNICAL SKILLS|COMPETENCIES/i)) {
        const skillsSection = `\n\nKEY SKILLS & COMPETENCIES\n${atsData.suggestedKeywords.slice(0, 10).join(' • ')}\n`;
        improved = improved + skillsSection;
      }

      // Enhance existing sections with keywords
      const keywords = atsData.suggestedKeywords.slice(0, 5);
      keywords.forEach(keyword => {
        // Add keywords naturally in context
        if (!improved.toLowerCase().includes(keyword.toLowerCase())) {
          improved = improved.replace(
            /(EXPERIENCE|WORK EXPERIENCE)/i,
            `$1\nProficient in ${keyword} and related technologies\n`
          );
        }
      });
    }
  } catch (error) {
    console.error('Error parsing ATS analysis:', error);
  }

  return improved;
}

/**
 * Apply career impact improvements based on analysis
 */
function applyCareerImpactImprovements(content: string, analysis: AnalysisResult): string {
  let improved = content;

  // Parse career impact issues if they exist
  try {
    const careerData = typeof analysis.careerImpactAnalysis === 'string' 
      ? JSON.parse(analysis.careerImpactAnalysis) 
      : analysis.careerImpactAnalysis;

    if (careerData?.issues) {
      // Enhance achievements with quantifiable results
      improved = improved
        .replace(/(\d+)%/g, '$1%') // Ensure percentages are clear
        .replace(/\b(increased|improved|enhanced|boosted|raised|reduced|decreased)\b/gi, 
          (match) => `Successfully ${match.toLowerCase()}`) // Strengthen impact verbs
        .replace(/\b(responsible for|duties include|tasks were)\b/gi, 
          'Achieved results through') // Replace weak phrases
        .replace(/\b(helped|assisted)\b/gi, 'Collaborated to'); // Strengthen collaborative language
    }
  } catch (error) {
    console.error('Error parsing career impact analysis:', error);
  }

  return improved;
}

/**
 * Add recommendations as appendix
 */
export function addRecommendationsAppendix(content: string, analysis: AnalysisResult): string {
  let appendix = '\n\n=====================================\nRECOMMENDATIONS FOR FURTHER IMPROVEMENT\n=====================================\n\n';

  // Parse recommendations if they exist
  try {
    const recommendationsData = typeof analysis.recommendations === 'string' 
      ? JSON.parse(analysis.recommendations) 
      : analysis.recommendations;

    if (recommendationsData?.recommendations) {
      recommendationsData.recommendations.forEach((rec: any, index: number) => {
        appendix += `${index + 1}. ${rec.category} (${rec.priority} priority)\n`;
        appendix += `   ${rec.suggestion}\n`;
        appendix += `   Impact: ${rec.impact}\n\n`;
      });
    } else {
      appendix += 'No specific recommendations available at this time.\n';
    }
  } catch (error) {
    console.error('Error parsing recommendations:', error);
    appendix += 'Recommendations data could not be processed.\n';
  }

  return content + appendix;
}