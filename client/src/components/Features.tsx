import { CheckSquare, Layout, Search, TrendingUp, Lightbulb, Download, Star, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Features() {
  const features = [
    {
      icon: <CheckSquare className="w-7 h-7 text-emerald-400" />,
      title: "Grammar & Spelling Check",
      description: "Advanced language processing to catch even the smallest errors and suggest improvements.",
      color: "from-emerald-500/20 to-green-500/20"
    },
    {
      icon: <Layout className="w-7 h-7 text-blue-400" />,
      title: "Formatting Analysis",
      description: "Ensure consistent formatting, proper spacing, and professional presentation throughout.",
      color: "from-blue-500/20 to-cyan-500/20"
    },
    {
      icon: <Search className="w-7 h-7 text-amber-400" />,
      title: "ATS Optimization",
      description: "Optimize for Applicant Tracking Systems with keyword suggestions and compatibility checks.",
      color: "from-amber-500/20 to-yellow-500/20"
    },
    {
      icon: <TrendingUp className="w-7 h-7 text-rose-400" />,
      title: "Career Impact Scoring",
      description: "Measure the effectiveness of your achievements and get suggestions for stronger impact statements.",
      color: "from-rose-500/20 to-pink-500/20"
    },
    {
      icon: <Lightbulb className="w-7 h-7 text-purple-400" />,
      title: "AI-Powered Suggestions",
      description: "Get intelligent recommendations to improve content, structure, and overall presentation.",
      color: "from-purple-500/20 to-violet-500/20"
    },
    {
      icon: <Download className="w-7 h-7 text-indigo-400" />,
      title: "Instant PDF Reports",
      description: "Download comprehensive analysis reports with actionable insights and improvement roadmaps.",
      color: "from-indigo-500/20 to-blue-500/20"
    }
  ];

  return (
    <section className="relative py-20 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 overflow-hidden" id="features">
      {/* Background decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <Star className="w-4 h-4 mr-2" />
            Comprehensive Analysis
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 animate-fade-in">
            Powerful{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Features
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed animate-slide-up">
            Our advanced AI engine analyzes every aspect of your resume to help you stand out from the competition
            and land your dream job.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="relative bg-card/50 backdrop-blur-sm border-border/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-500 group overflow-hidden animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              
              <CardContent className="relative p-8">
                {/* Icon with glow effect */}
                <div className="relative mb-6">
                  <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                    {feature.icon}
                  </div>
                  <div className="absolute inset-0 w-16 h-16 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>

                <h3 className="text-xl font-bold text-card-foreground mb-4 group-hover:text-primary transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
                  {feature.description}
                </p>

                {/* Hover arrow */}
                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: '0.8s' }}>
          <div className="inline-flex items-center text-sm text-muted-foreground">
            <CheckSquare className="w-4 h-4 mr-2 text-green-500" />
            All features included in every analysis
          </div>
        </div>
      </div>
    </section>
  );
}
