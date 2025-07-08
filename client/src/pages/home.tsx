import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import UploadSection from "@/components/UploadSection";
import AnalysisResults from "@/components/AnalysisResults";
import PaymentSection from "@/components/PaymentSection";
import Features from "@/components/Features";
import Footer from "@/components/Footer";

export default function Home() {
  const [currentResumeId, setCurrentResumeId] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  const handleUploadSuccess = (resumeId: number) => {
    setCurrentResumeId(resumeId);
  };

  const handlePaymentRequired = () => {
    setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
  };

  return (
    <div className="min-h-screen bg-background transition-colors">
      <Header />
      <Hero />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <UploadSection onUploadSuccess={handleUploadSuccess} />
        
        {currentResumeId && (
          <AnalysisResults 
            resumeId={currentResumeId} 
            onPaymentRequired={handlePaymentRequired}
          />
        )}
        
        {showPayment && currentResumeId && (
          <PaymentSection 
            resumeId={currentResumeId}
            onPaymentSuccess={handlePaymentSuccess}
          />
        )}
        
        <Features />
      </main>
      
      <Footer />
    </div>
  );
}
