import { Check, Shield, Info, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

interface PaymentSectionProps {
  resumeId: number;
  onPaymentSuccess: () => void;
}

export default function PaymentSection({ resumeId, onPaymentSuccess }: PaymentSectionProps) {
  const [, setLocation] = useLocation();

  const handlePayment = () => {
    setLocation(`/checkout/${resumeId}`);
  };

  return (
    <section className="mb-12">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Get Your Complete Analysis Report</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Unlock detailed insights, personalized suggestions, and a downloadable PDF report to perfect your resume.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Single Report */}
            <Card className="border border-gray-200 relative">
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Single Analysis</h3>
                <div className="text-3xl font-bold text-gray-900 mb-1">$4.99</div>
                <p className="text-gray-600 mb-6">One-time report</p>
                <ul className="space-y-3 text-sm text-gray-600 mb-6">
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Complete analysis report</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Downloadable PDF report</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>ATS keyword suggestions</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Detailed improvement tips</span>
                  </li>
                </ul>
                <Button onClick={handlePayment} className="w-full bg-primary text-white hover:bg-primary/90">
                  Get Report Now
                </Button>
              </CardContent>
            </Card>

            {/* Monthly Plan */}
            <Card className="border border-primary relative bg-primary/5">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary text-white px-4 py-1 rounded-full text-sm font-medium">Most Popular</span>
              </div>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Monthly Pro</h3>
                <div className="text-3xl font-bold text-gray-900 mb-1">$19.99</div>
                <p className="text-gray-600 mb-6">Per month</p>
                <ul className="space-y-3 text-sm text-gray-600 mb-6">
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Unlimited analyses</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Priority AI suggestions</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Resume templates</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Email support</span>
                  </li>
                </ul>
                <Button className="w-full bg-primary text-white hover:bg-primary/90">
                  Start Free Trial
                </Button>
              </CardContent>
            </Card>

            {/* Enterprise */}
            <Card className="border border-gray-200">
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Enterprise</h3>
                <div className="text-3xl font-bold text-gray-900 mb-1">Custom</div>
                <p className="text-gray-600 mb-6">For teams</p>
                <ul className="space-y-3 text-sm text-gray-600 mb-6">
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Bulk processing</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Custom integrations</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Dedicated support</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>Analytics dashboard</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/10">
                  Contact Sales
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Payment Security */}
          <div className="text-center">
            <div className="flex items-center justify-center space-x-6 text-gray-500 mb-4">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span className="text-sm">Secure Payment</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5" />
                <span className="text-sm">30-Day Guarantee</span>
              </div>
              <div className="flex items-center space-x-2">
                <Info className="w-5 h-5" />
                <span className="text-sm">24/7 Support</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">Powered by Stripe • No hidden fees • Cancel anytime</p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
