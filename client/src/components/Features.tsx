import { CheckSquare, Layout, Search, TrendingUp, Lightbulb, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Features() {
  const features = [
    {
      icon: <CheckSquare className="w-6 h-6 text-primary" />,
      title: "Grammar & Spelling Check",
      description: "Advanced language processing to catch even the smallest errors and suggest improvements."
    },
    {
      icon: <Layout className="w-6 h-6 text-green-600" />,
      title: "Formatting Analysis",
      description: "Ensure consistent formatting, proper spacing, and professional presentation throughout."
    },
    {
      icon: <Search className="w-6 h-6 text-yellow-600" />,
      title: "ATS Optimization",
      description: "Optimize for Applicant Tracking Systems with keyword suggestions and compatibility checks."
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-red-600" />,
      title: "Career Impact Scoring",
      description: "Measure the effectiveness of your achievements and get suggestions for stronger impact statements."
    },
    {
      icon: <Lightbulb className="w-6 h-6 text-purple-600" />,
      title: "AI-Powered Suggestions",
      description: "Get intelligent recommendations to improve content, structure, and overall presentation."
    },
    {
      icon: <Download className="w-6 h-6 text-indigo-600" />,
      title: "Instant PDF Reports",
      description: "Download comprehensive analysis reports with actionable insights and improvement roadmaps."
    }
  ];

  return (
    <section className="mb-12 py-16 bg-muted/30" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Powerful Analysis Features</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our AI-powered engine analyzes every aspect of your resume to help you stand out from the competition.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="bg-card border-border hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/15 transition-all duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-card-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
