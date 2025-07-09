
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Zap, Target, Briefcase, Code, GraduationCap, Minimize, Building, Rocket, FileText } from "lucide-react";
import type { ResumeTemplate } from "@shared/schema";

const templates: ResumeTemplate[] = [
  {
    id: "modern-pro",
    name: "Modern Professional",
    category: "modern",
    description: "Clean, contemporary design with subtle colors and modern typography. Perfect for tech, consulting, and creative industries.",
    previewImage: "/templates/modern-pro.png",
    colorScheme: {
      primary: "#2563eb",
      secondary: "#64748b",
      accent: "#06b6d4",
      text: "#1e293b",
      background: "#ffffff",
    },
    layout: {
      columns: 2,
      headerStyle: "centered",
      sectionSpacing: "normal",
      fontFamily: "Inter",
      fontSize: {
        name: 24,
        title: 14,
        section: 16,
        body: 12,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: true,
        layout: "modern",
      },
      summary: {
        position: "top",
        style: "highlight-box",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: false,
        bulletStyle: "custom",
      },
      education: {
        includeGPA: false,
        showInstitutionLogo: false,
        position: "after-experience",
      },
      skills: {
        format: "tags",
        showProficiency: true,
        groupByCategory: true,
      },
    },
    industryTags: ["Technology", "Consulting", "Finance", "Marketing"],
    careerLevel: "mid",
    atsOptimized: true,
  },
  {
    id: "classic-elegant",
    name: "Classic Elegant",
    category: "classic",
    description: "Timeless design with traditional formatting. Ideal for conservative industries like law, banking, and government.",
    previewImage: "/templates/classic-elegant.png",
    colorScheme: {
      primary: "#1f2937",
      secondary: "#6b7280",
      accent: "#374151",
      text: "#111827",
      background: "#ffffff",
    },
    layout: {
      columns: 1,
      headerStyle: "left-aligned",
      sectionSpacing: "normal",
      fontFamily: "Times New Roman",
      fontSize: {
        name: 20,
        title: 12,
        section: 14,
        body: 11,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: false,
        layout: "traditional",
      },
      summary: {
        position: "top",
        style: "paragraph",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: false,
        bulletStyle: "standard",
      },
      education: {
        includeGPA: true,
        showInstitutionLogo: false,
        position: "after-experience",
      },
      skills: {
        format: "list",
        showProficiency: false,
        groupByCategory: false,
      },
    },
    industryTags: ["Legal", "Banking", "Government", "Insurance"],
    careerLevel: "senior",
    atsOptimized: true,
  },
  {
    id: "executive-luxury",
    name: "Executive Luxury",
    category: "executive",
    description: "Sophisticated design for C-level and senior leadership positions. Emphasizes achievements and leadership experience.",
    previewImage: "/templates/executive-luxury.png",
    colorScheme: {
      primary: "#7c3aed",
      secondary: "#a855f7",
      accent: "#c084fc",
      text: "#1e1b4b",
      background: "#ffffff",
    },
    layout: {
      columns: 1,
      headerStyle: "banner",
      sectionSpacing: "spacious",
      fontFamily: "Playfair Display",
      fontSize: {
        name: 28,
        title: 16,
        section: 18,
        body: 12,
      },
    },
    sections: {
      header: {
        includePhoto: true,
        showSocialLinks: true,
        layout: "modern",
      },
      summary: {
        position: "top",
        style: "highlight-box",
      },
      experience: {
        dateFormat: "year-only",
        showCompanyLogo: true,
        bulletStyle: "custom",
      },
      education: {
        includeGPA: false,
        showInstitutionLogo: true,
        position: "sidebar",
      },
      skills: {
        format: "bars",
        showProficiency: true,
        groupByCategory: true,
      },
    },
    industryTags: ["Executive", "Leadership", "Strategy", "Business Development"],
    careerLevel: "executive",
    atsOptimized: false,
  },
  {
    id: "creative-bold",
    name: "Creative Bold",
    category: "creative",
    description: "Eye-catching design with vibrant colors and unique layouts. Perfect for designers, artists, and creative professionals.",
    previewImage: "/templates/creative-bold.png",
    colorScheme: {
      primary: "#ec4899",
      secondary: "#f97316",
      accent: "#06b6d4",
      text: "#1f2937",
      background: "#fafafa",
    },
    layout: {
      columns: 2,
      headerStyle: "split",
      sectionSpacing: "normal",
      fontFamily: "Montserrat",
      fontSize: {
        name: 26,
        title: 14,
        section: 16,
        body: 11,
      },
    },
    sections: {
      header: {
        includePhoto: true,
        showSocialLinks: true,
        layout: "modern",
      },
      summary: {
        position: "sidebar",
        style: "bullets",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: false,
        bulletStyle: "custom",
      },
      education: {
        includeGPA: false,
        showInstitutionLogo: false,
        position: "sidebar",
      },
      skills: {
        format: "grid",
        showProficiency: true,
        groupByCategory: true,
      },
    },
    industryTags: ["Design", "Marketing", "Advertising", "Media"],
    careerLevel: "mid",
    atsOptimized: false,
  },
  {
    id: "technical-precise",
    name: "Technical Precise",
    category: "technical",
    description: "Clean, structured format optimized for technical roles. Highlights programming languages, tools, and technical achievements.",
    previewImage: "/templates/technical-precise.png",
    colorScheme: {
      primary: "#059669",
      secondary: "#047857",
      accent: "#10b981",
      text: "#064e3b",
      background: "#ffffff",
    },
    layout: {
      columns: 2,
      headerStyle: "left-aligned",
      sectionSpacing: "compact",
      fontFamily: "Source Code Pro",
      fontSize: {
        name: 22,
        title: 13,
        section: 15,
        body: 11,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: true,
        layout: "minimal",
      },
      summary: {
        position: "top",
        style: "bullets",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: false,
        bulletStyle: "standard",
      },
      education: {
        includeGPA: true,
        showInstitutionLogo: false,
        position: "sidebar",
      },
      skills: {
        format: "grid",
        showProficiency: true,
        groupByCategory: true,
      },
    },
    industryTags: ["Software Development", "Engineering", "Data Science", "DevOps"],
    careerLevel: "mid",
    atsOptimized: true,
  },
  {
    id: "academic-scholarly",
    name: "Academic Scholarly",
    category: "academic",
    description: "Traditional academic format with emphasis on publications, research, and educational background.",
    previewImage: "/templates/academic-scholarly.png",
    colorScheme: {
      primary: "#dc2626",
      secondary: "#991b1b",
      accent: "#b91c1c",
      text: "#7f1d1d",
      background: "#ffffff",
    },
    layout: {
      columns: 1,
      headerStyle: "centered",
      sectionSpacing: "normal",
      fontFamily: "Georgia",
      fontSize: {
        name: 20,
        title: 12,
        section: 14,
        body: 11,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: false,
        layout: "traditional",
      },
      summary: {
        position: "top",
        style: "paragraph",
      },
      experience: {
        dateFormat: "full-date",
        showCompanyLogo: false,
        bulletStyle: "none",
      },
      education: {
        includeGPA: true,
        showInstitutionLogo: true,
        position: "top",
      },
      skills: {
        format: "list",
        showProficiency: false,
        groupByCategory: true,
      },
    },
    industryTags: ["Research", "Education", "Academia", "Science"],
    careerLevel: "senior",
    atsOptimized: false,
  },
  {
    id: "minimalist-clean",
    name: "Minimalist Clean",
    category: "minimalist",
    description: "Ultra-clean design with plenty of white space. Focuses on content clarity and readability.",
    previewImage: "/templates/minimalist-clean.png",
    colorScheme: {
      primary: "#000000",
      secondary: "#6b7280",
      accent: "#374151",
      text: "#111827",
      background: "#ffffff",
    },
    layout: {
      columns: 1,
      headerStyle: "left-aligned",
      sectionSpacing: "spacious",
      fontFamily: "Helvetica Neue",
      fontSize: {
        name: 24,
        title: 14,
        section: 16,
        body: 12,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: false,
        layout: "minimal",
      },
      summary: {
        position: "top",
        style: "paragraph",
      },
      experience: {
        dateFormat: "year-only",
        showCompanyLogo: false,
        bulletStyle: "standard",
      },
      education: {
        includeGPA: false,
        showInstitutionLogo: false,
        position: "after-experience",
      },
      skills: {
        format: "list",
        showProficiency: false,
        groupByCategory: false,
      },
    },
    industryTags: ["Design", "Architecture", "Consulting", "Startups"],
    careerLevel: "mid",
    atsOptimized: true,
  },
  {
    id: "corporate-professional",
    name: "Corporate Professional",
    category: "corporate",
    description: "Professional corporate design suitable for Fortune 500 companies and established organizations.",
    previewImage: "/templates/corporate-professional.png",
    colorScheme: {
      primary: "#1e40af",
      secondary: "#3b82f6",
      accent: "#60a5fa",
      text: "#1e3a8a",
      background: "#ffffff",
    },
    layout: {
      columns: 2,
      headerStyle: "banner",
      sectionSpacing: "normal",
      fontFamily: "Arial",
      fontSize: {
        name: 22,
        title: 13,
        section: 15,
        body: 11,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: true,
        layout: "traditional",
      },
      summary: {
        position: "top",
        style: "highlight-box",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: true,
        bulletStyle: "standard",
      },
      education: {
        includeGPA: false,
        showInstitutionLogo: false,
        position: "sidebar",
      },
      skills: {
        format: "bars",
        showProficiency: true,
        groupByCategory: true,
      },
    },
    industryTags: ["Corporate", "Management", "Sales", "Operations"],
    careerLevel: "senior",
    atsOptimized: true,
  },
  {
    id: "startup-dynamic",
    name: "Startup Dynamic",
    category: "startup",
    description: "Modern, energetic design perfect for startup environments and entrepreneurial roles.",
    previewImage: "/templates/startup-dynamic.png",
    colorScheme: {
      primary: "#f59e0b",
      secondary: "#d97706",
      accent: "#92400e",
      text: "#451a03",
      background: "#fffbeb",
    },
    layout: {
      columns: 2,
      headerStyle: "split",
      sectionSpacing: "compact",
      fontFamily: "Roboto",
      fontSize: {
        name: 25,
        title: 14,
        section: 16,
        body: 12,
      },
    },
    sections: {
      header: {
        includePhoto: true,
        showSocialLinks: true,
        layout: "modern",
      },
      summary: {
        position: "sidebar",
        style: "bullets",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: false,
        bulletStyle: "custom",
      },
      education: {
        includeGPA: false,
        showInstitutionLogo: false,
        position: "sidebar",
      },
      skills: {
        format: "tags",
        showProficiency: true,
        groupByCategory: false,
      },
    },
    industryTags: ["Startups", "Entrepreneurship", "Product Management", "Growth"],
    careerLevel: "mid",
    atsOptimized: true,
  },
  {
    id: "traditional-formal",
    name: "Traditional Formal",
    category: "traditional",
    description: "Classic formal design with traditional structure. Perfect for established industries and conservative roles.",
    previewImage: "/templates/traditional-formal.png",
    colorScheme: {
      primary: "#374151",
      secondary: "#4b5563",
      accent: "#6b7280",
      text: "#1f2937",
      background: "#ffffff",
    },
    layout: {
      columns: 1,
      headerStyle: "centered",
      sectionSpacing: "normal",
      fontFamily: "Times New Roman",
      fontSize: {
        name: 18,
        title: 12,
        section: 14,
        body: 11,
      },
    },
    sections: {
      header: {
        includePhoto: false,
        showSocialLinks: false,
        layout: "traditional",
      },
      summary: {
        position: "after-contact",
        style: "paragraph",
      },
      experience: {
        dateFormat: "month-year",
        showCompanyLogo: false,
        bulletStyle: "standard",
      },
      education: {
        includeGPA: true,
        showInstitutionLogo: false,
        position: "after-experience",
      },
      skills: {
        format: "list",
        showProficiency: false,
        groupByCategory: true,
      },
    },
    industryTags: ["Government", "Non-profit", "Healthcare", "Education"],
    careerLevel: "entry",
    atsOptimized: true,
  },
];

export const getTemplateIcon = (category: string) => {
  const icons = {
    modern: Zap,
    classic: FileText,
    executive: Star,
    creative: Target,
    technical: Code,
    academic: GraduationCap,
    minimalist: Minimize,
    corporate: Building,
    startup: Rocket,
    traditional: Briefcase,
  };
  return icons[category as keyof typeof icons] || FileText;
};

export const getTemplatesByCategory = (category?: string) => {
  if (!category) return templates;
  return templates.filter(template => template.category === category);
};

export const getTemplateById = (id: string) => {
  return templates.find(template => template.id === id);
};

export { templates };

export default function ResumeTemplates() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {templates.map((template) => {
        const IconComponent = getTemplateIcon(template.category);
        
        return (
          <Card key={template.id} className="hover:shadow-lg transition-shadow duration-300 cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${template.colorScheme.primary}20` }}
                  >
                    <IconComponent 
                      className="w-4 h-4" 
                      style={{ color: template.colorScheme.primary }}
                    />
                  </div>
                  <Badge 
                    variant="secondary" 
                    className="text-xs capitalize"
                    style={{ 
                      backgroundColor: `${template.colorScheme.secondary}20`,
                      color: template.colorScheme.secondary 
                    }}
                  >
                    {template.category}
                  </Badge>
                </div>
                {template.atsOptimized && (
                  <Badge variant="outline" className="text-xs text-green-600 border-green-200">
                    ATS Optimized
                  </Badge>
                )}
              </div>
              <CardTitle className="text-lg font-semibold">{template.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div 
                  className="w-full h-32 rounded-lg border-2 flex items-center justify-center text-sm text-gray-500"
                  style={{ 
                    borderColor: template.colorScheme.primary,
                    backgroundColor: `${template.colorScheme.background}`,
                  }}
                >
                  Template Preview
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                {template.description}
              </p>
              
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {template.industryTags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {template.industryTags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{template.industryTags.length - 3}
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="capitalize">
                    {template.careerLevel} Level
                  </span>
                  <span>
                    {template.layout.columns} Column{template.layout.columns > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
