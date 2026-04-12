// client/src/pages/ProviderDashboard.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { CATEGORIES } from "@shared/constants";
import { Link, useLocation } from "wouter";
import {
  Loader2,
  Plus,
  Check,
  MessageSquare,
  Image as ImageIcon,
  ChevronRight,
  Home,
  Briefcase,
  Search,
  Wrench,
  ChevronDown,
  LogOut,
  Trash2,
  AlertTriangle,
  User,
  MapPin,
  Clock,
  FileText,
  Settings,
  Star,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import ProviderOnboarding from "@/components/ProviderOnboarding";
import ImageUpload from "@/components/ui/ImageUpload";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";

export default function ProviderDashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showServiceWizard, setShowServiceWizard] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedJobForPhoto, setSelectedJobForPhoto] = useState<string | null>(
    null
  );
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const [serviceData, setServiceData] = useState<{
    title: string;
    description: string;
    category: string;
    price: string;
    priceType: string;
    deliveryTime: string;
    images: { url: string; publicId: string }[];
  }>({
    title: "",
    description: "",
    category: "",
    price: "",
    priceType: "fixed",
    deliveryTime: "Same day",
    images: [],
  });

  const [photoUrl, setPhotoUrl] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");

  // Data Fetching
  const { data: providerServices, refetch: refetchServices } =
    trpc.services.list.useQuery({
      providerId: user?._id ? String(user._id) : undefined,
    });
  const { data: jobs, refetch: refetchJobs } = trpc.jobs.list.useQuery({});
  const { data: myProposals } = trpc.jobs.myApplications.useQuery(undefined, {
    enabled: !!user?._id,
  });
  const { data: templates } = trpc.providerTemplates.list.useQuery({});
  const { data: profile } = trpc.provider.getProfile.useQuery({
    userId: user?._id ? String(user._id) : "",
  });

  // Mutations
  const createServiceMutation = trpc.services.create.useMutation();
  const addServiceImageMutation = trpc.services.addImage.useMutation();
  const addPhotoMutation = trpc.jobPhotos.add.useMutation({
    onSuccess: () => {
      toast.success("Work photo uploaded successfully!");
      setShowPhotoUpload(false);
      setPhotoUrl("");
      setPhotoCaption("");
      setSelectedJobForPhoto(null);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to upload photo");
    },
  });

  const deleteAccountMutation = trpc.auth.deleteAccount.useMutation({
    onSuccess: () => {
      toast.success("Account deleted successfully");
      window.location.href = "/";
    },
    onError: error => {
      toast.error(error.message || "Failed to delete account");
    },
  });

  const completeJobMutation = trpc.jobs.complete.useMutation({
    onSuccess: () => {
      toast.success("Job marked as complete!");
      refetchJobs();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to complete job");
    },
  });

  // Trigger onboarding if profile is incomplete
  useEffect(() => {
    if (user?.userRole === "provider" && profile && !profile.bio) {
      setShowOnboarding(true);
    }
  }, [profile, user]);

  const handleTemplateSelect = (template: any) => {
    setSelectedTemplate(String(template._id));
    setServiceData(prev => ({
      ...prev,
      title: template.title,
      description: template.description,
      category: template.category,
      price: (template.suggestedPrice / 100).toString(),
      priceType: template.priceType,
    }));
    setWizardStep(2);
  };

  const handleServiceSubmit = async () => {
    if (!serviceData.title || !serviceData.category || !serviceData.price) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const newService = await createServiceMutation.mutateAsync({
        title: serviceData.title,
        description: serviceData.description,
        category: serviceData.category,
        price: parseFloat(serviceData.price),
        priceType: serviceData.priceType as "fixed" | "hourly" | "negotiable",
        deliveryTime: serviceData.deliveryTime,
      });

      for (const img of serviceData.images) {
        await addServiceImageMutation.mutateAsync({
          serviceId: String(newService._id),
          imageUrl: img.url,
        });
      }

      toast.success("Gig published successfully!");
      setShowServiceWizard(false);
      setWizardStep(1);
      setServiceData({
        title: "",
        description: "",
        category: "",
        price: "",
        priceType: "fixed",
        deliveryTime: "Same day",
        images: [],
      });
      setSelectedTemplate(null);
      refetchServices();
    } catch (error: any) {
      toast.error(error.message || "Failed to create service");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhotoUpload = async () => {
    if (!photoUrl || !selectedJobForPhoto) {
      toast.error("Please provide a photo URL");
      return;
    }
    addPhotoMutation.mutate({
      jobId: selectedJobForPhoto,
      photoUrl,
      caption: photoCaption,
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const myHiredJobs =
    jobs?.filter(job => String(job.hiredProviderId) === String(user?._id)) ||
    [];

  const avgRating = profile?.averageRating
    ? (profile.averageRating / 10).toFixed(1)
    : "0";

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="min-h-screen bg-background">
      {/* ── Top Navigation Bar ─────────────────────────────── */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/">
              <a className="flex items-center gap-2 font-bold text-lg text-primary hover:opacity-80 transition-opacity">
                <Wrench size={20} />
                QuettaGigs
              </a>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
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
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NotificationBell />

            <Button
              size="sm"
              onClick={() => setShowServiceWizard(true)}
              className="hidden sm:flex"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Service
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-accent transition-colors">
                  <Avatar className="w-8 h-8">
                    {user?.profileImage && (
                      <AvatarImage
                        src={user.profileImage}
                        alt={user.name || "User"}
                      />
                    )}
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate text-foreground">
                    {user?.name || "Account"}
                  </span>
                  <ChevronDown size={14} className="text-muted-foreground" />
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
                  <Link href="/profile-settings">
                    <a className="flex items-center gap-2 w-full cursor-pointer">
                      <Settings size={14} />
                      Profile Settings
                    </a>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <a className="flex items-center gap-2 w-full cursor-pointer">
                      <Home size={14} />
                      Go to Homepage
                    </a>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/profile/${user?._id}`}>
                    <a className="flex items-center gap-2 w-full cursor-pointer">
                      <User size={14} />
                      View Public Profile
                    </a>
                  </Link>
                </DropdownMenuItem>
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
                <DropdownMenuItem
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <Trash2 size={14} className="mr-2" />
                  Delete Account
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="md:hidden border-t border-border px-4 py-2 flex gap-1 overflow-x-auto bg-card">
          <Link href="/">
            <a className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md whitespace-nowrap transition-colors">
              <Home size={14} />
              Home
            </a>
          </Link>
          <Link href="/jobs">
            <a className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md whitespace-nowrap transition-colors">
              <Briefcase size={14} />
              Jobs
            </a>
          </Link>
          <Link href="/services">
            <a className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md whitespace-nowrap transition-colors">
              <Search size={14} />
              Services
            </a>
          </Link>
          <button
            onClick={() => setShowServiceWizard(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary font-medium hover:bg-primary/10 rounded-md whitespace-nowrap transition-colors"
          >
            <Plus size={14} />
            Add Service
          </button>
        </div>
      </header>

      {/* ── Page Content ────────────────────────────────────── */}
      <div className="container mx-auto max-w-6xl py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-foreground">
            Provider Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your services, jobs, and earnings
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 font-medium">
              Services
            </p>
            <p className="text-3xl font-bold text-foreground">
              {providerServices?.length || 0}
            </p>
          </Card>
          <Card className="p-4 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 font-medium">
              Rating
            </p>
            <p className="text-3xl font-bold text-foreground flex items-center gap-2">
              {avgRating}{" "}
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            </p>
          </Card>
          <Card className="p-4 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 font-medium">
              Hired Jobs
            </p>
            <p className="text-3xl font-bold text-foreground">
              {myHiredJobs.length}
            </p>
          </Card>
          <Card className="p-4 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 font-medium">
              Earnings
            </p>
            <p className="text-3xl font-bold text-primary">
              PKR {((profile?.totalEarnings || 0) / 100).toFixed(0)}
            </p>
          </Card>
        </div>

        <Tabs defaultValue="proposals" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="proposals">My Proposals</TabsTrigger>
            <TabsTrigger value="hired">
              My Hired Jobs ({myHiredJobs.length})
            </TabsTrigger>
            <TabsTrigger value="services">My Services</TabsTrigger>
            <TabsTrigger value="browse">Browse Jobs</TabsTrigger>
          </TabsList>

          <TabsContent value="proposals" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">My Proposals</h2>

            {myProposals && myProposals.length > 0 ? (
              <div className="space-y-4">
                {myProposals.map(app => (
                  <Card
                    key={String(app._id)}
                    className="p-6 border-border shadow-sm"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap justify-between items-start gap-4 mb-2">
                          <h3 className="font-bold text-lg text-foreground">
                            {app.job?.title || "Job Unavailable"}
                          </h3>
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
                        </div>

                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {app.job?.description || "This job was deleted."}
                        </p>

                        <div className="flex gap-4 items-center flex-wrap text-sm border-t border-border pt-3 mb-4">
                          <span className="font-semibold text-primary">
                            Your Bid: PKR{" "}
                            {app.proposedPrice
                              ? (app.proposedPrice / 100).toFixed(0)
                              : "N/A"}
                          </span>
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            Applied {formatDate(app.createdAt)}
                          </span>
                        </div>

                        {/* Actions for Proposals */}
                        <div className="flex gap-2 pt-2">
                          {app.job && (
                            <>
                              <Link
                                href={`/chat/${String(app.job.customerId)}`}
                              >
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="gap-2"
                                >
                                  <MessageCircle className="w-4 h-4 text-primary" />
                                  Message Customer
                                </Button>
                              </Link>
                              <Link href={`/jobs/${String(app.jobId)}`}>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-2"
                                >
                                  View Job Details
                                </Button>
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border-dashed border-border bg-muted/30">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-1 text-foreground">
                  No proposals yet
                </h3>
                <p className="text-muted-foreground">
                  Head over to the "Browse Jobs" tab to find work and submit
                  proposals.
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="hired" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">
              My Hired Jobs
            </h2>

            {myHiredJobs.length > 0 ? (
              <div className="space-y-4">
                {myHiredJobs.map(job => (
                  <Card
                    key={String(job._id)}
                    className="p-6 border-l-4 border-l-primary border-y-border border-r-border shadow-sm"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-4">
                          <h3 className="font-bold text-xl mb-1 text-foreground">
                            {job.title}
                          </h3>
                          <Badge
                            variant="outline"
                            className={
                              job.status === "completed"
                                ? "bg-secondary text-secondary-foreground border-border"
                                : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                            }
                          >
                            {job.status.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                          {job.description}
                        </p>
                        <div className="flex gap-3 items-center flex-wrap text-sm">
                          <Badge variant="secondary">{job.category}</Badge>
                          <span className="font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                            {job.budget === 0
                              ? "Negotiable"
                              : `PKR ${(job.budget / 100).toFixed(0)}`}
                          </span>
                          {job.location && (
                            <span className="text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {job.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4 mt-4 border-t border-border flex-wrap">
                      <Link href={`/chat/${String(job.customerId)}`}>
                        <Button size="sm" variant="secondary" className="gap-2">
                          <MessageCircle className="w-4 h-4 text-primary" />
                          Chat with Customer
                        </Button>
                      </Link>

                      {job.status === "in-progress" && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            className="gap-2"
                            onClick={() => {
                              setSelectedJobForPhoto(String(job._id));
                              setShowPhotoUpload(true);
                            }}
                          >
                            <ImageIcon className="w-4 h-4" />
                            Upload Work Photo
                          </Button>

                          <Button
                            size="sm"
                            className="gap-2 ml-auto bg-green-600 hover:bg-green-700 text-white"
                            onClick={() =>
                              completeJobMutation.mutate({
                                id: String(job._id),
                              })
                            }
                            disabled={completeJobMutation.isPending}
                          >
                            {completeJobMutation.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Check className="w-4 h-4" />
                            )}
                            Mark as Complete
                          </Button>
                        </>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border-dashed border-border bg-muted/30">
                <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-1 text-foreground">
                  No active hired jobs
                </h3>
                <p className="text-muted-foreground">
                  When a customer accepts your proposal, the job will appear
                  here.
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="services" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">
                My Services
              </h2>
              <Button
                onClick={() => setShowServiceWizard(true)}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </Button>
            </div>

            {providerServices && providerServices.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {providerServices.map(service => (
                  <Card
                    key={String(service._id)}
                    className="p-6 border-border shadow-sm"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1 text-foreground">
                          {service.title}
                        </h3>
                        <Badge variant="secondary">{service.category}</Badge>
                      </div>
                    </div>

                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {service.description}
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Price</p>
                        <p className="font-bold text-lg text-foreground">
                          PKR {(service.price / 100).toFixed(0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Delivery
                        </p>
                        <p className="font-semibold text-sm text-foreground">
                          {service.deliveryTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        Delete
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border-dashed border-border bg-muted/30">
                <p className="text-muted-foreground mb-4">
                  You haven't created any services yet
                </p>
                <Button onClick={() => setShowServiceWizard(true)}>
                  Create Your First Service
                </Button>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="browse" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">
              Available Jobs
            </h2>

            {jobs && jobs.length > 0 ? (
              <div className="space-y-4">
                {jobs
                  .filter(job => job.status === "open" && !job.hiredProviderId)
                  .map(job => (
                    <Card
                      key={String(job._id)}
                      className="p-6 border-border shadow-sm hover:shadow-md transition-shadow hover:border-primary/50"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2 gap-4">
                            <h3 className="font-bold text-lg text-foreground">
                              {job.title}
                            </h3>
                            <span className="text-xs text-muted-foreground flex items-center gap-1 bg-secondary px-2 py-1 rounded-full whitespace-nowrap">
                              <Clock className="w-3 h-3" />
                              {formatDate(job.createdAt)}
                            </span>
                          </div>

                          <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                            {job.description}
                          </p>

                          <div className="flex gap-4 items-center flex-wrap text-sm">
                            <Badge variant="secondary">{job.category}</Badge>

                            <span className="font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">
                              {job.budget === 0
                                ? "Budget: Negotiable"
                                : `Budget: PKR ${(job.budget / 100).toFixed(0)}`}
                            </span>

                            {job.location && (
                              <span className="text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {job.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                        <Link
                          href={`/jobs/${String(job._id)}`}
                          className="w-full"
                        >
                          <Button className="w-full gap-2 shadow-sm">
                            View & Submit Proposal{" "}
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ))}
              </div>
            ) : (
              <Card className="p-12 text-center border-dashed border-border bg-muted/30">
                <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-1 text-foreground">
                  No jobs available
                </h3>
                <p className="text-muted-foreground">
                  Check back later for new opportunities in Quetta.
                </p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Service Wizard Dialog */}
      <Dialog
        open={showServiceWizard}
        onOpenChange={open => {
          setShowServiceWizard(open);
          if (!open) {
            setWizardStep(1);
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create a Service - Step {wizardStep} of 3</DialogTitle>
            <DialogDescription>
              {wizardStep === 1 && "Choose a template to get started quickly"}
              {wizardStep === 2 && "Customize your service details and images"}
              {wizardStep === 3 && "Review and create your service"}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {wizardStep === 1 && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground mb-4">
                  Select a template or start from scratch:
                </p>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  <Button
                    variant="outline"
                    className="w-full justify-start py-6"
                    onClick={() => setWizardStep(2)}
                  >
                    <span className="flex-1 text-left font-semibold">
                      Start from scratch
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </Button>
                  {templates?.map(template => (
                    <Button
                      key={String(template._id)}
                      variant="outline"
                      className="w-full justify-start py-6 h-auto"
                      onClick={() => handleTemplateSelect(template)}
                    >
                      <div className="flex-1 text-left">
                        <div className="font-semibold">{template.title}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          PKR {(template.suggestedPrice / 100).toFixed(0)}{" "}
                          suggested
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Service Title *
                  </label>
                  <Input
                    value={serviceData.title}
                    onChange={e =>
                      setServiceData(prev => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g., Professional Plumbing Service"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Category *
                  </label>
                  <Select
                    value={serviceData.category}
                    onValueChange={val =>
                      setServiceData(prev => ({ ...prev, category: val }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.icon} {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Description *
                  </label>
                  <Textarea
                    value={serviceData.description}
                    onChange={e =>
                      setServiceData(prev => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Describe your service..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Price (PKR) *
                    </label>
                    <Input
                      type="number"
                      value={serviceData.price}
                      onChange={e =>
                        setServiceData(prev => ({
                          ...prev,
                          price: e.target.value,
                        }))
                      }
                      placeholder="e.g., 5000"
                      step="100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Price Type *
                    </label>
                    <Select
                      value={serviceData.priceType}
                      onValueChange={val =>
                        setServiceData(prev => ({ ...prev, priceType: val }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">Fixed</SelectItem>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="negotiable">Negotiable</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Delivery Time
                  </label>
                  <Select
                    value={serviceData.deliveryTime}
                    onValueChange={val =>
                      setServiceData(prev => ({ ...prev, deliveryTime: val }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Same day">Same day</SelectItem>
                      <SelectItem value="1-2 days">1-2 days</SelectItem>
                      <SelectItem value="3-5 days">3-5 days</SelectItem>
                      <SelectItem value="1 week">1 week</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Cloudinary Image Upload Section */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Service Portfolio Images{" "}
                    <span className="text-muted-foreground font-normal ml-1">
                      - Optional
                    </span>
                  </label>
                  <ImageUpload
                    folder="quettagigs/services"
                    maxImages={5}
                    onUpload={(url, publicId) => {
                      setServiceData(prev => ({
                        ...prev,
                        images: [...prev.images, { url, publicId }],
                      }));
                    }}
                    onDelete={publicId => {
                      setServiceData(prev => ({
                        ...prev,
                        images: prev.images.filter(
                          img => img.publicId !== publicId
                        ),
                      }));
                    }}
                    existingImages={serviceData.images}
                    label="Upload Images (Max 5)"
                  />
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <Card className="p-5 bg-muted/50 border-border shadow-sm">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">
                        Title
                      </p>
                      <p className="font-semibold text-lg text-foreground">
                        {serviceData.title}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">
                          Category
                        </p>
                        <Badge variant="secondary" className="mt-1">
                          {
                            CATEGORIES.find(
                              c => c.value === serviceData.category
                            )?.label
                          }
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">
                          Price
                        </p>
                        <p className="font-semibold text-foreground mt-1">
                          PKR {serviceData.price}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">
                        Images Included
                      </p>
                      <p className="font-medium text-foreground mt-1">
                        {serviceData.images.length} photos
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">
                        Description
                      </p>
                      <p className="text-sm text-foreground mt-1 bg-background p-3 rounded-md border border-border">
                        {serviceData.description}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-between pt-4 border-t border-border">
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                if (wizardStep > 1) {
                  setWizardStep(wizardStep - 1);
                } else {
                  setShowServiceWizard(false);
                }
              }}
            >
              {wizardStep === 1 ? "Cancel" : "Back"}
            </Button>

            <Button
              onClick={() => {
                if (wizardStep < 3) {
                  setWizardStep(wizardStep + 1);
                } else {
                  handleServiceSubmit();
                }
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : wizardStep === 3 ? (
                "Publish Service"
              ) : (
                "Next Step"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showPhotoUpload} onOpenChange={setShowPhotoUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Work Photo</DialogTitle>
            <DialogDescription>Show your work with a photo</DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Photo URL *
              </label>
              <Input
                value={photoUrl}
                onChange={e => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Caption</label>
              <Textarea
                value={photoCaption}
                onChange={e => setPhotoCaption(e.target.value)}
                placeholder="Describe what's in the photo..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-between pt-4 border-t border-border">
            <Button variant="outline" onClick={() => setShowPhotoUpload(false)}>
              Cancel
            </Button>
            <Button
              onClick={handlePhotoUpload}
              disabled={addPhotoMutation.isPending}
            >
              {addPhotoMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Photo"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete Account Confirmation Dialog ─────────────────────────────── */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Delete Account
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Are you absolutely sure you want to delete your account? This
              action{" "}
              <strong className="text-foreground">cannot be undone</strong>. All
              your active services, job history, messages, and profile data will
              be permanently removed from QuettaGigs.
            </p>
            <div className="flex gap-3 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(false)}
                disabled={deleteAccountMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={deleteAccountMutation.isPending}
              >
                {deleteAccountMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Yes, Delete My Account
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ProviderOnboarding
        open={showOnboarding}
        onOpenChange={setShowOnboarding}
        onComplete={() => {
          setShowOnboarding(false);
          toast.success(
            "Profile completed! You're ready to start accepting jobs."
          );
        }}
      />
    </div>
  );
}
