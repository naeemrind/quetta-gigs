import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Loader2, CreditCard, Check } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Payment() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [jobId, setJobId] = useState<string>("");
  const [providerId, setProviderId] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentStep, setPaymentStep] = useState(1);
  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  });

  const createPaymentMutation = trpc.payments.create.useMutation({
    onSuccess: () => {
      toast.success("Payment processed successfully!");
      setPaymentStep(3);
    },
    onError: (error: any) => {
      toast.error(error.message || "Payment failed");
    },
  });

  const handlePaymentSubmit = async () => {
    if (!jobId || !providerId || !amount) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!cardData.cardNumber || !cardData.expiryDate || !cardData.cvv) {
      toast.error("Please fill in card details");
      return;
    }

    createPaymentMutation.mutate({
      jobId,
      providerId,
      amount: parseFloat(amount),
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto max-w-2xl px-4">
        <h1 className="text-4xl font-bold mb-8">Payment</h1>

        <Card className="p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Job ID</label>
              <Input
                type="text"
                value={jobId}
                onChange={e => setJobId(e.target.value)}
                placeholder="Enter job ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Provider ID
              </label>
              <Input
                type="text"
                value={providerId}
                onChange={e => setProviderId(e.target.value)}
                placeholder="Enter provider ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Amount (PKR)
              </label>
              <Input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="e.g., 5000"
                step="100"
                min="0"
              />
            </div>

            <Button
              onClick={() => setShowPaymentDialog(true)}
              className="w-full gap-2"
              size="lg"
              disabled={!jobId || !providerId || !amount}
            >
              <CreditCard className="w-4 h-4" />
              Proceed to Payment
            </Button>
          </div>
        </Card>
      </div>

      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment - Step {paymentStep} of 3</DialogTitle>
            <DialogDescription>
              {paymentStep === 1 && "Confirm payment details"}
              {paymentStep === 2 && "Enter card information"}
              {paymentStep === 3 && "Payment successful"}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {paymentStep === 1 && (
              <div className="space-y-4">
                <Card className="p-4 bg-gray-50">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Job ID:</span>
                      <span className="font-semibold">#{jobId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Provider ID:</span>
                      <span className="font-semibold">#{providerId}</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between text-lg">
                      <span className="font-semibold">Total:</span>
                      <span className="font-bold text-orange-600">
                        PKR {parseFloat(amount || "0").toFixed(0)}
                      </span>
                    </div>
                  </div>
                </Card>

                <p className="text-xs text-gray-600">
                  This is a mocked payment for demonstration purposes. No real
                  charges will be made.
                </p>
              </div>
            )}

            {paymentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Cardholder Name
                  </label>
                  <Input
                    value={cardData.cardholderName}
                    onChange={e =>
                      setCardData(prev => ({
                        ...prev,
                        cardholderName: e.target.value,
                      }))
                    }
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Card Number
                  </label>
                  <Input
                    value={cardData.cardNumber}
                    onChange={e =>
                      setCardData(prev => ({
                        ...prev,
                        cardNumber: e.target.value,
                      }))
                    }
                    placeholder="4242 4242 4242 4242"
                    maxLength={19}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Expiry Date
                    </label>
                    <Input
                      value={cardData.expiryDate}
                      onChange={e =>
                        setCardData(prev => ({
                          ...prev,
                          expiryDate: e.target.value,
                        }))
                      }
                      placeholder="MM/YY"
                      maxLength={5}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      CVV
                    </label>
                    <Input
                      value={cardData.cvv}
                      onChange={e =>
                        setCardData(prev => ({ ...prev, cvv: e.target.value }))
                      }
                      placeholder="123"
                      maxLength={4}
                      type="password"
                    />
                  </div>
                </div>

                <p className="text-xs text-gray-600">
                  Test card: 4242 4242 4242 4242 | Any future date | Any 3-digit
                  CVV
                </p>
              </div>
            )}

            {paymentStep === 3 && (
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="bg-green-100 rounded-full p-4">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                <h3 className="text-xl font-bold">Payment Successful!</h3>
                <p className="text-gray-600">
                  Your payment of{" "}
                  <span className="font-bold text-orange-600">
                    PKR {parseFloat(amount || "0").toFixed(0)}
                  </span>{" "}
                  has been processed.
                </p>
                <Card className="p-4 bg-gray-50 text-left">
                  <p className="text-xs text-gray-600 mb-1">
                    Mock Payment Intent ID:
                  </p>
                  <p className="font-mono text-xs break-all">
                    pi_mock_{Date.now()}
                  </p>
                </Card>
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-between pt-4 border-t">
            {paymentStep < 3 && (
              <Button
                variant="outline"
                onClick={() => {
                  if (paymentStep > 1) {
                    setPaymentStep(paymentStep - 1);
                  } else {
                    setShowPaymentDialog(false);
                  }
                }}
              >
                {paymentStep === 1 ? "Cancel" : "Back"}
              </Button>
            )}

            {paymentStep === 1 && (
              <Button onClick={() => setPaymentStep(2)} className="ml-auto">
                Continue
              </Button>
            )}

            {paymentStep === 2 && (
              <Button
                onClick={handlePaymentSubmit}
                disabled={createPaymentMutation.isPending}
                className="ml-auto"
              >
                {createPaymentMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Pay Now"
                )}
              </Button>
            )}

            {paymentStep === 3 && (
              <Button
                onClick={() => {
                  setShowPaymentDialog(false);
                  setLocation(
                    (user as any)?.userRole === "provider"
                      ? "/provider-dashboard"
                      : "/customer-dashboard"
                  );
                }}
                className="ml-auto"
              >
                Done
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
