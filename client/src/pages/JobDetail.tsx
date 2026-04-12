// client/src/pages/JobDetail.tsx
import { useParams, useLocation, Link } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { JOB_STATUSES } from "@shared/constants";
import { getLoginUrl } from "@/const";
import {
  Loader2,
  MapPin,
  Banknote,
  User,
  Wrench,
  Home,
  Briefcase,
  Search,
  LogOut,
  ChevronDown,
  LogIn,
  UserPlus,
  Clock,
  ArrowLeft,
  FileText,
  Send,
  CheckCircle,
  MessageCircle,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";

export default function JobDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const jobId = id || "";

  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [proposedPrice, setProposedPrice] = useState("");
  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState<string>("");

  const {
    data: jobData,
    isLoading,
    refetch,
  } = trpc.jobs.getDetail.useQuery({ id: jobId }, { enabled: !!jobId });

  // Set initial selected image when data loads
  useEffect(() => {
    if (jobData?.job?.images && jobData.job.images.length > 0) {
      setSelectedImage(jobData.job.images[0]);
    }
  }, [jobData]);

  const applyMutation = trpc.jobs.applyToJob.useMutation({
    onSuccess: () => {
      toast.success("Proposal submitted successfully!");
      setShowApplyDialog(false);
      setProposedPrice("");
      setMessage("");
      refetch(); // Refresh to show "Already applied"
    },
    onError: error => {
      toast.error(error.message || "Failed to submit proposal");
    },
  });

  const hireMutation = trpc.jobs.hireProvider.useMutation({
    onSuccess: () => {
      toast.success("Provider hired successfully!");
      refetch();
    },
    onError: error => {
      toast.error(error.message || "Failed to hire provider");
    },
  });

  const handleApply = async () => {
    if (!jobId) return;
    if (!message.trim()) {
      toast.error("Please provide a cover letter/message.");
      return;
    }
    applyMutation.mutate({
      jobId,
      proposedPrice: proposedPrice ? parseFloat(proposedPrice) : undefined,
      message: message.trim(),
    });
  };

  const handleHire = (applicationId: string) => {
    if (!jobId) return;
    hireMutation.mutate({
      jobId,
      applicationId,
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
      </div>
    );
  }

  if (!jobData || !jobData.job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Briefcase className="w-16 h-16 text-muted-foreground/50 mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Job Not Found
        </h2>
        <p className="text-muted-foreground mb-6">
          The job you are looking for does not exist or was removed.
        </p>
        <Link href="/jobs">
          <Button className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Jobs
          </Button>
        </Link>
      </div>
    );
  }

  const { job, applications } = jobData;

  // Role checks
  const isJobOwner =
    isAuthenticated && String(user?._id) === String(job.customerId);
  const isProvider = isAuthenticated && (user as any)?.userRole === "provider";
  const hasApplied =
    isAuthenticated &&
    applications.some(app => String(app.providerId) === String(user?._id));

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top Navigation Bar ─────────────────────────────── */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors flex items-center gap-2">
              <Wrench className="text-primary" size={28} />
              QuettaGigs
            </h1>
          </Link>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-1 mr-4">
              <Link href="/">
                <a className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors">
                  <Home size={15} />
                  Home
                </a>
              </Link>
              <Link href="/jobs">
                <a className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors">
                  <Briefcase size={15} />
                  Browse Jobs
                </a>
              </Link>
              <Link href="/services">
                <a className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors">
                  <Search size={15} />
                  Find Services
                </a>
              </Link>
            </nav>

            <ThemeToggle />

            {!isAuthenticated ? (
              <div className="flex items-center gap-2">
                <a href={getLoginUrl()}>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex items-center gap-2"
                  >
                    <LogIn size={18} />
                    Sign In
                  </Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button size="sm" className="flex items-center gap-2">
                    <UserPlus size={18} />
                    Sign Up
                  </Button>
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <NotificationBell />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-accent transition-colors border border-transparent hover:border-border">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                          {userInitials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate text-foreground">
                        {user?.name || "Account"}
                      </span>
                      <ChevronDown
                        size={14}
                        className="text-muted-foreground"
                      />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-3 py-2">
                      <p className="text-sm font-medium truncate text-foreground">
                        {user?.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user?.email}
                      </p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link
                        href={
                          user?.role === "admin"
                            ? "/admin"
                            : (user as any)?.userRole === "provider"
                              ? "/provider-dashboard"
                              : "/customer-dashboard"
                        }
                      >
                        <a className="flex items-center gap-2 w-full cursor-pointer">
                          <Briefcase size={14} />
                          My Dashboard
                        </a>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer text-destructive focus:text-destructive"
                    >
                      <LogOut size={14} className="mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Page Content ────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/jobs">
          <Button
            variant="ghost"
            className="mb-6 gap-2 text-muted-foreground hover:text-foreground pl-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Job Search
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Left Column: Job Details ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            {job.images && job.images.length > 0 && (
              <Card className="overflow-hidden border-border shadow-sm p-1 bg-card">
                <div className="aspect-video bg-muted rounded-md overflow-hidden relative flex items-center justify-center">
                  <img
                    src={selectedImage}
                    alt={job.title}
                    className="object-contain w-full h-full max-h-[500px]"
                  />
                </div>

                {job.images.length > 1 && (
                  <div className="flex gap-2 p-2 overflow-x-auto">
                    {job.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(img)}
                        className={`relative w-20 h-20 shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                          selectedImage === img
                            ? "border-primary opacity-100"
                            : "border-transparent opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`Thumbnail ${idx}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            )}

            <Card className="p-6 sm:p-8 border-border bg-card shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 leading-tight">
                    {job.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <Badge
                      variant="outline"
                      className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                    >
                      {job.category}
                    </Badge>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Posted {formatDate(job.createdAt)}
                    </span>
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </span>
                    )}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={`text-sm px-3 py-1 ${
                    job.status === "completed"
                      ? "bg-secondary text-secondary-foreground border-border"
                      : job.status === "in-progress"
                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                        : job.status === "cancelled"
                          ? "bg-destructive/10 text-destructive border-destructive/20"
                          : "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                  }`}
                >
                  {JOB_STATUSES[job.status as keyof typeof JOB_STATUSES]?.label}
                </Badge>
              </div>

              <div className="py-6 border-y border-border mb-6">
                <h3 className="text-lg font-semibold mb-3 text-foreground">
                  Job Description
                </h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {job.description}
                </p>
              </div>

              {/* Owner View: List of Applicants */}
              {isJobOwner && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-foreground">
                    <FileText className="w-5 h-5 text-primary" />
                    Proposals Received ({applications.length})
                  </h3>

                  {applications.length > 0 ? (
                    <div className="space-y-4">
                      {applications.map(app => (
                        <Card
                          key={String(app._id)}
                          className="p-5 border-border bg-card shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <Link href={`/profile/${app.providerId}`}>
                                  <p className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer inline-block">
                                    Provider Profile ↗
                                  </p>
                                </Link>
                                <p className="text-xs text-muted-foreground">
                                  Applied {formatDate(app.createdAt)}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge
                                variant="outline"
                                className={
                                  app.status === "accepted"
                                    ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                                    : app.status === "rejected"
                                      ? "bg-destructive/10 text-destructive border-destructive/20"
                                      : "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20"
                                }
                              >
                                {app.status.toUpperCase()}
                              </Badge>
                              {app.proposedPrice && (
                                <span className="font-bold text-primary">
                                  PKR {(app.proposedPrice / 100).toFixed(0)}
                                </span>
                              )}
                            </div>
                          </div>

                          {app.message && (
                            <div className="bg-muted/50 p-3 rounded-md border border-border/50 text-sm text-foreground/80 italic mt-2">
                              "{app.message}"
                            </div>
                          )}

                          {/* Quick Actions for the Customer */}
                          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border/50">
                            <Link href={`/chat/${app.providerId}`}>
                              <Button
                                size="sm"
                                variant="secondary"
                                className="gap-2"
                              >
                                <MessageCircle className="w-4 h-4" />
                                Message Provider
                              </Button>
                            </Link>

                            {job.status === "open" &&
                              app.status === "pending" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleHire(String(app._id))}
                                  disabled={hireMutation.isPending}
                                  className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                                >
                                  {hireMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Check className="w-4 h-4" />
                                  )}
                                  Hire Provider
                                </Button>
                              )}
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-muted/30 border border-dashed border-border rounded-lg p-8 text-center text-muted-foreground">
                      No proposals received yet. Providers will appear here once
                      they apply.
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* ── Right Column: Action Card ── */}
          <div className="lg:col-span-1">
            <Card className="p-6 border-border bg-card shadow-sm sticky top-24">
              <div className="mb-6 pb-6 border-b border-border">
                <p className="text-sm text-muted-foreground font-medium mb-1">
                  Customer's Budget
                </p>
                <div className="flex items-center gap-2 text-3xl font-bold text-foreground">
                  <Banknote className="w-8 h-8 text-primary" />
                  {job.budget === 0
                    ? "Negotiable"
                    : `PKR ${(job.budget / 100).toFixed(0)}`}
                </div>
              </div>

              {/* Owner View Actions */}
              {isJobOwner ? (
                <div className="space-y-3">
                  <h3 className="font-semibold text-foreground mb-2">
                    Manage Your Job
                  </h3>
                  <Link href={`/jobs/${jobId}/edit`}>
                    <Button className="w-full" variant="outline">
                      Edit Job Details
                    </Button>
                  </Link>
                  {job.status === "open" && (
                    <Button className="w-full" variant="destructive">
                      Cancel Job
                    </Button>
                  )}
                </div>
              ) : /* Provider View Actions */
              isProvider ? (
                <div>
                  <h3 className="font-semibold text-foreground mb-3">
                    Interested in this job?
                  </h3>
                  {hasApplied ? (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-center">
                      <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">
                        Proposal Submitted
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-500 mt-1 mb-4">
                        The customer will review your application soon.
                      </p>
                      <Link href={`/chat/${job.customerId}`}>
                        <Button
                          variant="outline"
                          className="w-full gap-2 border-green-600/30 text-green-700 hover:bg-green-600/10"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Message Customer
                        </Button>
                      </Link>
                    </div>
                  ) : job.status === "open" ? (
                    <Button
                      className="w-full gap-2 py-6 text-base shadow-md"
                      onClick={() => setShowApplyDialog(true)}
                    >
                      <Send className="w-5 h-5" />
                      Submit a Proposal
                    </Button>
                  ) : (
                    <div className="bg-muted rounded-lg p-4 text-center border border-border">
                      <p className="text-sm text-muted-foreground font-medium">
                        This job is no longer accepting proposals.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Non-Authenticated View */
                <div className="text-center space-y-4">
                  <Briefcase className="w-12 h-12 text-muted-foreground/50 mx-auto" />
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Want to apply?
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Sign in as a service provider to submit a proposal for
                      this job.
                    </p>
                  </div>
                  <a href={getLoginUrl()} className="block">
                    <Button className="w-full gap-2">
                      <LogIn className="w-4 h-4" />
                      Sign In to Apply
                    </Button>
                  </a>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="bg-card border-t border-border mt-auto py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-2 font-semibold text-foreground">
            <Wrench className="w-4 h-4 text-primary" />
            QuettaGigs
          </div>
          <p>
            © {new Date().getFullYear()} QuettaGigs. Connecting local talent.
          </p>
        </div>
      </footer>

      {/* ── Apply Dialog ─────────────────────────────────── */}
      <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit a Proposal</DialogTitle>
            <DialogDescription>
              Introduce yourself and let the customer know why you are a great
              fit for this job.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Proposed Price (PKR){" "}
                <span className="text-muted-foreground font-normal ml-1">
                  - Optional
                </span>
              </label>
              <div className="relative">
                <Banknote className="absolute left-3 top-2.5 text-muted-foreground w-4 h-4" />
                <Input
                  type="number"
                  placeholder="e.g. 5000"
                  value={proposedPrice}
                  onChange={e => setProposedPrice(e.target.value)}
                  className="pl-9"
                  min="0"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Leave blank if you accept the customer's budget of{" "}
                {job.budget === 0
                  ? "Negotiable"
                  : `PKR ${(job.budget / 100).toFixed(0)}`}
                .
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Cover Letter *
              </label>
              <Textarea
                placeholder="Hi! I have 5 years of experience in plumbing and can fix this leak today..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowApplyDialog(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleApply}
                disabled={applyMutation.isPending}
              >
                {applyMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Proposal"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
