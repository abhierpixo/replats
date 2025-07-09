
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Check, 
  Star, 
  Zap, 
  Eye,
  Palette,
  Layout,
  ChevronRight
} from "lucide-react";
import { templates, getTemplateIcon } from "./ResumeTemplates";
import type { ResumeTemplate } from "@shared/schema";

interface TemplateSelectorProps {
  onTemplateSelect: (template: ResumeTemplate) => void;
  selectedTemplateId?: string;
  resumeId: number;
}

export default function TemplateSelector({ 
  onTemplateSelect, 
  selectedTemplateId,
  resumeId 
}: TemplateSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCareerLevel, setSelectedCareerLevel] = useState<string>("all");
  const [showATSOnly, setShowATSOnly] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<ResumeTemplate | null>(null);

  const categories = [
    { value: "all", label: "All Templates" },
    { value: "modern", label: "Modern" },
    { value: "classic", label: "Classic" },
    { value: "executive", label: "Executive" },
    { value: "creative", label: "Creative" },
    { value: "technical", label: "Technical" },
    { value: "academic", label: "Academic" },
    { value: "minimalist", label: "Minimalist" },
    { value: "corporate", label: "Corporate" },
    { value: "startup", label: "Startup" },
    { value: "traditional", label: "Traditional" },
  ];

  const careerLevels = [
    { value: "all", label: "All Levels" },
    { value: "entry", label: "Entry Level" },
    { value: "mid", label: "Mid Level" },
    { value: "senior", label: "Senior Level" },
    { value: "executive", label: "Executive" },
  ];

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.industryTags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === "all" || template.category === selectedCategory;
    const matchesCareerLevel = selectedCareerLevel === "all" || template.careerLevel === selectedCareerLevel;
    const matchesATS = !showATSOnly || template.atsOptimized;

    return matchesSearch && matchesCategory && matchesCareerLevel && matchesATS;
  });

  const handleTemplateSelect = (template: ResumeTemplate) => {
    onTemplateSelect(template);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
          <Layout className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900">Choose Your Template</h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Select a professional template that matches your industry and career level. 
          All templates are optimized for both ATS systems and human readers.
        </p>
      </div>

      {/* Filters */}
      <Card className="bg-gray-50 border-gray-200">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Search Templates</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name, industry..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Career Level</label>
              <Select value={selectedCareerLevel} onValueChange={setSelectedCareerLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  {careerLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Filters</label>
              <Button
                variant={showATSOnly ? "default" : "outline"}
                onClick={() => setShowATSOnly(!showATSOnly)}
                className="w-full justify-start"
              >
                <Filter className="w-4 h-4 mr-2" />
                ATS Optimized Only
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => {
          const IconComponent = getTemplateIcon(template.category);
          const isSelected = selectedTemplateId === template.id;
          
          return (
            <Card 
              key={template.id} 
              className={`hover:shadow-lg transition-all duration-300 cursor-pointer group ${
                isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-xl'
              }`}
              onClick={() => handleTemplateSelect(template)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform"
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
                  
                  <div className="flex items-center space-x-2">
                    {template.atsOptimized && (
                      <Badge variant="outline" className="text-xs text-green-600 border-green-200">
                        ATS ✓
                      </Badge>
                    )}
                    {isSelected && (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>
                <CardTitle className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                  {template.name}
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                {/* Template Preview */}
                <div className="mb-4">
                  <div 
                    className="w-full h-32 rounded-lg border-2 flex items-center justify-center text-sm font-medium group-hover:border-blue-300 transition-colors"
                    style={{ 
                      borderColor: isSelected ? '#3b82f6' : template.colorScheme.primary,
                      backgroundColor: template.colorScheme.background,
                      color: template.colorScheme.text
                    }}
                  >
                    <div className="text-center">
                      <Layout className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <span className="text-xs">Template Preview</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                  {template.description}
                </p>
                
                {/* Template Features */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {template.industryTags.slice(0, 2).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {template.industryTags.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.industryTags.length - 2} more
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span className="capitalize flex items-center">
                        <Star className="w-3 h-3 mr-1" />
                        {template.careerLevel}
                      </span>
                      <span className="flex items-center">
                        <Layout className="w-3 h-3 mr-1" />
                        {template.layout.columns} Col
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewTemplate(template);
                        }}
                        className="h-6 px-2 text-xs"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Color Scheme Preview */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center">
                      <Palette className="w-3 h-3 mr-1" />
                      Color Scheme
                    </span>
                    <div className="flex space-x-1">
                      {[template.colorScheme.primary, template.colorScheme.secondary, template.colorScheme.accent].map((color, index) => (
                        <div
                          key={index}
                          className="w-4 h-4 rounded-full border border-white shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
        </div>
      )}

      {/* Selected Template Action */}
      {selectedTemplateId && (
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Template Selected
                  </h3>
                  <p className="text-gray-600">
                    {templates.find(t => t.id === selectedTemplateId)?.name} ready to use
                  </p>
                </div>
              </div>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Continue with Template
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
