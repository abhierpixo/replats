// Kumar Pranjal Resume Test - Paste this into browser console
const kumarPranjalResume = `KUMAR PRANJAL
PRODUCT MANAGEMENT & MARKETING PROFESSIONAL

Whitefield, Bangalore +91-7543926877 kumarpranjal92@gmail.com
https://www.linkedin.com/in/justpranjal/

PROFILE SUMMARY
Product Management and Marketing professional with 5+ years of experience in SaaS, analytics, and digital transformation. Skilled in product lifecycle management, go-to-market strategy, feature prioritization, and cross-functional team leadership. Proven ability to drive user adoption, increase revenue, and deliver customer-centric solutions using data-driven insights and agile methodologies.

PRODUCT & STRATEGY
Product Lifecycle Management
Roadmap Planning & Prioritization
Product Requirements Gathering
Agile & Scrum Methodologies
Cross-functional Team Leadership
Go-to-Market (GTM) Strategy
Product Launch & Adoption
User Research
Persona Development

WORK EXPERIENCE
Product Marketing Associate - July, 2023 - Present
SplashBI (Splash Business Intelligence), Hyderabad

Launched a cloud-based Business Intelligence (BI) platform, driving a 40% increase in user adoption and 30% revenue growth by leading cross-functional teams from ideation to release.
Defined product requirements and prioritized feature enhancements based on user feedback, analytics, and market research, resulting in a 15% reduction in customer churn and a 30% increase in retention.
Developed and executed data-driven go-to-market (GTM) strategies for SaaS products with Agentic AI, boosting market visibility by 40% and customer engagement by 35%.
Collaborated with engineering and design teams to optimize reporting tools and user interfaces, improving product usability and customer satisfaction by 30%.
Leveraged advanced analytics and A/B testing to refine product messaging and inform roadmap decisions.
Built strategic partnerships with industry user groups and technology alliances, expanding AI solution capabilities and strengthening B2B SaaS market positioning.

Marketing and Communications Lead - Feb, 2022 - July, 2023
Trinity Mobility (Under acquisition by Honeywell), Bangalore
Led cross-functional teams to launch new AI based tools, increasing lead generation by 50% and conversion rates by 60%.
Conducted market research and competitive analysis on Generative AI & LLMs to identify customer pain points and inform product strategy, resulting in tailored solutions improving customer engagement.

EDUCATION
Master of Science in International Business (MS) - Sept, 2019 - Jan, 2021
University of Leeds, United Kingdom
Outstanding Contribution Prize award & Partnership Award Certificate
Selected for Study Tour at ZHAW School of Management & Law, Switzerland

Post Graduate Diploma in Marketing Management (MBA) - June, 2014 - April, 2016
Xavier Institute of Social Service, Ranchi

Bachelor of Engineering in Mechanical Engineering (BE) - Aug, 2009 - Sept, 2013
Sri Siddhartha Institute of Technology, Tumkur

CERTIFICATIONS
Google Analytics (Individual Qualification)
Digital Transformation with Google Cloud
Fundamentals of Digital Marketing
Becoming an AI-First Product Leader
Amazon Marketing Cloud Certification
Microsoft Advertising Search Certification
Inbound Marketing
Content Marketing
Product Management Plan Framework
Advance SEO with Squarespace

LANGUAGES
English (Full Professional Proficiency) & Hindi (Native speaker)`;

console.log('🚀 Testing Gemini API with Kumar Pranjal Resume...');
console.log('📄 Resume length:', kumarPranjalResume.length, 'characters');

// Make API call
fetch('/api/gemini-score', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    resumeText: kumarPranjalResume
  })
})
.then(response => response.json())
.then(data => {
  console.log('✅ Resume Analysis Complete!');
  console.log('📊 Overall Score:', data.analysis.overallScore + '/100');
  console.log('📝 Grammar Score:', data.analysis.breakdown.grammar.score + '/100');
  console.log('🎨 Formatting Score:', data.analysis.breakdown.formatting.score + '/100');
  console.log('🤖 ATS Score:', data.analysis.breakdown.atsCompatibility.score + '/100');
  console.log('💼 Career Impact Score:', data.analysis.breakdown.careerImpact.score + '/100');
  console.log('💡 Recommendations:', data.analysis.recommendations.length + ' items');
  console.log('⏱️ Processing Time:', data.metadata.processingTime);
  console.log('📋 Full Response:', data);
  
  // Log detailed recommendations
  console.log('\n🔍 Detailed Recommendations:');
  data.analysis.recommendations.forEach((rec, index) => {
    console.log(`${index + 1}. [${rec.priority.toUpperCase()}] ${rec.category}: ${rec.suggestion}`);
  });
  
  // Log ATS keywords if available
  if (data.analysis.breakdown.atsCompatibility.suggestedKeywords) {
    console.log('\n🔑 Suggested Keywords:', data.analysis.breakdown.atsCompatibility.suggestedKeywords);
  }
})
.catch(error => {
  console.error('❌ Error:', error);
});