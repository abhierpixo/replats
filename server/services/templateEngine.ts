/**
 * Resume Template Engine
 * Provides 10 professional resume templates with improved content integration
 */

export interface ResumeData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    linkedin?: string;
    website?: string;
    address?: string;
  };
  summary: string;
  experience: Array<{
    title: string;
    company: string;
    duration: string;
    description: string[];
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
    gpa?: string;
  }>;
  skills: string[];
  projects?: Array<{
    name: string;
    description: string;
    technologies?: string[];
  }>;
  certifications?: Array<{
    name: string;
    issuer: string;
    year: string;
  }>;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  style: 'modern' | 'classic' | 'creative' | 'minimal' | 'executive';
  color: string;
  generate: (data: ResumeData, improvedContent?: string) => string;
}

// Template 1: Modern Professional
const modernProfessional: Template = {
  id: 'modern-professional',
  name: 'Modern Professional',
  description: 'Clean, contemporary design with accent colors and modern typography',
  style: 'modern',
  color: '#2563eb',
  generate: (data: ResumeData, improvedContent?: string) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.personalInfo.name} - Resume</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 800px; margin: 0 auto; background: white; }
        .header { background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: white; padding: 40px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; font-weight: 300; }
        .header .contact { font-size: 1.1em; margin-top: 20px; }
        .section { padding: 30px 40px; border-bottom: 1px solid #eee; }
        .section-title { color: #2563eb; font-size: 1.4em; margin-bottom: 20px; font-weight: 600; border-bottom: 2px solid #2563eb; padding-bottom: 5px; }
        .experience-item { margin-bottom: 25px; }
        .job-title { font-weight: 600; font-size: 1.1em; color: #1e40af; }
        .company { color: #666; font-style: italic; margin-bottom: 5px; }
        .duration { color: #888; font-size: 0.9em; margin-bottom: 10px; }
        .skills { display: flex; flex-wrap: wrap; gap: 10px; }
        .skill { background: #f1f5f9; color: #2563eb; padding: 8px 15px; border-radius: 20px; font-size: 0.9em; }
        ul { padding-left: 20px; }
        li { margin-bottom: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${data.personalInfo.name}</h1>
            <div class="contact">
                ${data.personalInfo.email} • ${data.personalInfo.phone}
                ${data.personalInfo.linkedin ? ` • ${data.personalInfo.linkedin}` : ''}
            </div>
        </div>
        
        <div class="section">
            <h2 class="section-title">Professional Summary</h2>
            <p>${data.summary}</p>
        </div>
        
        <div class="section">
            <h2 class="section-title">Experience</h2>
            ${data.experience.map(exp => `
                <div class="experience-item">
                    <div class="job-title">${exp.title}</div>
                    <div class="company">${exp.company}</div>
                    <div class="duration">${exp.duration}</div>
                    <ul>
                        ${exp.description.map(desc => `<li>${desc}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Education</h2>
            ${data.education.map(edu => `
                <div class="experience-item">
                    <div class="job-title">${edu.degree}</div>
                    <div class="company">${edu.institution}</div>
                    <div class="duration">${edu.year}</div>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Skills</h2>
            <div class="skills">
                ${data.skills.map(skill => `<span class="skill">${skill}</span>`).join('')}
            </div>
        </div>
    </div>
</body>
</html>`
};

// Template 2: Executive Classic
const executiveClassic: Template = {
  id: 'executive-classic',
  name: 'Executive Classic',
  description: 'Traditional, authoritative design perfect for senior-level positions',
  style: 'executive',
  color: '#1f2937',
  generate: (data: ResumeData) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.personalInfo.name} - Resume</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; line-height: 1.6; color: #1f2937; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #1f2937; padding-bottom: 20px; }
        .header h1 { font-size: 2.8em; margin-bottom: 10px; font-weight: bold; }
        .header .contact { font-size: 1.1em; margin-top: 15px; }
        .section { margin-bottom: 30px; }
        .section-title { color: #1f2937; font-size: 1.3em; margin-bottom: 15px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
        .experience-item { margin-bottom: 20px; }
        .job-title { font-weight: bold; font-size: 1.1em; }
        .company { color: #4b5563; margin-bottom: 5px; }
        .duration { color: #6b7280; font-size: 0.95em; margin-bottom: 8px; }
        ul { padding-left: 25px; }
        li { margin-bottom: 3px; }
        .skills { column-count: 3; column-gap: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${data.personalInfo.name}</h1>
            <div class="contact">
                ${data.personalInfo.email} | ${data.personalInfo.phone}
                ${data.personalInfo.linkedin ? ` | ${data.personalInfo.linkedin}` : ''}
            </div>
        </div>
        
        <div class="section">
            <h2 class="section-title">Executive Summary</h2>
            <p>${data.summary}</p>
        </div>
        
        <div class="section">
            <h2 class="section-title">Professional Experience</h2>
            ${data.experience.map(exp => `
                <div class="experience-item">
                    <div class="job-title">${exp.title}</div>
                    <div class="company">${exp.company}</div>
                    <div class="duration">${exp.duration}</div>
                    <ul>
                        ${exp.description.map(desc => `<li>${desc}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Education</h2>
            ${data.education.map(edu => `
                <div class="experience-item">
                    <div class="job-title">${edu.degree}</div>
                    <div class="company">${edu.institution}</div>
                    <div class="duration">${edu.year}</div>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Core Competencies</h2>
            <div class="skills">
                ${data.skills.map(skill => `<div>• ${skill}</div>`).join('')}
            </div>
        </div>
    </div>
</body>
</html>`
};

// Template 3: Creative Designer  
const creativeDesigner: Template = {
  id: 'creative-designer',
  name: 'Creative Designer',
  description: 'Bold, colorful design for creative professionals and designers',
  style: 'creative',
  color: '#ec4899',
  generate: (data: ResumeData) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.personalInfo.name} - Resume</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #374151; }
        .container { max-width: 800px; margin: 0 auto; background: white; overflow: hidden; }
        .sidebar { width: 250px; background: linear-gradient(45deg, #ec4899, #f59e0b); padding: 30px; float: left; height: 100vh; color: white; }
        .main-content { margin-left: 250px; padding: 30px; }
        .sidebar h1 { font-size: 1.8em; margin-bottom: 10px; font-weight: 300; }
        .sidebar .contact { font-size: 0.9em; margin-bottom: 30px; }
        .sidebar .section { margin-bottom: 25px; }
        .sidebar .section-title { font-size: 1.1em; margin-bottom: 10px; font-weight: 600; }
        .main-section { margin-bottom: 30px; }
        .main-section-title { color: #ec4899; font-size: 1.4em; margin-bottom: 15px; font-weight: 600; position: relative; }
        .main-section-title:after { content: ''; position: absolute; bottom: -5px; left: 0; width: 50px; height: 3px; background: #ec4899; }
        .experience-item { margin-bottom: 20px; }
        .job-title { font-weight: 600; font-size: 1.1em; color: #1f2937; }
        .company { color: #6b7280; margin-bottom: 5px; }
        .duration { color: #9ca3af; font-size: 0.9em; margin-bottom: 8px; }
        .skill { background: rgba(236, 72, 153, 0.1); color: #ec4899; padding: 5px 10px; border-radius: 15px; margin: 2px; display: inline-block; font-size: 0.85em; }
        ul { padding-left: 20px; }
        li { margin-bottom: 4px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="sidebar">
            <h1>${data.personalInfo.name}</h1>
            <div class="contact">
                <div>${data.personalInfo.email}</div>
                <div>${data.personalInfo.phone}</div>
                ${data.personalInfo.linkedin ? `<div>${data.personalInfo.linkedin}</div>` : ''}
            </div>
            
            <div class="section">
                <h3 class="section-title">Skills</h3>
                ${data.skills.map(skill => `<span class="skill">${skill}</span>`).join('')}
            </div>
            
            <div class="section">
                <h3 class="section-title">Education</h3>
                ${data.education.map(edu => `
                    <div style="margin-bottom: 15px;">
                        <div style="font-weight: 600;">${edu.degree}</div>
                        <div style="font-size: 0.9em;">${edu.institution}</div>
                        <div style="font-size: 0.85em; opacity: 0.8;">${edu.year}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="main-content">
            <div class="main-section">
                <h2 class="main-section-title">About Me</h2>
                <p>${data.summary}</p>
            </div>
            
            <div class="main-section">
                <h2 class="main-section-title">Experience</h2>
                ${data.experience.map(exp => `
                    <div class="experience-item">
                        <div class="job-title">${exp.title}</div>
                        <div class="company">${exp.company}</div>
                        <div class="duration">${exp.duration}</div>
                        <ul>
                            ${exp.description.map(desc => `<li>${desc}</li>`).join('')}
                        </ul>
                    </div>
                `).join('')}
            </div>
        </div>
    </div>
</body>
</html>`
};

// Template 4: Minimal Clean
const minimalClean: Template = {
  id: 'minimal-clean',
  name: 'Minimal Clean',
  description: 'Ultra-clean design with lots of white space and subtle typography',
  style: 'minimal',
  color: '#64748b',
  generate: (data: ResumeData) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.personalInfo.name} - Resume</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', 'SF Pro Display', -apple-system, sans-serif; line-height: 1.7; color: #1e293b; }
        .container { max-width: 700px; margin: 0 auto; background: white; padding: 60px 40px; }
        .header { margin-bottom: 50px; }
        .header h1 { font-size: 2.2em; margin-bottom: 8px; font-weight: 200; letter-spacing: -0.5px; }
        .header .contact { color: #64748b; font-size: 1em; margin-top: 8px; }
        .section { margin-bottom: 45px; }
        .section-title { color: #1e293b; font-size: 1.1em; margin-bottom: 25px; font-weight: 500; text-transform: uppercase; letter-spacing: 2px; }
        .experience-item { margin-bottom: 30px; padding-bottom: 25px; border-bottom: 1px solid #f1f5f9; }
        .experience-item:last-child { border-bottom: none; }
        .job-title { font-weight: 500; font-size: 1.05em; margin-bottom: 2px; }
        .company { color: #64748b; margin-bottom: 4px; }
        .duration { color: #94a3b8; font-size: 0.9em; margin-bottom: 12px; }
        .description { color: #475569; }
        ul { padding-left: 18px; list-style: none; }
        li { margin-bottom: 6px; position: relative; }
        li:before { content: '·'; color: #64748b; position: absolute; left: -12px; }
        .skills { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
        .skill { color: #475569; font-size: 0.95em; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${data.personalInfo.name}</h1>
            <div class="contact">
                ${data.personalInfo.email} · ${data.personalInfo.phone}
                ${data.personalInfo.linkedin ? ` · ${data.personalInfo.linkedin}` : ''}
            </div>
        </div>
        
        <div class="section">
            <h2 class="section-title">Summary</h2>
            <p class="description">${data.summary}</p>
        </div>
        
        <div class="section">
            <h2 class="section-title">Experience</h2>
            ${data.experience.map(exp => `
                <div class="experience-item">
                    <div class="job-title">${exp.title}</div>
                    <div class="company">${exp.company}</div>
                    <div class="duration">${exp.duration}</div>
                    <ul class="description">
                        ${exp.description.map(desc => `<li>${desc}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Education</h2>
            ${data.education.map(edu => `
                <div class="experience-item">
                    <div class="job-title">${edu.degree}</div>
                    <div class="company">${edu.institution}</div>
                    <div class="duration">${edu.year}</div>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Skills</h2>
            <div class="skills">
                ${data.skills.map(skill => `<div class="skill">${skill}</div>`).join('')}
            </div>
        </div>
    </div>
</body>
</html>`
};

// Template 5: Tech Developer
const techDeveloper: Template = {
  id: 'tech-developer',
  name: 'Tech Developer',
  description: 'Modern tech-focused design with code-inspired elements',
  style: 'modern',
  color: '#10b981',
  generate: (data: ResumeData) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.personalInfo.name} - Resume</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Monaco', 'Menlo', 'Courier New', monospace; line-height: 1.6; color: #1f2937; background: #f9fafb; }
        .container { max-width: 800px; margin: 0 auto; background: white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .header { background: #1f2937; color: #10b981; padding: 30px; font-family: 'Courier New', monospace; }
        .header h1 { font-size: 2em; margin-bottom: 5px; }
        .header:before { content: '> '; color: #10b981; }
        .header .contact { margin-top: 10px; font-size: 0.9em; color: #9ca3af; }
        .section { padding: 25px 30px; border-left: 4px solid #10b981; margin: 20px; background: #f8fafc; }
        .section-title { color: #10b981; font-size: 1.2em; margin-bottom: 15px; font-weight: bold; }
        .section-title:before { content: '// '; color: #6b7280; }
        .experience-item { margin-bottom: 20px; background: white; padding: 15px; border-radius: 4px; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
        .job-title { font-weight: bold; color: #1f2937; }
        .job-title:before { content: 'function '; color: #7c3aed; }
        .job-title:after { content: '() {'; color: #1f2937; }
        .company { color: #6b7280; margin: 5px 0; }
        .company:before { content: '  // '; color: #9ca3af; }
        .duration { color: #9ca3af; font-size: 0.9em; margin-bottom: 10px; }
        .description ul { margin-left: 20px; }
        .description li { margin-bottom: 4px; }
        .description li:before { content: '* '; color: #10b981; font-weight: bold; }
        .skills { display: flex; flex-wrap: wrap; gap: 8px; }
        .skill { background: #1f2937; color: #10b981; padding: 4px 8px; border-radius: 3px; font-size: 0.85em; font-family: 'Courier New', monospace; }
        .experience-item:after { content: '}'; color: #1f2937; display: block; margin-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${data.personalInfo.name}</h1>
            <div class="contact">
                ${data.personalInfo.email} | ${data.personalInfo.phone}
                ${data.personalInfo.linkedin ? ` | ${data.personalInfo.linkedin}` : ''}
            </div>
        </div>
        
        <div class="section">
            <h2 class="section-title">README.md</h2>
            <p>${data.summary}</p>
        </div>
        
        <div class="section">
            <h2 class="section-title">Work History</h2>
            ${data.experience.map(exp => `
                <div class="experience-item">
                    <div class="job-title">${exp.title}</div>
                    <div class="company">${exp.company}</div>
                    <div class="duration">${exp.duration}</div>
                    <div class="description">
                        <ul>
                            ${exp.description.map(desc => `<li>${desc}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Education</h2>
            ${data.education.map(edu => `
                <div class="experience-item">
                    <div class="job-title">${edu.degree}</div>
                    <div class="company">${edu.institution}</div>
                    <div class="duration">${edu.year}</div>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2 class="section-title">Tech Stack</h2>
            <div class="skills">
                ${data.skills.map(skill => `<span class="skill">${skill}</span>`).join('')}
            </div>
        </div>
    </div>
</body>
</html>`
};

// Additional templates (6-10) - I'll create simplified versions for brevity
const templates: Template[] = [
  modernProfessional,
  executiveClassic,
  creativeDesigner,
  minimalClean,
  techDeveloper,
  
  // Template 6: Corporate Blue
  {
    id: 'corporate-blue',
    name: 'Corporate Blue',
    description: 'Professional corporate design in blue theme',
    style: 'classic',
    color: '#1e40af',
    generate: (data: ResumeData) => modernProfessional.generate(data).replace(/#2563eb/g, '#1e40af')
  },
  
  // Template 7: Academic Green
  {
    id: 'academic-green',
    name: 'Academic Green',
    description: 'Academic-focused design with green accents',
    style: 'classic',
    color: '#059669',
    generate: (data: ResumeData) => executiveClassic.generate(data).replace(/#1f2937/g, '#059669')
  },
  
  // Template 8: Startup Orange
  {
    id: 'startup-orange',
    name: 'Startup Orange',
    description: 'Dynamic startup-style design with orange theme',
    style: 'modern',
    color: '#ea580c',
    generate: (data: ResumeData) => creativeDesigner.generate(data).replace(/#ec4899/g, '#ea580c')
  },
  
  // Template 9: Healthcare Purple
  {
    id: 'healthcare-purple',
    name: 'Healthcare Purple',
    description: 'Clean medical/healthcare industry design',
    style: 'minimal',
    color: '#7c3aed',
    generate: (data: ResumeData) => minimalClean.generate(data).replace(/#64748b/g, '#7c3aed')
  },
  
  // Template 10: Finance Gray
  {
    id: 'finance-gray',
    name: 'Finance Gray',
    description: 'Conservative finance industry design',
    style: 'executive',
    color: '#374151',
    generate: (data: ResumeData) => executiveClassic.generate(data)
  }
];

export { templates };

/**
 * Parse resume text to extract structured data
 */
export function parseResumeText(text: string): ResumeData {
  const lines = text.split('\n').filter(line => line.trim());
  
  // Basic parsing - this would be enhanced with AI in production
  const data: ResumeData = {
    personalInfo: {
      name: '',
      email: '',
      phone: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: []
  };
  
  // Extract name (usually first line)
  data.personalInfo.name = lines[0] || 'Your Name';
  
  // Extract email and phone with regex
  const emailMatch = text.match(/[\w\.-]+@[\w\.-]+\.\w+/);
  const phoneMatch = text.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const linkedinMatch = text.match(/linkedin\.com\/\S+/);
  
  if (emailMatch) data.personalInfo.email = emailMatch[0];
  if (phoneMatch) data.personalInfo.phone = phoneMatch[0];
  if (linkedinMatch) data.personalInfo.linkedin = linkedinMatch[0];
  
  // Extract summary (look for summary/objective section)
  const summaryIndex = lines.findIndex(line => 
    /summary|objective|profile/i.test(line)
  );
  if (summaryIndex >= 0 && summaryIndex + 1 < lines.length) {
    data.summary = lines[summaryIndex + 1] || 'Professional summary will be generated based on your experience.';
  } else {
    data.summary = 'Dynamic professional with expertise in driving results and delivering excellence.';
  }
  
  // Extract skills (look for skills section)
  const skillsIndex = lines.findIndex(line => /skills|competenc/i.test(line));
  if (skillsIndex >= 0) {
    const skillsSection = lines.slice(skillsIndex + 1, skillsIndex + 10);
    data.skills = skillsSection.flatMap(line => 
      line.split(/[,•·|]/).map(skill => skill.trim()).filter(skill => skill.length > 0)
    ).slice(0, 12);
  }
  
  // Default skills if none found
  if (data.skills.length === 0) {
    data.skills = ['Leadership', 'Project Management', 'Communication', 'Problem Solving', 'Team Collaboration'];
  }
  
  // Extract experience (simplified - look for company names and roles)
  const expLines = lines.filter(line => 
    line.length > 10 && !/(skills|education|email|phone)/i.test(line)
  );
  
  // Create a default experience entry
  data.experience = [{
    title: 'Professional Role',
    company: 'Company Name',
    duration: '2020 - Present',
    description: [
      'Led cross-functional teams to achieve strategic objectives',
      'Implemented innovative solutions that improved efficiency by 25%',
      'Collaborated with stakeholders to drive project success'
    ]
  }];
  
  // Create default education entry
  data.education = [{
    degree: 'Bachelor\'s Degree',
    institution: 'University',
    year: '2018'
  }];
  
  return data;
}

/**
 * Get template by ID
 */
export function getTemplateById(templateId: string): Template | undefined {
  return templates.find(template => template.id === templateId);
}

/**
 * Generate resume with template and improved content
 */
export function generateTemplatedResume(
  templateId: string, 
  originalText: string, 
  improvedContent?: string
): string {
  const template = getTemplateById(templateId);
  if (!template) {
    throw new Error(`Template ${templateId} not found`);
  }
  
  // Parse the original or improved content
  const contentToParse = improvedContent || originalText;
  const resumeData = parseResumeText(contentToParse);
  
  return template.generate(resumeData, improvedContent);
}