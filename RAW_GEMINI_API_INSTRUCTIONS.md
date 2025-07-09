# Raw Gemini API Resume Scoring Instructions

## API Endpoint
**POST** `/api/gemini-score`

## Description
Direct Gemini API call for resume scoring based on:
- **Grammar**: Language quality and correctness
- **Formatting**: Visual structure and presentation
- **ATS Compatibility**: Keyword optimization for tracking systems
- **Career Impact**: Achievement quantification and impact demonstration

## Request Format
```bash
curl -X POST "http://localhost:5000/api/gemini-score" \
  -H "Content-Type: application/json" \
  -d '{
    "resumeText": "Your resume content here..."
  }'
```

## Request Body
```json
{
  "resumeText": "KUMAR PRANJAL\nPRODUCT MANAGEMENT & MARKETING PROFESSIONAL\n\nWhitefield, Bangalore +91-7543926877 kumarpranjal92@gmail.com\nhttps://www.linkedin.com/in/justpranjal/\n\nPROFILE SUMMARY\nProduct Management and Marketing professional with 5+ years of experience..."
}
```

## Response Format
```json
{
  "success": true,
  "analysis": {
    "overallScore": 39,
    "breakdown": {
      "grammar": {
        "score": 90,
        "issues": [...],
        "description": "Grammar, spelling, and language quality"
      },
      "formatting": {
        "score": 25,
        "issues": [...],
        "description": "Layout, structure, and visual presentation"
      },
      "atsCompatibility": {
        "score": 25,
        "keywordMatchRate": 0.45,
        "issues": [...],
        "suggestedKeywords": [...],
        "description": "Applicant Tracking System optimization"
      },
      "careerImpact": {
        "score": 15,
        "issues": [...],
        "description": "Achievement quantification and impact demonstration"
      }
    },
    "recommendations": [...]
  },
  "metadata": {
    "textLength": 2500,
    "wordCount": 350,
    "processingTime": "2025-07-09T12:44:15.123Z"
  }
}
```

## Browser Console Testing Instructions

### 1. Open Browser Console
- Press `F12` or right-click → Inspect
- Go to Console tab

### 2. Test the API with JavaScript
```javascript
// Test with sample resume text
const resumeText = `KUMAR PRANJAL
PRODUCT MANAGEMENT & MARKETING PROFESSIONAL

Whitefield, Bangalore +91-7543926877 kumarpranjal92@gmail.com
https://www.linkedin.com/in/justpranjal/

PROFILE SUMMARY
Product Management and Marketing professional with 5+ years of experience in SaaS, analytics, and digital transformation. Skilled in product lifecycle management, go-to-market strategy, feature prioritization, and cross-functional team leadership. Proven ability to drive user adoption, increase revenue, and deliver customer-centric solutions using data-driven insights and agile methodologies.

WORK EXPERIENCE
Product Marketing Associate - July, 2023 - Present
SplashBI (Splash Business Intelligence), Hyderabad

Launched a cloud-based Business Intelligence (BI) platform, driving a 40% increase in user adoption and 30% revenue growth by leading cross-functional teams from ideation to release.
Defined product requirements and prioritized feature enhancements based on user feedback, analytics, and market research, resulting in a 15% reduction in customer churn and a 30% increase in retention.`;

// Make API call
fetch('/api/gemini-score', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    resumeText: resumeText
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
  console.log('📋 Full Response:', data);
})
.catch(error => {
  console.error('❌ Error:', error);
});
```

### 3. Expected Console Output
```
✅ Resume Analysis Complete!
📊 Overall Score: 39/100
📝 Grammar Score: 90/100
🎨 Formatting Score: 25/100
🤖 ATS Score: 25/100
💼 Career Impact Score: 15/100
💡 Recommendations: 6 items
📋 Full Response: {success: true, analysis: {...}, metadata: {...}}
```

## Error Handling
- **400 Bad Request**: Missing `resumeText` in request body
- **500 Internal Server Error**: Gemini API timeout or service unavailable
- **Timeout**: API calls timeout after 30 seconds

## Test Results with Kumar Pranjal Resume
- **Overall Score**: 39/100
- **Grammar**: 90/100 (Excellent language quality)
- **Formatting**: 25/100 (Needs structure improvements)
- **ATS Compatibility**: 25/100 (Missing key optimization)
- **Career Impact**: 15/100 (Achievements need quantification)
- **Processing Time**: ~20-25 seconds for full analysis

## Features
- Direct Gemini API integration (no database storage)
- Comprehensive 4-category scoring system
- Detailed issue identification and recommendations
- Real-time analysis with proper error handling
- Timeout protection to prevent hanging requests