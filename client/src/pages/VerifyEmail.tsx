import { useEffect, useRef } from "react";
import { useSearch } from "wouter/use-browser-location";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

export default function VerifyEmail() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const token = searchParams.get("token");
  const [, setLocation] = useLocation();

  // Prevent strict mode double-firing on mount
  const hasRun = useRef(false);

  const verifyMutation = trpc.auth.verifyEmail.useMutation({
    onSuccess: data => {
      // Provide a short delay so the user can actually see the success state
      setTimeout(() => {
        if (data.user.userRole === "customer") {
          window.location.href = "/customer-dashboard";
        } else {
          window.location.href = "/provider-dashboard";
        }
      }, 2500);
    },
  });

  useEffect(() => {
    if (!token) return;
    if (hasRun.current) return;

    hasRun.current = true;
    verifyMutation.mutate({ token });
  }, [token]);

  // Handle missing token state
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md p-8 text-center shadow-xl border-0 bg-white">
          <CardContent className="pt-6">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-red-100 rounded-full">
                <XCircle className="w-12 h-12 text-red-500" />
              </div>
            </div>
            <h1 className="text-2xl font-bold mb-2 text-slate-900">
              Invalid Link
            </h1>
            <p className="text-slate-600 mb-8 leading-relaxed">
              No verification token was found in the link. This link may be
              broken or expired.
            </p>
            <Button
              onClick={() => setLocation("/auth")}
              className="w-full py-6 text-lg"
            >
              Return to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md p-8 text-center shadow-xl border-0 bg-white">
        <CardContent className="pt-6">
          {verifyMutation.isPending && (
            <div className="flex flex-col items-center animate-in fade-in duration-500">
              <div className="flex justify-center mb-6">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
              </div>
              <h1 className="text-2xl font-bold mb-2 text-slate-900">
                Verifying Email...
              </h1>
              <p className="text-slate-600 leading-relaxed">
                Please wait a moment while we secure your account.
              </p>
            </div>
          )}

          {verifyMutation.isSuccess && (
            <div className="flex flex-col items-center animate-in zoom-in-95 fade-in duration-500">
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-green-100 rounded-full">
                  <CheckCircle2 className="w-16 h-16 text-green-500" />
                </div>
              </div>
              <h1 className="text-2xl font-bold mb-2 text-green-700">
                Email Verified!
              </h1>
              <p className="text-slate-600 mb-8 leading-relaxed">
                Your account is now active. We are redirecting you to your
                dashboard...
              </p>
              <Button
                onClick={() => (window.location.href = "/")}
                className="w-full py-6 text-lg"
                variant="outline"
              >
                Click here if not redirected
              </Button>
            </div>
          )}

          {verifyMutation.isError && (
            <div className="flex flex-col items-center animate-in fade-in duration-500">
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-red-100 rounded-full">
                  <XCircle className="w-16 h-16 text-red-500" />
                </div>
              </div>
              <h1 className="text-2xl font-bold mb-2 text-red-700">
                Verification Failed
              </h1>
              <p className="text-slate-600 mb-8 leading-relaxed">
                {verifyMutation.error?.message ||
                  "The verification link is invalid or has already expired."}
              </p>
              <Button
                onClick={() => setLocation("/auth")}
                className="w-full py-6 text-lg"
              >
                Back to Login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
