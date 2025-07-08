import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, FileText, Sparkles, TrendingUp } from "lucide-react";

export default function Hero() {
  const scrollToUpload = () => {
    const uploadSection = document.getElementById('upload-section');
    uploadSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-3/4 left-1/2 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Floating icons */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 opacity-20 animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}>
          <FileText className="w-8 h-8 text-white" />
        </div>
        <div className="absolute top-40 right-20 opacity-20 animate-bounce" style={{ animationDelay: '1s', animationDuration: '4s' }}>
          <CheckCircle className="w-6 h-6 text-white" />
        </div>
        <div className="absolute bottom-40 left-20 opacity-20 animate-bounce" style={{ animationDelay: '2s', animationDuration: '3.5s' }}>
          <TrendingUp className="w-7 h-7 text-white" />
        </div>
        <div className="absolute bottom-20 right-10 opacity-20 animate-bounce" style={{ animationDelay: '1.5s', animationDuration: '4.5s' }}>
          <Sparkles className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 mr-2" />
            AI-Powered Resume Analysis
          </div>

          {/* Main heading */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-fade-in leading-tight">
            Perfect Your{' '}
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Resume
            </span>
            <br />
            <span className="text-4xl md:text-5xl lg:text-6xl text-white/90">
              Get Hired Faster
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-4xl mx-auto animate-slide-up leading-relaxed">
            Transform your resume with AI-powered analysis. Get detailed feedback on grammar, formatting, 
            ATS compatibility, and career impact to stand out from the competition.
          </p>

          {/* Features list */}
          <div className="flex flex-wrap justify-center gap-6 mb-10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            {[
              'Grammar & Spelling Check',
              'ATS Optimization',
              'Career Impact Scoring',
              'Instant Analysis'
            ].map((feature, index) => (
              <div key={index} className="flex items-center text-white/70 text-sm">
                <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                {feature}
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Button 
              onClick={scrollToUpload}
              size="lg"
              className="relative bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-10 py-5 text-lg font-bold rounded-2xl shadow-2xl hover:shadow-emerald-500/25 hover:scale-105 transform transition-all duration-300 group overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center">
                Start Free Analysis
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </span>
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="relative border-2 border-white/60 text-white bg-white/10 backdrop-blur-md px-10 py-5 text-lg font-bold rounded-2xl hover:bg-white/20 hover:border-white/80 hover:scale-105 shadow-xl transition-all duration-300 group"
            >
              <span className="relative text-white">View Sample Report</span>
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <p className="text-white/60 text-sm mb-4">Trusted by thousands of professionals</p>
            <div className="flex justify-center items-center gap-8 text-white/40">
              <div className="text-center">
                <div className="text-2xl font-bold text-white/80">10K+</div>
                <div className="text-xs">Resumes Analyzed</div>
              </div>
              <div className="w-px h-8 bg-white/20"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white/80">95%</div>
                <div className="text-xs">Success Rate</div>
              </div>
              <div className="w-px h-8 bg-white/20"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white/80">30s</div>
                <div className="text-xs">Analysis Time</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent"></div>
    </section>
  );
}
