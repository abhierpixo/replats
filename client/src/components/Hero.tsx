import { Button } from "@/components/ui/button";

export default function Hero() {
  const scrollToUpload = () => {
    const uploadSection = document.getElementById('upload-section');
    uploadSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative py-16 lg:py-24 bg-gradient-to-br from-primary/95 via-primary to-primary/90 dark:from-primary/80 dark:via-primary/70 dark:to-primary/60 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 animate-fade-in">
            Perfect Your Resume with 
            <span className="text-white/90 block sm:inline"> AI-Powered Analysis</span>
          </h1>
          <p className="text-xl text-white/85 mb-8 max-w-3xl mx-auto animate-slide-up">
            Get detailed feedback on grammar, formatting, ATS compatibility, and career impact. 
            Our advanced analysis engine helps you create resumes that get noticed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Button 
              onClick={scrollToUpload}
              size="lg"
              className="bg-white text-primary px-8 py-4 text-lg font-semibold hover:bg-white/95 hover:scale-105 shadow-lg transition-all duration-300"
            >
              Analyze Your Resume
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="border-2 border-white/80 text-white px-8 py-4 text-lg font-semibold hover:bg-white hover:text-primary hover:scale-105 transition-all duration-300"
            >
              View Sample Report
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
