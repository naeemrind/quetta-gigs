import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Zap,
  Star,
  ChevronRight,
  Wrench,
  Users,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Briefcase,
  MessageSquare,
  LogIn,
  UserPlus,
  Quote,
  ShieldCheck,
  Fan,
  Paintbrush,
  Hammer,
  Sparkles,
  BookOpen,
  LayoutGrid,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { CATEGORIES } from "@shared/constants";
import { Link } from "wouter";
import ThemeToggle from "@/components/ThemeToggle";
import JobPostingInput from "@/components/JobPostingInput";
import AuthModal from "@/components/AuthModal";

export default function Home() {
  const { user, isAuthenticated, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const { data: services } = trpc.services.list.useQuery({});

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  const openSignIn = () => {
    setAuthTab("signin");
    setShowAuth(true);
  };

  const openSignUp = () => {
    setAuthTab("signup");
    setShowAuth(true);
  };

  const handleJobInputFocus = () => {
    if (!isAuthenticated) openSignUp();
  };

  const handlePostJob = (text: string) => {
    if (isAuthenticated) {
      if (user?.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = `/customer-dashboard?jobText=${encodeURIComponent(text)}`;
      }
    } else {
      openSignUp();
    }
  };

  const testimonials = [
    {
      id: 1,
      name: "Ahmed Khan",
      role: "Homeowner, Quetta",
      text: "Found an excellent electrician within hours. The service was professional and affordable. Highly recommended!",
      rating: 5,
      avatar: <UserCircle2 size={48} className="text-primary/80" />,
    },
    {
      id: 2,
      name: "Fatima Ali",
      role: "Business Owner, Quetta",
      text: "Got my office painted beautifully. The provider was punctual, skilled, and the price was very reasonable.",
      rating: 5,
      avatar: <UserCircle2 size={48} className="text-primary/80" />,
    },
    {
      id: 3,
      name: "Hassan Malik",
      role: "Homeowner, Quetta",
      text: "Needed urgent plumbing repair. Found a qualified provider immediately. Great experience!",
      rating: 5,
      avatar: <UserCircle2 size={48} className="text-primary/80" />,
    },
    {
      id: 4,
      name: "Aisha Raza",
      role: "Student, Quetta",
      text: "Got tutoring help for my exams. The tutor was very knowledgeable and helped me improve my grades.",
      rating: 5,
      avatar: <UserCircle2 size={48} className="text-primary/80" />,
    },
  ];

  const getCategoryIcon = (value: string) => {
    switch (value) {
      case "Plumbing":
        return <Wrench size={36} />;
      case "Electrical":
        return <Zap size={36} />;
      case "AC Repair":
        return <Fan size={36} />;
      case "Painting":
        return <Paintbrush size={36} />;
      case "Carpentry":
        return <Hammer size={36} />;
      case "Cleaning":
        return <Sparkles size={36} />;
      case "Tutoring":
        return <BookOpen size={36} />;
      default:
        return <LayoutGrid size={36} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navigation ──────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="text-primary" size={28} />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              QuettaGigs
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <Link href="/services">
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex items-center gap-2"
              >
                <Briefcase size={18} />
                <span className="hidden md:inline">Services</span>
              </Button>
            </Link>
            <Link href="/jobs">
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex items-center gap-2"
              >
                <TrendingUp size={18} />
                <span className="hidden md:inline">Jobs</span>
              </Button>
            </Link>

            <ThemeToggle />

            {isAuthenticated ? (
              <Link
                href={
                  user?.role === "admin"
                    ? "/admin"
                    : user?.userRole === "provider"
                      ? "/provider-dashboard"
                      : "/customer-dashboard"
                }
              >
                <Button size="sm" className="flex items-center gap-2">
                  <Users size={18} />
                  <span className="hidden sm:inline">Dashboard</span>
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={openSignIn}
                  className="flex items-center gap-2 font-semibold border-primary text-primary hover:bg-primary/10"
                >
                  <LogIn size={18} />
                  <span className="hidden sm:inline">Sign In</span>
                </Button>
                <Button
                  size="sm"
                  onClick={openSignUp}
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90 font-semibold"
                >
                  <UserPlus size={18} />
                  <span className="hidden sm:inline">Sign Up</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ────────────────────────────────────── */}
      <section className="relative py-16 md:py-28 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-blue-600/10 dark:from-primary/5 dark:to-blue-600/5 -z-10" />

        <div className="absolute top-[-10%] left-[-5%] w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-10 md:mb-16">
            <Badge
              variant="outline"
              className="mb-4 px-4 py-1 rounded-full border-primary/30 text-primary bg-primary/5"
            >
              🚀 Quetta's #1 Local Service Marketplace
            </Badge>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight tracking-tight">
              Get Your Work Done{" "}
              <span className="text-primary italic">Instantly</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Connecting the best local skilled professionals with people who
              need things done. From plumbing to tutoring, find everything you
              need in Quetta.
            </p>
          </div>

          <div className="max-w-3xl mx-auto mb-16">
            <JobPostingInput
              isAuthenticated={isAuthenticated}
              onFocus={handleJobInputFocus}
              onPostClick={handlePostJob}
            />
            <div className="mt-4 flex flex-wrap justify-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle size={14} className="text-primary" /> Verified Pros
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle size={14} className="text-primary" /> Fair Pricing
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle size={14} className="text-primary" /> Fast Response
              </span>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
              <Button
                size="lg"
                onClick={openSignUp}
                className="flex items-center gap-2 px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-primary/20 transition-all"
              >
                <Zap size={20} />
                Post a Job Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  setAuthTab("signup");
                  setShowAuth(true);
                }}
                className="flex items-center gap-2 px-8 py-6 text-lg rounded-full border-primary/30 hover:bg-primary/5 transition-all"
              >
                Become a Service Provider
                <ChevronRight size={20} />
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border">
              <div className="text-4xl md:text-5xl font-black text-primary mb-2">
                500+
              </div>
              <p className="text-sm md:text-base text-muted-foreground flex items-center justify-center gap-2">
                <Users size={18} className="text-primary/60" /> Experts
                Available
              </p>
            </div>
            <div className="text-center p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border">
              <div className="text-4xl md:text-5xl font-black text-primary mb-2">
                1k+
              </div>
              <p className="text-sm md:text-base text-muted-foreground flex items-center justify-center gap-2">
                <Briefcase size={18} className="text-primary/60" /> Jobs
                Completed
              </p>
            </div>
            <div className="text-center p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border">
              <div className="text-4xl md:text-5xl font-black text-primary mb-2">
                4.9★
              </div>
              <p className="text-sm md:text-base text-muted-foreground flex items-center justify-center gap-2">
                <Star size={18} className="text-primary/60 fill-primary/60" />{" "}
                Average Rating
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────── */}
      <section className="py-20 md:py-32 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 flex items-center justify-center gap-3">
              <ShieldCheck className="text-primary" size={40} />
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple, secure, and transparent. Get started in 3 easy steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: 1,
                title: "Post Your Need",
                description:
                  "Describe what you need done—whether it's fixing a leak or learning a language. It takes less than a minute.",
                icon: <Briefcase className="text-primary" size={32} />,
                color: "bg-blue-500/10",
              },
              {
                step: 2,
                title: "Get Expert Bids",
                description:
                  "Receive proposals from qualified local providers. Compare their ratings, portfolios, and prices.",
                icon: <MessageSquare className="text-primary" size={32} />,
                color: "bg-orange-500/10",
              },
              {
                step: 3,
                title: "Get It Done",
                description:
                  "Hire the best professional for the job, track progress, and pay securely once the work is complete.",
                icon: <CheckCircle className="text-primary" size={32} />,
                color: "bg-green-500/10",
              },
            ].map(item => (
              <Card
                key={item.step}
                className="p-8 text-center group hover:shadow-xl transition-all duration-300 border-border hover:border-primary/50"
              >
                <div
                  className={`mb-6 flex items-center justify-center w-16 h-16 mx-auto rounded-2xl ${item.color} group-hover:scale-110 transition-transform`}
                >
                  {item.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3 flex items-center justify-center gap-3">
                  <span className="inline-flex items-center justify-center bg-primary text-primary-foreground rounded-full w-8 h-8 text-sm font-black">
                    {item.step}
                  </span>
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────────── */}
      <section className="py-20 md:py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Trusted by Quetta
            </h2>
            <p className="text-lg text-muted-foreground">
              Real stories from our local community
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map(t => (
              <Card
                key={t.id}
                className="p-8 hover:shadow-lg transition-shadow border-border relative overflow-hidden group"
              >
                <Quote className="absolute -top-2 -left-2 text-primary/5 w-24 h-24 -rotate-12" />
                <div className="flex items-start gap-4 relative z-10">
                  <div className="shrink-0">{t.avatar}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1 mb-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className="fill-yellow-400 text-yellow-400"
                        />
                      ))}
                    </div>
                    <h3 className="font-bold text-lg">{t.name}</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      {t.role}
                    </p>
                    <p className="text-muted-foreground italic leading-relaxed">
                      "{t.text}"
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────── */}
      <section className="py-20 md:py-32 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Browse by Category
            </h2>
            <p className="text-lg text-muted-foreground">
              Whatever you need, we have a professional for it
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIES.map(category => (
              <Link
                key={category.value}
                href={`/services?category=${category.value}`}
              >
                <Card className="p-6 text-center hover:shadow-lg hover:border-primary transition-all cursor-pointer group bg-card h-full flex flex-col items-center justify-center">
                  <div className="mb-4 text-primary/80 group-hover:text-primary group-hover:scale-110 transition-all duration-300">
                    {getCategoryIcon(category.value)}
                  </div>
                  <h3 className="font-bold group-hover:text-primary transition-colors">
                    {category.label}
                  </h3>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Services ───────────────────────────────── */}
      {services && services.length > 0 && (
        <section className="py-20 md:py-32 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div className="text-left">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">
                  Featured Services
                </h2>
                <p className="text-lg text-muted-foreground">
                  Top-rated professionals ready to help you today
                </p>
              </div>
              <Link href="/services">
                <Button
                  size="lg"
                  variant="outline"
                  className="flex items-center gap-2 group"
                >
                  View All Services
                  <ArrowRight
                    size={20}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {services.slice(0, 3).map((service: any) => (
                <Link
                  key={String(service._id)}
                  href={`/service-detail/${String(service._id)}`}
                >
                  <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer h-full flex flex-col border-border group">
                    <div className="bg-gradient-to-br from-primary/20 to-blue-600/20 h-48 flex items-center justify-center relative overflow-hidden">
                      <Briefcase
                        size={60}
                        className="text-primary opacity-40 group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-white/90 text-slate-900 backdrop-blur-sm border-none shadow-sm">
                          {service.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors line-clamp-1">
                        {service.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-6 line-clamp-2 leading-relaxed">
                        {service.description}
                      </p>
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-bold text-slate-900">4.8</span>
                        </div>
                        <span className="font-black text-primary text-lg">
                          PKR {(service.price / 100).toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Bottom CTA ──────────────────────────────────────── */}
      {!isAuthenticated && (
        <section className="py-20 md:py-32 px-4 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
          </div>

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
              Ready to Get Things Done?
            </h2>
            <p className="text-xl mb-10 opacity-90 max-w-2xl mx-auto leading-relaxed">
              Join thousands of satisfied customers and skilled providers in
              Quetta. Your next project starts here.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                onClick={openSignUp}
                className="flex items-center gap-2 px-8 py-7 text-xl rounded-full shadow-xl hover:scale-105 transition-transform"
              >
                <Zap size={24} />
                Post Your First Job
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={openSignUp}
                className="flex items-center gap-2 px-8 py-7 text-xl rounded-full border-white text-white hover:bg-white/10 transition-all"
              >
                Become a Provider
                <ChevronRight size={24} />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ── Auth Modal ──────────────────────────────────────── */}
      <AuthModal
        open={showAuth}
        onOpenChange={setShowAuth}
        defaultTab={authTab}
        key={authTab}
      />
    </div>
  );
}
