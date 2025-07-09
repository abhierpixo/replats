
import type { ResumeTemplate, AnalysisResult } from "@shared/schema";
import { getTemplateById } from "../../client/src/components/ResumeTemplates";

interface ParsedResumeData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    website?: string;
    linkedin?: string;
    github?: string;
  };
  summary: string;
  experience: Array<{
    title: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string[];
  }>;
  education: Array<{
    degree: string;
    institution: string;
    location: string;
    graduationDate: string;
    gpa?: string;
  }>;
  skills: Array<{
    category: string;
    items: string[];
  }>;
  projects?: Array<{
    name: string;
    description: string;
    technologies: string[];
    url?: string;
  }>;
  certifications?: Array<{
    name: string;
    issuer: string;
    date: string;
  }>;
}

export function parseResumeContent(content: string): ParsedResumeData {
  // This is a simplified parser - in production you'd want more sophisticated parsing
  const lines = content.split('\n').filter(line => line.trim());
  
  const result: ParsedResumeData = {
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: []
  };

  // Extract personal info (first few lines typically contain contact info)
  const firstLines = lines.slice(0, 10);
  
  // Extract name (usually the first non-empty line)
  result.personalInfo.name = firstLines[0] || 'Your Name';
  
  // Extract email
  const emailMatch = content.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  if (emailMatch) result.personalInfo.email = emailMatch[0];
  
  // Extract phone
  const phoneMatch = content.match(/\b\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})\b/);
  if (phoneMatch) result.personalInfo.phone = phoneMatch[0];
  
  // Extract LinkedIn
  const linkedinMatch = content.match(/linkedin\.com\/in\/[\w-]+/);
  if (linkedinMatch) result.personalInfo.linkedin = `https://${linkedinMatch[0]}`;
  
  // Extract GitHub
  const githubMatch = content.match(/github\.com\/[\w-]+/);
  if (githubMatch) result.personalInfo.github = `https://${githubMatch[0]}`;

  // Extract sections using common headers
  const sections = {
    summary: extractSection(content, ['summary', 'profile', 'objective', 'about']),
    experience: extractSection(content, ['experience', 'work history', 'employment', 'professional experience']),
    education: extractSection(content, ['education', 'academic background']),
    skills: extractSection(content, ['skills', 'technical skills', 'competencies'])
  };

  result.summary = sections.summary || '';
  
  // Parse experience (simplified)
  if (sections.experience) {
    result.experience = parseExperienceSection(sections.experience);
  }
  
  // Parse education (simplified)
  if (sections.education) {
    result.education = parseEducationSection(sections.education);
  }
  
  // Parse skills (simplified)
  if (sections.skills) {
    result.skills = parseSkillsSection(sections.skills);
  }

  return result;
}

function extractSection(content: string, headers: string[]): string {
  const lines = content.split('\n');
  let startIndex = -1;
  let endIndex = lines.length;
  
  // Find start of section
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (headers.some(header => line.includes(header) && line.length < 50)) {
      startIndex = i + 1;
      break;
    }
  }
  
  if (startIndex === -1) return '';
  
  // Find end of section (next major header or end of document)
  const majorHeaders = ['experience', 'education', 'skills', 'projects', 'certifications', 'awards'];
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (majorHeaders.some(header => line.includes(header) && line.length < 50)) {
      endIndex = i;
      break;
    }
  }
  
  return lines.slice(startIndex, endIndex).join('\n').trim();
}

function parseExperienceSection(section: string): ParsedResumeData['experience'] {
  // Simplified experience parsing
  const entries = section.split(/\n\s*\n/).filter(entry => entry.trim());
  
  return entries.map(entry => {
    const lines = entry.split('\n').map(line => line.trim()).filter(line => line);
    
    return {
      title: lines[0] || 'Position Title',
      company: lines[1] || 'Company Name',
      location: '',
      startDate: '2020',
      endDate: '2023',
      current: false,
      description: lines.slice(2).filter(line => line.startsWith('•') || line.startsWith('-') || line.length > 20)
    };
  });
}

function parseEducationSection(section: string): ParsedResumeData['education'] {
  const entries = section.split(/\n\s*\n/).filter(entry => entry.trim());
  
  return entries.map(entry => {
    const lines = entry.split('\n').map(line => line.trim()).filter(line => line);
    
    return {
      degree: lines[0] || 'Degree',
      institution: lines[1] || 'Institution',
      location: '',
      graduationDate: '2020'
    };
  });
}

function parseSkillsSection(section: string): ParsedResumeData['skills'] {
  const lines = section.split('\n').map(line => line.trim()).filter(line => line);
  
  // Try to detect if skills are categorized
  const categorized = lines.some(line => line.includes(':'));
  
  if (categorized) {
    return lines
      .filter(line => line.includes(':'))
      .map(line => {
        const [category, items] = line.split(':');
        return {
          category: category.trim(),
          items: items.split(',').map(item => item.trim()).filter(item => item)
        };
      });
  } else {
    // Treat as a single category
    const allSkills = lines.join(' ').split(/[,•\-]/).map(skill => skill.trim()).filter(skill => skill);
    return [{
      category: 'Technical Skills',
      items: allSkills
    }];
  }
}

export function applyTemplateToResume(
  resumeData: ParsedResumeData,
  template: ResumeTemplate,
  analysisResult?: AnalysisResult
): string {
  const { layout, colorScheme, sections } = template;
  
  let output = '';
  
  // Header section
  output += generateHeader(resumeData.personalInfo, template);
  output += '\n\n';
  
  // Summary section
  if (resumeData.summary && sections.summary.position === 'top') {
    output += generateSummary(resumeData.summary, template, analysisResult);
    output += '\n\n';
  }
  
  // Experience section
  if (resumeData.experience.length > 0) {
    output += generateExperience(resumeData.experience, template);
    output += '\n\n';
  }
  
  // Education section
  if (resumeData.education.length > 0 && sections.education.position === 'after-experience') {
    output += generateEducation(resumeData.education, template);
    output += '\n\n';
  }
  
  // Skills section
  if (resumeData.skills.length > 0) {
    output += generateSkills(resumeData.skills, template, analysisResult);
    output += '\n\n';
  }
  
  // Add template metadata as comment
  output += generateTemplateMetadata(template);
  
  return output;
}

function generateHeader(personalInfo: ParsedResumeData['personalInfo'], template: ResumeTemplate): string {
  const { headerStyle } = template.layout;
  
  let header = '';
  
  switch (headerStyle) {
    case 'centered':
      header += `${personalInfo.name.toUpperCase()}\n`;
      header += `${personalInfo.email}`;
      if (personalInfo.phone) header += ` | ${personalInfo.phone}`;
      if (personalInfo.location) header += ` | ${personalInfo.location}`;
      if (personalInfo.linkedin) header += `\nLinkedIn: ${personalInfo.linkedin}`;
      if (personalInfo.github) header += ` | GitHub: ${personalInfo.github}`;
      break;
      
    case 'left-aligned':
      header += `${personalInfo.name}\n`;
      header += `Email: ${personalInfo.email}\n`;
      if (personalInfo.phone) header += `Phone: ${personalInfo.phone}\n`;
      if (personalInfo.location) header += `Location: ${personalInfo.location}\n`;
      if (personalInfo.linkedin) header += `LinkedIn: ${personalInfo.linkedin}\n`;
      if (personalInfo.github) header += `GitHub: ${personalInfo.github}\n`;
      break;
      
    case 'banner':
      header += `${'='.repeat(60)}\n`;
      header += `${personalInfo.name.toUpperCase().padStart(30 + personalInfo.name.length / 2)}\n`;
      header += `${personalInfo.email}`;
      if (personalInfo.phone) header += ` | ${personalInfo.phone}`;
      header += `\n${'='.repeat(60)}`;
      break;
      
    default:
      header += `${personalInfo.name}\n`;
      header += `${personalInfo.email} | ${personalInfo.phone}`;
  }
  
  return header;
}

function generateSummary(summary: string, template: ResumeTemplate, analysisResult?: AnalysisResult): string {
  let output = 'PROFESSIONAL SUMMARY\n';
  output += '-'.repeat(20) + '\n\n';
  
  // Apply template-specific formatting
  switch (template.sections.summary.style) {
    case 'highlight-box':
      output += `*** ${summary} ***\n`;
      break;
    case 'bullets':
      const sentences = summary.split('.').filter(s => s.trim());
      output += sentences.map(sentence => `• ${sentence.trim()}.`).join('\n');
      break;
    default:
      output += summary;
  }
  
  return output;
}

function generateExperience(experience: ParsedResumeData['experience'], template: ResumeTemplate): string {
  let output = 'PROFESSIONAL EXPERIENCE\n';
  output += '-'.repeat(25) + '\n\n';
  
  experience.forEach((job, index) => {
    output += `${job.title}\n`;
    output += `${job.company}`;
    if (job.location) output += ` | ${job.location}`;
    output += `\n${job.startDate} - ${job.current ? 'Present' : job.endDate}\n\n`;
    
    if (job.description.length > 0) {
      job.description.forEach(desc => {
        const bullet = template.sections.experience.bulletStyle === 'custom' ? '▪' : '•';
        output += `${bullet} ${desc}\n`;
      });
    }
    
    if (index < experience.length - 1) output += '\n';
  });
  
  return output;
}

function generateEducation(education: ParsedResumeData['education'], template: ResumeTemplate): string {
  let output = 'EDUCATION\n';
  output += '-'.repeat(10) + '\n\n';
  
  education.forEach((edu, index) => {
    output += `${edu.degree}\n`;
    output += `${edu.institution}`;
    if (edu.location) output += ` | ${edu.location}`;
    output += `\n${edu.graduationDate}\n`;
    if (edu.gpa && template.sections.education.includeGPA) {
      output += `GPA: ${edu.gpa}\n`;
    }
    
    if (index < education.length - 1) output += '\n';
  });
  
  return output;
}

function generateSkills(skills: ParsedResumeData['skills'], template: ResumeTemplate, analysisResult?: AnalysisResult): string {
  let output = 'SKILLS\n';
  output += '-'.repeat(6) + '\n\n';
  
  switch (template.sections.skills.format) {
    case 'tags':
      const allSkills = skills.flatMap(category => category.items);
      output += allSkills.join(' | ');
      break;
      
    case 'list':
      skills.forEach(category => {
        if (template.sections.skills.groupByCategory && skills.length > 1) {
          output += `${category.category}:\n`;
          output += category.items.map(skill => `• ${skill}`).join('\n');
          output += '\n\n';
        } else {
          output += category.items.map(skill => `• ${skill}`).join('\n');
        }
      });
      break;
      
    case 'grid':
      skills.forEach(category => {
        if (template.sections.skills.groupByCategory) {
          output += `${category.category}:\n`;
        }
        // Simple grid-like formatting for text
        const skillsPerRow = 3;
        for (let i = 0; i < category.items.length; i += skillsPerRow) {
          const row = category.items.slice(i, i + skillsPerRow);
          output += row.map(skill => skill.padEnd(20)).join('');
          output += '\n';
        }
        output += '\n';
      });
      break;
      
    default:
      skills.forEach(category => {
        output += `${category.category}: ${category.items.join(', ')}\n`;
      });
  }
  
  // Add suggested keywords if available
  if (analysisResult?.suggestedKeywords && analysisResult.suggestedKeywords.length > 0) {
    output += '\n--- SUGGESTED KEYWORDS TO ADD ---\n';
    output += analysisResult.suggestedKeywords.join(', ');
  }
  
  return output;
}

function generateTemplateMetadata(template: ResumeTemplate): string {
  return `\n\n<!-- Template: ${template.name} (${template.category}) | ATS Optimized: ${template.atsOptimized} -->`;
}

export async function renderResumeWithTemplate(
  resumeId: number,
  templateId: string,
  resumeContent: string,
  analysisResult?: AnalysisResult
): Promise<string> {
  const template = getTemplateById(templateId);
  if (!template) {
    throw new Error(`Template not found: ${templateId}`);
  }
  
  const parsedData = parseResumeContent(resumeContent);
  const renderedResume = applyTemplateToResume(parsedData, template, analysisResult);
  
  return renderedResume;
}
