import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, AlertTriangle, XCircle, TrendingUp, Loader2, Target, Zap, FileText, BrainCircuit, Star, ArrowRight, Lightbulb, Download, Sparkles, Layout, Palette } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TemplateSelector from "./TemplateSelector";

interface AnalysisResultsProps {
  resumeId: number;
  onPaymentRequired: () => void;
  analyzingRef?: React.RefObject<HTMLDivElement>;
}

export default function AnalysisResults({ resumeId, onPaymentRequired, analyzingRef }: AnalysisResultsProps) {
  const [pollingEnabled, setPollingEnabled] = useState(true);
  const [selectedFormat, setSelectedFormat] = useState<string>("pdf");
  const [showTemplateSelection, setShowTemplateSelection] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [`/api/analysis/${resumeId}`],
    refetchInterval: pollingEnabled ? 2000 : false,
    enabled: !!resumeId,
  });

  useEffect(() => {
    if (data?.status === 'completed' || data?.status === 'failed') {
      setPollingEnabled(false);
    }
  }, [data?.status]);

  // Mutation for selecting template
  const selectTemplate = useMutation({
    mutationFn: async (templateId: string) => {
      const response = await apiRequest("POST", "/api/select-template", { 
        resumeId, 
        templateId 
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSelectedTemplate(data.templateId);
      toast({
        title: "Template Selected",
        description: "Your template has been applied successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Selection Failed",
        description: "Failed to select template. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Mutation for generating improved resume
  const generateImprovedResume = useMutation({
    mutationFn: async ({ format, templateId }: { format: string; templateId?: string }) => {
      const response = await apiRequest("POST", `/api/generate-improved-resume/${resumeId}`, { 
        format,
        templateId 
      });
      return response.json();
    },
    onSuccess: (data) => {
      let blob: Blob;
      let filename: string;
      
      if (selectedFormat === 'txt') {
        // For TXT, the response is plain text
        blob = new Blob([data.improvedText || data], { type: 'text/plain' });
        filename = `improved-resume-${resumeId}.txt`;
      } else {
        // For PDF and DOCX, we get base64 data that needs to be converted
        if (data.data && data.mimeType && data.filename) {
          // Convert base64 to binary
          const binaryString = atob(data.data);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          blob = new Blob([bytes], { type: data.mimeType });
          filename = data.filename;
        } else {
          // Fallback for text format if binary generation fails
          blob = new Blob([data.improvedText || JSON.stringify(data)], { type: 'text/plain' });
          filename = `improved-resume-${resumeId}.txt`;
        }
      }
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Success!",
        description: `Your improved resume has been downloaded as ${selectedFormat.toUpperCase()}`,
      });
    },
    onError: (error: any) => {
      console.error('Download error:', error);
      toast({
        title: "Generation Failed", 
        description: error.message?.includes('timeout') 
          ? "AI service is busy. Please try again in a moment." 
          : "Failed to generate improved resume. Please try again.",
        variant: "destructive",
      });
    }
  });

  if (isLoading && !data) {
    return (
      <section className="mb-12">
        <Card className="shadow-lg">
          <CardContent className="p-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Preparing Analysis...</h3>
            <p className="text-gray-600">Please wait while we process your resume.</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mb-12">
        <Card className="shadow-lg">
          <CardContent className="p-8 text-center">
            <XCircle className="w-8 h-8 mx-auto mb-4 text-red-500" />
            <h3 className="text-lg font-semibold mb-2">Analysis Failed</h3>
            <p className="text-gray-600">Something went wrong. Please try uploading again.</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (data?.status === 'analyzing') {
    return (
      <section className="mb-12">
        <Card className="shadow-lg">
          <CardContent ref={analyzingRef} className="p-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Analyzing Resume...</h2>
              <div className="flex items-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm font-medium text-gray-600">In Progress</span>
              </div>
            </div>
            <Progress value={75} className="w-full mb-4" />
            <p className="text-gray-600">Our AI is analyzing your resume for grammar, formatting, ATS compatibility, and career impact...</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (data?.status === 'completed' && !data?.analysis) {
    return (
      <section className="mb-12">
        <Card className="shadow-lg">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-8 h-8 mx-auto mb-4 text-yellow-500" />
            <h3 className="text-lg font-semibold mb-2">Analysis Complete</h3>
            <p className="text-gray-600 mb-4">Your resume has been analyzed. Purchase the full report to see detailed results.</p>
            <Button onClick={onPaymentRequired} className="bg-primary text-white hover:bg-primary/90">
              View Full Report - $4.99
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!data?.analysis) {
    return null;
  }

  const analysis = data.analysis;
  const isPaid = data.isPaid;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (score >= 60) return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  const categories = [
    {
      name: "Grammar & Spelling",
      icon: FileText,
      score: analysis.grammarScore,
      description: analysis.grammarScore >= 80 ? "Excellent writing quality with professional tone" : 
                   analysis.grammarScore >= 60 ? "Good writing with minor improvements needed" : "Writing quality needs significant improvement",
      issues: analysis.grammarIssues || [],
      color: "bg-blue-50 border-blue-200",
      iconColor: "text-blue-600"
    },
    {
      name: "Formatting & Structure",
      icon: Target,
      score: analysis.formattingScore,
      description: analysis.formattingScore >= 80 ? "Professional layout with consistent formatting" : 
                   analysis.formattingScore >= 60 ? "Generally well-formatted with minor inconsistencies" : "Formatting structure needs significant improvement",
      issues: analysis.formattingIssues || [],
      color: "bg-green-50 border-green-200",
      iconColor: "text-green-600"
    },
    {
      name: "ATS Optimization",
      icon: BrainCircuit,
      score: analysis.atsScore,
      description: analysis.atsScore >= 80 ? "Excellent keyword optimization for applicant tracking systems" : 
                   analysis.atsScore >= 60 ? "Good ATS compatibility with room for keyword improvement" : "Critical: Resume may not pass automated screening systems",
      issues: analysis.atsIssues || [],
      color: "bg-purple-50 border-purple-200",
      iconColor: "text-purple-600"
    },
    {
      name: "Career Impact",
      icon: Zap,
      score: analysis.careerImpactScore,
      description: analysis.careerImpactScore >= 80 ? "Strong quantified achievements that demonstrate value" : 
                   analysis.careerImpactScore >= 60 ? "Good accomplishments with opportunity for more specificity" : "Achievements need quantification and impact clarification",
      issues: analysis.careerImpactIssues || [],
      color: "bg-orange-50 border-orange-200",
      iconColor: "text-orange-600"
    }
  ];

  return (
    <section className="mb-12">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Analysis Results</h2>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-gray-600">Analysis Complete</span>
            </div>
          </div>

          {/* Overall Score */}
          <div className="bg-gradient-to-r from-primary/5 to-blue-50 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Overall Resume Score</h3>
                <p className="text-gray-600">Based on grammar, formatting, ATS compatibility, and content quality</p>
              </div>
              <div className="text-right">
                <div className={`text-4xl font-bold ${getScoreColor(analysis.overallScore)}`}>
                  {analysis.overallScore}
                </div>
                <div className="text-sm text-gray-600">out of 100</div>
              </div>
            </div>
          </div>

          {/* Analysis Categories Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {categories.map((category, index) => (
              <Card key={index} className="border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      {getScoreIcon(category.score)}
                    </div>
                    <span className={`text-2xl font-bold ${getScoreColor(category.score)}`}>
                      {category.score}
                    </span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">{category.name}</h4>
                  <p className="text-sm text-gray-600">{category.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {!isPaid ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <h3 className="text-xl font-semibold mb-4">Get Your Complete Analysis Report</h3>
              <p className="text-gray-600 mb-6">
                Unlock detailed insights, specific suggestions, and a downloadable PDF report.
              </p>
              <Button onClick={onPaymentRequired} size="lg" className="bg-primary text-white hover:bg-primary/90">
                Get Full Report - $4.99
              </Button>
            </div>
          ) : (
            /* Detailed Analysis - Only show if paid */
            <div className="space-y-8">
              {/* Generate Improved Resume Section */}
              <div className="text-center">
                <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">AI-Powered Resume Improvement</h3>
                        <p className="text-gray-600 max-w-lg">
                          Get an automatically improved version of your resume with all issues fixed, 
                          keywords optimized, and achievements quantified.
                        </p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            disabled={generateImprovedResume.isPending}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 text-lg font-semibold"
                            size="lg"
                          >
                            {generateImprovedResume.isPending ? (
                              <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Generating Improved Resume...
                              </>
                            ) : (
                              <>
                                <Download className="w-5 h-5 mr-2" />
                                Generate & Download Improved Resume
                              </>
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Choose Download Format</AlertDialogTitle>
                            <AlertDialogDescription>
                              Select your preferred format for the improved resume download.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="py-4">
                            <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select format" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pdf">PDF - Professional format (recommended)</SelectItem>
                                <SelectItem value="docx">DOCX - Microsoft Word format</SelectItem>
                                <SelectItem value="txt">TXT - Plain text format</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => generateImprovedResume.mutate({ 
                                format: selectedFormat, 
                                templateId: selectedTemplate || undefined 
                              })}
                              className="bg-emerald-600 hover:bg-emerald-700"
                            >
                              Download {selectedFormat.toUpperCase()}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Priority Recommendations Section */}
              {analysis.recommendations && analysis.recommendations.length > 0 && (
                <div>
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl mb-4">
                      <Lightbulb className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Priority Action Items</h3>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                      Focus on these key improvements to maximize your resume's impact and job search success.
                    </p>
                  </div>

                  <div className="grid gap-6">
                    {analysis.recommendations.slice(0, 6).map((rec, index) => {
                      const priorityConfig = {
                        high: { 
                          bg: "bg-gradient-to-br from-red-50 to-red-100", 
                          border: "border-red-200", 
                          badge: "bg-red-500 text-white",
                          icon: "text-red-600"
                        },
                        medium: { 
                          bg: "bg-gradient-to-br from-yellow-50 to-yellow-100", 
                          border: "border-yellow-200", 
                          badge: "bg-yellow-500 text-white",
                          icon: "text-yellow-600"
                        },
                        low: { 
                          bg: "bg-gradient-to-br from-blue-50 to-blue-100", 
                          border: "border-blue-200", 
                          badge: "bg-blue-500 text-white",
                          icon: "text-blue-600"
                        }
                      };
                      const config = priorityConfig[rec.priority as keyof typeof priorityConfig] || priorityConfig.medium;

                      return (
                        <Card key={index} className={`${config.bg} ${config.border} border-2 hover:shadow-lg transition-shadow`}>
                          <CardContent className="p-6">
                            <div className="flex items-start space-x-4">
                              <div className="flex-shrink-0">
                                <div className={`w-12 h-12 rounded-xl bg-white/60 backdrop-blur-sm flex items-center justify-center`}>
                                  <Star className={`w-6 h-6 ${config.icon}`} />
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-3">
                                  <Badge className={`${config.badge} font-semibold uppercase text-xs tracking-wide`}>
                                    {rec.priority} Priority
                                  </Badge>
                                  <span className="text-sm font-medium text-gray-600">#{index + 1}</span>
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2 leading-tight">
                                  {rec.suggestion}
                                </h4>
                                <p className="text-gray-700 leading-relaxed mb-3">
                                  {rec.impact}
                                </p>
                                <div className="flex items-center text-sm text-gray-600">
                                  <ArrowRight className="w-4 h-4 mr-1" />
                                  <span>Expected Impact: Higher interview rate</span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detailed Category Analysis */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Detailed Category Analysis</h3>
                
                <div className="grid gap-6">
                  {categories.map((category, index) => {
                    const IconComponent = category.icon;
                    return (
                      <Card key={index} className={`${category.color} border-2 hover:shadow-lg transition-shadow`}>
                        <CardHeader className="pb-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                <IconComponent className={`w-6 h-6 ${category.iconColor}`} />
                              </div>
                              <div>
                                <CardTitle className="text-lg font-semibold text-gray-900">{category.name}</CardTitle>
                                <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className={`text-3xl font-bold ${getScoreColor(category.score)}`}>
                                {category.score}
                              </div>
                              <div className="text-sm text-gray-600">out of 100</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="mb-4">
                            <Progress value={category.score} className="h-3" />
                          </div>
                          
                          {category.issues.length === 0 ? (
                            <div className="flex items-center space-x-2 text-green-700 bg-green-100/50 rounded-lg p-3">
                              <CheckCircle className="w-5 h-5" />
                              <span className="font-medium">Excellent! No major issues detected in this category.</span>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <h5 className="font-semibold text-gray-900 flex items-center">
                                <AlertTriangle className="w-4 h-4 mr-2 text-yellow-600" />
                                Areas for Improvement ({category.issues.length} found)
                              </h5>
                              <div className="space-y-2">
                                {category.issues.slice(0, 4).map((issue, issueIndex) => (
                                  <div key={issueIndex} className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/40">
                                    <div className="flex items-start space-x-3">
                                      <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <span className="text-yellow-600 text-xs font-bold">{issueIndex + 1}</span>
                                      </div>
                                      <div className="flex-1">
                                        <p className="text-gray-800 leading-relaxed">
                                          {issue.message || issue.type}
                                        </p>
                                        {issue.suggestion && (
                                          <p className="text-gray-600 text-sm mt-1">
                                            <strong>Suggestion:</strong> {issue.suggestion}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {category.issues.length > 4 && (
                                  <p className="text-sm text-gray-600 text-center py-2">
                                    +{category.issues.length - 4} more issues found in detailed report
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* Keywords Optimization */}
              {analysis.suggestedKeywords && analysis.suggestedKeywords.length > 0 && (
                <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <BrainCircuit className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">ATS Keyword Optimization</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">Boost your resume's visibility to hiring managers</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Current Keyword Match Rate</span>
                        <span className="text-2xl font-bold text-indigo-600">{analysis.keywordMatchRate}%</span>
                      </div>
                      <Progress value={analysis.keywordMatchRate} className="h-3" />
                      <p className="text-xs text-gray-600 mt-1">
                        {analysis.keywordMatchRate < 30 ? "Critical: Add more relevant keywords" : 
                         analysis.keywordMatchRate < 60 ? "Good: Consider adding more keywords" : 
                         "Excellent: Strong keyword coverage"}
                      </p>
                    </div>
                    
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <Target className="w-4 h-4 mr-2 text-indigo-600" />
                        Recommended Keywords to Add ({analysis.suggestedKeywords.length})
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {analysis.suggestedKeywords.map((keyword, index) => (
                          <div key={index} className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-white/40 hover:bg-white/80 transition-colors">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-gray-800">{keyword}</span>
                              <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 text-xs">
                                Add
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 p-4 bg-white/60 backdrop-blur-sm rounded-lg border border-white/40">
                        <p className="text-sm text-gray-700 leading-relaxed">
                          <strong>Pro Tip:</strong> Naturally integrate these keywords into your experience descriptions, 
                          skills section, and summary. Avoid keyword stuffing - focus on authentic usage that demonstrates your expertise.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Template Selection Section */}
              <div className="mt-12">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mb-4">
                    <Palette className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Professional Resume Templates</h3>
                  <p className="text-gray-600 max-w-2xl mx-auto">
                    Apply your improved content to professional templates designed to pass ATS systems and impress hiring managers.
                  </p>
                </div>

                <TemplateSelector 
                  resumeId={resumeId}
                  onTemplateGenerated={(html, templateId) => {
                    setSelectedTemplate(templateId);
                    toast({
                      title: "Template Applied!",
                      description: "Your resume has been formatted with the selected template.",
                    });
                  }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
