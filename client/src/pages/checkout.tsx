import { useEffect, useState } from "react";
import { useRoute } from "wouter";
// STRIPE TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
// import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
// import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Check, Shield, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

// STRIPE TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
// if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
//   console.warn('Warning: VITE_STRIPE_PUBLIC_KEY not found. Payment functionality will be limited.');
// }
// const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_default');

const CheckoutForm = ({ resumeId }: { resumeId: number }) => {
  // STRIPE TEMPORARILY COMMENTED OUT - TO BE COMPLETED TOMORROW
  // const stripe = useStripe();
  // const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // TEMPORARILY SIMULATE PAYMENT SUCCESS - TO BE REPLACED WITH STRIPE TOMORROW
    try {
      // Call the payment simulation endpoint
      await apiRequest("POST", "/api/simulate-payment", { resumeId });
      
      toast({
        title: "Payment Successful!",
        description: "Processing payment... Redirecting to your report...",
      });
      
      // Redirect back to home with success
      setTimeout(() => {
        setLocation(`/?payment=success&resumeId=${resumeId}`);
      }, 2000);
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Order Summary</h3>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Resume Analysis Report</span>
          <span className="font-semibold">$4.99</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Payment Information</h3>
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            <strong>Demo Mode:</strong> Payment integration will be completed tomorrow. 
            Click "Pay" below to simulate the payment process.
          </p>
        </div>
        {/* <PaymentElement /> */}
      </div>

      <Button 
        type="submit" 
        className="w-full bg-primary text-white hover:bg-primary/90 py-3 text-lg font-semibold"
        disabled={isProcessing}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Processing Payment...
          </>
        ) : (
          `Pay $4.99 (Demo)`
        )}
      </Button>

      <div className="flex items-center justify-center space-x-6 text-gray-500 text-sm">
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4" />
          <span>Secure Payment</span>
        </div>
        <div className="flex items-center space-x-2">
          <Check className="w-4 h-4" />
          <span>30-Day Guarantee</span>
        </div>
      </div>
      
      <p className="text-xs text-gray-500 text-center">
        Powered by Stripe • Your payment information is encrypted and secure
      </p>
    </form>
  );
};

export default function Checkout() {
  const [match, params] = useRoute("/checkout/:resumeId");
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const { toast } = useToast();

  const resumeId = params?.resumeId ? parseInt(params.resumeId) : null;

  useEffect(() => {
    if (!resumeId) {
      setError("Invalid resume ID");
      setIsLoading(false);
      return;
    }

    // TEMPORARILY SKIP PAYMENT INTENT CREATION - TO BE COMPLETED TOMORROW
    // Create PaymentIntent as soon as the page loads
    const simulatePaymentSetup = async () => {
      try {
        // Simulate setup delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setClientSecret("demo_client_secret");
      } catch (error: any) {
        console.error("Payment simulation failed:", error);
        setError(error.message || "Failed to initialize payment");
      } finally {
        setIsLoading(false);
      }
    };

    simulatePaymentSetup();
  }, [resumeId, toast]);

  const handleGoBack = () => {
    setLocation("/");
  };

  if (!match || !resumeId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Request</h1>
            <p className="text-gray-600 mb-4">No resume ID provided for checkout.</p>
            <Button onClick={handleGoBack} className="bg-primary text-white hover:bg-primary/90">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Preparing Checkout...</h3>
            <p className="text-gray-600">Setting up secure payment processing</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !clientSecret) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Payment Error</h1>
            <p className="text-gray-600 mb-4">{error || "Failed to initialize payment"}</p>
            <Button onClick={handleGoBack} className="bg-primary text-white hover:bg-primary/90">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Make SURE to wrap the form in <Elements> which provides the stripe context.
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button 
              onClick={handleGoBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Analysis</span>
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <h1 className="text-xl font-semibold text-gray-900">ResumeReviewPro</h1>
            </div>
            <div className="w-24"></div> {/* Spacer for centering */}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <Badge variant="outline" className="mb-4">
            Resume ID: {resumeId}
          </Badge>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Complete Your Purchase</h1>
          <p className="text-gray-600">
            Get instant access to your complete resume analysis report with detailed insights and recommendations.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardContent className="p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">What's Included</h2>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Complete grammar and spelling analysis</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Professional formatting evaluation</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">ATS compatibility score and keyword suggestions</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Career impact analysis with improvement tips</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Downloadable PDF report</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Personalized recommendations</span>
                </li>
              </ul>
            </div>

            {/* TEMPORARILY REMOVED STRIPE ELEMENTS - TO BE COMPLETED TOMORROW */}
            {/* <Elements 
              stripe={stripePromise} 
              options={{ 
                clientSecret,
                appearance: {
                  theme: 'stripe',
                  variables: {
                    colorPrimary: 'hsl(207, 90%, 54%)',
                    colorBackground: '#ffffff',
                    colorText: '#424770',
                    colorDanger: '#df1b41',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    spacingUnit: '4px',
                    borderRadius: '8px',
                  }
                }
              }}
            > */}
              <CheckoutForm resumeId={resumeId} />
            {/* </Elements> */}
          </CardContent>
        </Card>

        {/* Trust signals */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-8 text-gray-400 mb-4">
            <div className="text-sm">256-bit SSL encryption</div>
            <div className="text-sm">PCI compliant</div>
            <div className="text-sm">30-day money back guarantee</div>
          </div>
          <p className="text-xs text-gray-500">
            Your payment is processed securely by Stripe. We never store your payment information.
          </p>
        </div>
      </main>
    </div>
  );
}