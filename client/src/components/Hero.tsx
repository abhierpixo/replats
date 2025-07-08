import { Button } from "@/components/ui/button";

export default function Hero() {
  const scrollToUpload = () => {
    const uploadSection = document.getElementById('upload-section');
    uploadSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-gradient py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
            Perfect Your Resume with 
            <span className="text-blue-200"> AI-Powered Analysis</span>
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Get detailed feedback on grammar, formatting, ATS compatibility, and career impact. 
            Our advanced analysis engine helps you create resumes that get noticed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={scrollToUpload}
              className="bg-white text-primary px-8 py-4 text-lg font-semibold hover:bg-gray-50 shadow-lg"
            >
              Analyze Your Resume
            </Button>
            <Button 
              variant="outline"
              className="border-2 border-white text-white px-8 py-4 text-lg font-semibold hover:bg-white hover:text-primary"
            >
              View Sample Report
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
