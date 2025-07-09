import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Palette, FileText, Download, Eye } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Template {
  id: string;
  name: string;
  description: string;
  style: 'modern' | 'classic' | 'creative' | 'minimal' | 'executive';
  color: string;
}

interface TemplateSelectorProps {
  resumeId: number;
  onTemplateGenerated?: (html: string, templateId: string) => void;
}

export default function TemplateSelector({ resumeId, onTemplateGenerated }: TemplateSelectorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Fetch available templates
  const { data: templatesData, isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/templates'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/templates');
      return response.json();
    }
  });

  // Generate template mutation
  const generateTemplateMutation = useMutation({
    mutationFn: async ({ templateId, format }: { templateId: string; format: 'html' | 'pdf' }) => {
      const response = await apiRequest('POST', `/api/resume/${resumeId}/generate-template`, {
        templateId,
        format
      });
      return response.json();
    },
    onSuccess: (data, { templateId, format }) => {
      if (format === 'html') {
        setPreviewHtml(data.html);
        onTemplateGenerated?.(data.html, templateId);
        console.log("Template HTML generated successfully");
      } else {
        // Handle PDF download
        const link = document.createElement('a');
        link.href = `data:${data.mimeType};base64,${data.data}`;
        link.download = data.filename;
        link.click();
        console.log("Template PDF downloaded successfully");
      }
    },
    onError: (error: any) => {
      console.error("Template generation failed:", error);
    }
  });

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const handlePreview = () => {
    if (selectedTemplate) {
      generateTemplateMutation.mutate({ templateId: selectedTemplate, format: 'html' });
      setIsPreviewOpen(true);
    }
  };

  const handleDownloadPDF = () => {
    if (selectedTemplate) {
      generateTemplateMutation.mutate({ templateId: selectedTemplate, format: 'pdf' });
    }
  };

  const getStyleColor = (style: string) => {
    const colors = {
      modern: 'bg-blue-500',
      classic: 'bg-gray-600',
      creative: 'bg-pink-500',
      minimal: 'bg-slate-500',
      executive: 'bg-gray-800'
    };
    return colors[style as keyof typeof colors] || 'bg-gray-500';
  };

  const templates = templatesData?.templates || [];

  if (templatesLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Palette className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Choose Template</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Palette className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Choose Resume Template</h3>
        </div>
        {selectedTemplate && (
          <div className="flex space-x-2">
            <Button onClick={handlePreview} variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button 
              onClick={handleDownloadPDF} 
              size="sm"
              disabled={generateTemplateMutation.isPending}
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template: Template) => (
          <Card 
            key={template.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedTemplate === template.id 
                ? 'ring-2 ring-primary shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => handleTemplateSelect(template.id)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{template.name}</CardTitle>
                <Badge variant="secondary" className={`${getStyleColor(template.style)} text-white`}>
                  {template.style}
                </Badge>
              </div>
              <CardDescription className="text-sm">
                {template.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className="h-20 rounded-md border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center text-sm text-muted-foreground"
                style={{ borderColor: template.color + '40', backgroundColor: template.color + '08' }}
              >
                <FileText className="w-6 h-6 mr-2" style={{ color: template.color }} />
                Template Preview
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedTemplate && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-sm flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              Selected: {templates.find(t => t.id === selectedTemplate)?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
              <Button 
                onClick={handlePreview}
                variant="outline"
                disabled={generateTemplateMutation.isPending}
              >
                {generateTemplateMutation.isPending ? "Generating..." : "Preview Template"}
              </Button>
              <Button 
                onClick={handleDownloadPDF}
                disabled={generateTemplateMutation.isPending}
              >
                {generateTemplateMutation.isPending ? "Generating..." : "Download PDF"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>Resume Preview</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-full">
            {previewHtml && (
              <div 
                className="border rounded p-4 bg-white"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}