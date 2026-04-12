import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wrench, Mail, Loader2, Users, Briefcase } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";

export default function Auth() {
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [activeTab, setActiveTab] = useState<string>("signin");

  // Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // FIXED: Handle success redirect based on full user object (admin check first)
  const handleSuccessRedirect = (user: { userRole: string; role: string }) => {
    if (user.role === "admin") {
      window.location.href = "/admin";
      return;
    }
    window.location.href =
      user.userRole === "customer"
        ? "/customer-dashboard"
        : "/provider-dashboard";
  };

  // tRPC Mutations
  const loginEmail = trpc.auth.loginEmail.useMutation({
    onSuccess: data => handleSuccessRedirect(data.user),
    onError: err => toast.error(err.message),
  });

  const registerEmail = trpc.auth.registerEmail.useMutation({
    onSuccess: data => {
      toast.success(
        data.message ||
          "Registration successful! Please check your email to verify your account."
      );
      setActiveTab("signin");
      setPassword("");
    },
    onError: err => toast.error(err.message),
  });

  const loginGoogle = trpc.auth.loginGoogle.useMutation({
    onSuccess: data => handleSuccessRedirect(data.user),
    onError: err => toast.error(err.message),
  });

  // Handlers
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
    if (credentialResponse.credential) {
      loginGoogle.mutate({
        credential: credentialResponse.credential,
        userRole: role,
      });
    }
  };

  const isLoading =
    loginEmail.isPending || registerEmail.isPending || loginGoogle.isPending;

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      {/* Subtle background gradient to keep the aetheric look in both themes */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-primary/10 via-background to-blue-600/10" />

      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Wrench className="text-primary" size={32} />
            <span className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              QuettaGigs
            </span>
          </div>
          <p className="text-muted-foreground">
            {activeTab === "signin"
              ? "Welcome back! Please enter your details."
              : "Join the community and start earning or hiring."}
          </p>
        </div>

        <Card className="p-6 shadow-xl border-border bg-card/80 backdrop-blur-sm">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Create Account</TabsTrigger>
            </TabsList>

            {/* SIGN IN TAB */}
            <TabsContent value="signin">
              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-foreground">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-foreground">
                    Password
                  </label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {loginEmail.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={18} />
                  ) : (
                    <Mail className="mr-2" size={18} />
                  )}
                  Sign In with Email
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error("Google Login Failed")}
                />
              </div>
            </TabsContent>

            {/* SIGN UP TAB */}
            <TabsContent value="signup">
              {/* Role Selection for Sign Up */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div
                  onClick={() => setRole("customer")}
                  className={`border rounded-lg p-3 cursor-pointer text-center transition-all ${
                    role === "customer"
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border hover:border-primary/50 text-muted-foreground"
                  }`}
                >
                  <Users className="mx-auto mb-1" size={20} />
                  <span className="text-sm font-medium">Customer</span>
                </div>
                <div
                  onClick={() => setRole("provider")}
                  className={`border rounded-lg p-3 cursor-pointer text-center transition-all ${
                    role === "provider"
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border hover:border-primary/50 text-muted-foreground"
                  }`}
                >
                  <Briefcase className="mx-auto mb-1" size={20} />
                  <span className="text-sm font-medium">Provider</span>
                </div>
              </div>

              <form onSubmit={handleEmailSignUp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-foreground">
                    Full Name
                  </label>
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-foreground">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-foreground">
                    Password
                  </label>
                  <Input
                    type="password"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="bg-background"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {registerEmail.isPending ? (
                    <Loader2 className="animate-spin mr-2" size={18} />
                  ) : (
                    <Mail className="mr-2" size={18} />
                  )}
                  Create Account
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or sign up with
                  </span>
                </div>
              </div>

              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error("Google Sign Up Failed")}
                />
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
