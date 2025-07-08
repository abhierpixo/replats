import { Button } from "@/components/ui/button";

export default function Hero() {
  const scrollToUpload = () => {
    const uploadSection = document.getElementById('upload-section');
    uploadSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative py-16 lg:py-24 bg-gradient-to-br from-primary via-primary/90 to-primary/80 dark:from-primary/90 dark:via-primary/70 dark:to-primary/60 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 dark:from-blue-400/10 dark:to-purple-400/10"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-primary-foreground mb-6 animate-fade-in">
            Perfect Your Resume with 
            <span className="text-primary-foreground/80 block sm:inline"> AI-Powered Analysis</span>
          </h1>
          <p className="text-xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto animate-slide-up">
            Get detailed feedback on grammar, formatting, ATS compatibility, and career impact. 
            Our advanced analysis engine helps you create resumes that get noticed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Button 
              onClick={scrollToUpload}
              size="lg"
              className="bg-background text-foreground px-8 py-4 text-lg font-semibold hover:bg-muted shadow-lg transition-all duration-300"
            >
              Analyze Your Resume
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="border-2 border-primary-foreground text-primary-foreground px-8 py-4 text-lg font-semibold hover:bg-primary-foreground hover:text-primary transition-all duration-300"
            >
              View Sample Report
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
