import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";
import {
  Loader2,
  Mail,
  Wrench,
  Briefcase,
  Users,
  Eye,
  EyeOff,
} from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which tab to open first */
  defaultTab?: "signin" | "signup";
  /** Called after successful auth so the parent can update */
  onSuccess?: (userRole: string) => void;
}

export default function AuthModal({
  open,
  onOpenChange,
  defaultTab = "signin",
  onSuccess,
}: AuthModalProps) {
  const [tab, setTab] = useState<"signin" | "signup">(defaultTab);
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Updated redirect logic to handle Admin role
  const handleSuccess = (user: { userRole: string; role: string }) => {
    onOpenChange(false);

    if (onSuccess) {
      onSuccess(user.userRole);
    } else {
      // 1. Priority check: Is this an admin?
      if (user.role === "admin") {
        window.location.href = "/admin";
        return;
      }
      // 2. Otherwise, redirect based on userRole
      window.location.href =
        user.userRole === "customer"
          ? "/customer-dashboard"
          : "/provider-dashboard";
    }
  };

  const loginEmail = trpc.auth.loginEmail.useMutation({
    onSuccess: data => handleSuccess(data.user),
    onError: err => toast.error(err.message),
  });

  const registerEmail = trpc.auth.registerEmail.useMutation({
    onSuccess: data => {
      toast.success(
        data.message ||
          "Registration successful! Please check your email to verify your account."
      );
      setTab("signin");
      setPassword("");
    },
    onError: err => toast.error(err.message),
  });

  const loginGoogle = trpc.auth.loginGoogle.useMutation({
    onSuccess: data => handleSuccess(data.user),
    onError: err => toast.error(err.message),
  });

  const isLoading =
    loginEmail.isPending || registerEmail.isPending || loginGoogle.isPending;

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Please fill all fields");
    loginEmail.mutate({ email, password });
  };

  const handleEmailSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password)
      return toast.error("Please fill all fields");
    if (password.length < 6)
      return toast.error("Password must be at least 6 characters");
    registerEmail.mutate({ name, email, password, userRole: role });
  };

  const handleGoogleSuccess = (credentialResponse: { credential?: string }) => {
    if (!credentialResponse.credential) return;
    loginGoogle.mutate({
      credential: credentialResponse.credential,
      userRole: role,
    });
  };

  const switchTab = (t: "signin" | "signup") => {
    setTab(t);
    setEmail("");
    setPassword("");
    setName("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm p-0 overflow-hidden gap-0">
        {/* Header */}
        <div className="px-8 pt-8 pb-6 text-center border-b border-border">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Wrench className="text-primary" size={22} />
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              QuettaGigs
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {tab === "signin"
              ? "Welcome back! Sign in to continue."
              : "Create your free account."}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-border">
          <button
            onClick={() => switchTab("signin")}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              tab === "signin"
                ? "text-primary border-b-2 border-primary bg-primary/5"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => switchTab("signup")}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              tab === "signup"
                ? "text-primary border-b-2 border-primary bg-primary/5"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="px-8 py-6 space-y-4">
          {/* Role picker — only for sign up */}
          {tab === "signup" && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("customer")}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                  role === "customer"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                <Briefcase size={18} />
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("provider")}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                  role === "provider"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                <Users size={18} />
                Provider
              </button>
            </div>
          )}

          {/* Google button */}
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error("Google login failed")}
              text={tab === "signin" ? "signin_with" : "signup_with"}
              width="280"
            />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-3 text-muted-foreground uppercase tracking-wide">
                or with email
              </span>
            </div>
          </div>

          {/* Email form */}
          <form
            onSubmit={tab === "signin" ? handleEmailSignIn : handleEmailSignUp}
            className="space-y-3"
          >
            {tab === "signup" && (
              <Input
                placeholder="Full name"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={isLoading}
                required
              />
            )}
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={
                  tab === "signup" ? "Password (min. 6 chars)" : "Password"
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={isLoading}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="animate-spin mr-2" size={16} />
              ) : (
                <Mail className="mr-2" size={16} />
              )}
              {tab === "signin" ? "Sign In with Email" : "Create Account"}
            </Button>
          </form>

          {/* Footer switch */}
          <p className="text-center text-xs text-muted-foreground pt-1">
            {tab === "signin" ? (
              <>
                No account?{" "}
                <button
                  onClick={() => switchTab("signup")}
                  className="text-primary font-semibold hover:underline"
                >
                  Sign up free
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => switchTab("signin")}
                  className="text-primary font-semibold hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
