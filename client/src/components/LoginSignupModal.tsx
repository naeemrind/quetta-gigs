import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Zap, Users, Briefcase, ArrowRight, CheckCircle } from "lucide-react";

interface LoginSignupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobText?: string;
}

export default function LoginSignupModal({
  open,
  onOpenChange,
  jobText,
}: LoginSignupModalProps) {
  const [selectedRole, setSelectedRole] = useState<
    "customer" | "provider" | null
  >(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Zap className="text-primary" size={28} />
            Join QuettaGigs
          </DialogTitle>
          <DialogDescription>
            {jobText
              ? `Post your job: "${jobText.substring(0, 50)}..."`
              : "Choose your role to get started"}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="role" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="role">Choose Role</TabsTrigger>
            <TabsTrigger value="benefits">Why Join?</TabsTrigger>
          </TabsList>

          {/* Role Selection Tab */}
          <TabsContent value="role" className="space-y-4 mt-4">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Customer Card */}
              <Card
                className={`p-6 cursor-pointer transition-all border-2 ${
                  selectedRole === "customer"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary"
                }`}
                onClick={() => setSelectedRole("customer")}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Briefcase
                      className="text-blue-600 dark:text-blue-400"
                      size={24}
                    />
                  </div>
                  {selectedRole === "customer" && (
                    <CheckCircle className="text-primary" size={20} />
                  )}
                </div>
                <h3 className="text-lg font-bold mb-2">I'm a Customer</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Post jobs and hire skilled service providers
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Post unlimited jobs
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Chat with providers
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Track job progress
                  </li>
                </ul>
              </Card>

              {/* Provider Card */}
              <Card
                className={`p-6 cursor-pointer transition-all border-2 ${
                  selectedRole === "provider"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary"
                }`}
                onClick={() => setSelectedRole("provider")}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <Users
                      className="text-green-600 dark:text-green-400"
                      size={24}
                    />
                  </div>
                  {selectedRole === "provider" && (
                    <CheckCircle className="text-primary" size={20} />
                  )}
                </div>
                <h3 className="text-lg font-bold mb-2">
                  I'm a Service Provider
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Offer your services and earn money
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Create service listings
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Get job opportunities
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Build your reputation
                  </li>
                </ul>
              </Card>
            </div>

            {/* Sign Up Button */}
            {selectedRole && (
              <div className="pt-4">
                <a href={"/auth"}>
                  <Button
                    size="lg"
                    className="w-full flex items-center justify-center gap-2"
                  >
                    Sign Up as{" "}
                    {selectedRole === "customer"
                      ? "Customer"
                      : "Service Provider"}
                    <ArrowRight size={18} />
                  </Button>
                </a>
                <p className="text-xs text-center text-muted-foreground mt-3">
                  Already have an account?{" "}
                  <a href={"/auth"} className="text-primary hover:underline">
                    Sign In
                  </a>
                </p>
              </div>
            )}
          </TabsContent>

          {/* Benefits Tab */}
          <TabsContent value="benefits" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle className="text-primary" size={18} />
                </div>
                <div>
                  <h4 className="font-semibold">Fast & Easy</h4>
                  <p className="text-sm text-muted-foreground">
                    Post jobs or create services in minutes using our simple
                    templates
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle className="text-primary" size={18} />
                </div>
                <div>
                  <h4 className="font-semibold">Secure & Trusted</h4>
                  <p className="text-sm text-muted-foreground">
                    All transactions are secure with verified user profiles and
                    reviews
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle className="text-primary" size={18} />
                </div>
                <div>
                  <h4 className="font-semibold">Real-time Communication</h4>
                  <p className="text-sm text-muted-foreground">
                    Chat instantly with customers or providers to discuss
                    details
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle className="text-primary" size={18} />
                </div>
                <div>
                  <h4 className="font-semibold">Quality Assurance</h4>
                  <p className="text-sm text-muted-foreground">
                    Rating and review system ensures quality work and fair
                    pricing
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <a href={"/auth"}>
                <Button
                  size="lg"
                  className="w-full flex items-center justify-center gap-2"
                >
                  Get Started Now
                  <ArrowRight size={18} />
                </Button>
              </a>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
