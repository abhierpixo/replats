import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, AlertTriangle, XCircle, TrendingUp, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AnalysisResultsProps {
  resumeId: number;
  onPaymentRequired: () => void;
}

export default function AnalysisResults({ resumeId, onPaymentRequired }: AnalysisResultsProps) {
  const [pollingEnabled, setPollingEnabled] = useState(true);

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
          <CardContent className="p-8">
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
      score: analysis.grammarScore,
      description: analysis.grammarScore >= 80 ? "Excellent grammar with no major errors" : 
                   analysis.grammarScore >= 60 ? "Good grammar with minor issues" : "Grammar improvements needed",
      issues: analysis.grammarIssues || []
    },
    {
      name: "Formatting",
      score: analysis.formattingScore,
      description: analysis.formattingScore >= 80 ? "Professional formatting and structure" : 
                   analysis.formattingScore >= 60 ? "Some formatting inconsistencies" : "Formatting needs improvement",
      issues: analysis.formattingIssues || []
    },
    {
      name: "ATS Compatibility",
      score: analysis.atsScore,
      description: analysis.atsScore >= 80 ? "Excellent ATS compatibility" : 
                   analysis.atsScore >= 60 ? "Good ATS compatibility" : "Poor ATS compatibility",
      issues: analysis.atsIssues || []
    },
    {
      name: "Career Impact",
      score: analysis.careerImpactScore,
      description: analysis.careerImpactScore >= 80 ? "Strong achievement descriptions" : 
                   analysis.careerImpactScore >= 60 ? "Good career descriptions" : "Career impact needs improvement",
      issues: analysis.careerImpactIssues || []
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
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900">Detailed Analysis & Suggestions</h3>
              
              {categories.map((category, index) => (
                <Card key={index} className="border">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                        {getScoreIcon(category.score)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-2">{category.name}</h4>
                        
                        {category.issues.length === 0 ? (
                          <p className="text-green-600 mb-3">✓ No issues detected</p>
                        ) : (
                          <ul className="space-y-2 text-gray-700 mb-4">
                            {category.issues.slice(0, 3).map((issue, issueIndex) => (
                              <li key={issueIndex} className="flex items-start space-x-2">
                                <span className="text-yellow-600 mt-1">•</span>
                                <span>{issue.message || issue.type}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        
                        <p className="text-gray-600">{category.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Recommendations */}
              {analysis.recommendations && analysis.recommendations.length > 0 && (
                <Card className="border border-primary/20 bg-primary/5">
                  <CardContent className="p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                      Top Recommendations
                    </h4>
                    <div className="space-y-3">
                      {analysis.recommendations.slice(0, 5).map((rec, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <Badge variant="outline" className="mt-1">
                            {rec.priority}
                          </Badge>
                          <div>
                            <p className="font-medium text-gray-900">{rec.suggestion}</p>
                            <p className="text-sm text-gray-600">{rec.impact}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Keywords */}
              {analysis.suggestedKeywords && analysis.suggestedKeywords.length > 0 && (
                <Card>
                  <CardContent className="p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Recommended Keywords</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.suggestedKeywords.map((keyword, index) => (
                        <Badge key={index} variant="secondary">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 mt-3">
                      Keyword match rate: {analysis.keywordMatchRate}%
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
