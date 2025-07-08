import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import UploadSection from "@/components/UploadSection";
import AnalysisResults from "@/components/AnalysisResults";
import PaymentSection from "@/components/PaymentSection";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Home() {
  const [currentResumeId, setCurrentResumeId] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [location] = useLocation();
  const { toast } = useToast();
  
  // Refs for scrolling to sections
  const analysisRef = useRef<HTMLDivElement>(null);
  const completedAnalysisRef = useRef<HTMLDivElement>(null);

  // Handle payment success from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get('payment');
    const resumeId = urlParams.get('resumeId');
    
    if (paymentStatus === 'success' && resumeId) {
      setCurrentResumeId(parseInt(resumeId));
      setShowPayment(false);
      toast({
        title: "Payment Successful!",
        description: "Your full analysis report is now available below.",
      });
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
      // Invalidate and refetch analysis data to get updated payment status
      queryClient.invalidateQueries({ queryKey: [`/api/analysis/${resumeId}`] });
      
      // Auto-scroll to completed analysis section after payment success
      setTimeout(() => {
        completedAnalysisRef.current?.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }, 1000); // Longer delay to allow cache refresh
    }
  }, [location, toast]);

  const handleUploadSuccess = (resumeId: number) => {
    setCurrentResumeId(resumeId);
    setShowPayment(false);
    
    // Auto-scroll to "Analyzing Resume..." section after upload
    setTimeout(() => {
      analysisRef.current?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }, 500);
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
          <div ref={analysisRef}>
            <AnalysisResults 
              resumeId={currentResumeId} 
              onPaymentRequired={handlePaymentRequired}
              completedAnalysisRef={completedAnalysisRef}
            />
          </div>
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
