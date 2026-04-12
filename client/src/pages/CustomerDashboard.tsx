// client/src/pages/CustomerDashboard.tsx
import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { CATEGORIES, JOB_STATUSES, QUETTA_CENTER } from "@shared/constants";
import { Link, useLocation } from "wouter";
import {
  Loader2,
  Plus,
  Banknote,
  MapPin,
  Map as MapIcon,
  Wrench,
  Home,
  Briefcase,
  Search,
  LogOut,
  ChevronDown,
  Trash2,
  AlertTriangle,
  Settings,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { MapView } from "@/components/Map";
import ImageUpload from "@/components/ui/ImageUpload";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    category: string;
    budget: string;
    location: string;
    latitude: string;
    longitude: string;
    images: { url: string; publicId: string }[];
  }>({
    title: "",
    description: "",
    category: "",
    budget: "",
    location: "",
    latitude: "",
    longitude: "",
    images: [],
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(
    null
  );

  const { data: jobs, isLoading, refetch } = trpc.jobs.list.useQuery({});

  const createJobMutation = trpc.jobs.create.useMutation({
    onSuccess: () => {
      toast.success("Job posted successfully!");
      setShowCreateJob(false);
      setShowMap(false);
      setFormData({
        title: "",
        description: "",
        category: "",
        budget: "",
        location: "",
        latitude: "",
        longitude: "",
        images: [],
      });
      refetch();
    },
    onError: error => {
      toast.error(error.message || "Failed to create job");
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

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;

    map.addListener("click", async (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();

      if (markerRef.current) {
        markerRef.current.position = e.latLng;
      } else {
        markerRef.current = new google.maps.marker.AdvancedMarkerElement({
          map,
          position: e.latLng,
        });
      }

      const geocoder = new google.maps.Geocoder();
      const result = await geocoder.geocode({ location: e.latLng });
      const address =
        result.results[0]?.formatted_address ||
        `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

      setFormData(prev => ({
        ...prev,
        latitude: String(lat),
        longitude: String(lng),
        location: address,
      }));

      toast.success("Location selected");
    });
  }, []);

  const handleCreateJob = async () => {
    if (!formData.title || !formData.description || !formData.category) {
      toast.error(
        "Please fill in all required fields (Title, Description, Category)"
      );
      return;
    }

    createJobMutation.mutate({
      title: formData.title,
      description: formData.description,
      category: formData.category,
      budget: formData.budget ? parseFloat(formData.budget) : 0,
      location: formData.location || undefined,
      latitude: formData.latitude || undefined,
      longitude: formData.longitude || undefined,
      images: formData.images.map(img => img.url),
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  const myJobs = (jobs || []).filter(
    job => job.customerId.toString() === user?._id?.toString()
  );
  const openJobs = myJobs.filter(job => job.status === "open");
  const inProgressJobs = myJobs.filter(job => job.status === "in-progress");
  const completedJobs = myJobs.filter(job => job.status === "completed");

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
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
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
              onClick={() => setShowCreateJob(true)}
              className="hidden sm:flex"
            >
              <Plus className="w-4 h-4 mr-1" />
              Post a Job
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-accent transition-colors border border-transparent hover:border-border">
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
                  <Link href="/services">
                    <a className="flex items-center gap-2 w-full cursor-pointer">
                      <Search size={14} />
                      Find Services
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
            onClick={() => setShowCreateJob(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary font-medium hover:bg-primary/10 rounded-md whitespace-nowrap transition-colors"
          >
            <Plus size={14} />
            Post Job
          </button>
        </div>
      </header>

      {/* ── Page Content ────────────────────────────────────── */}
      <div className="container mx-auto max-w-6xl py-8 px-4">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-foreground">
              Customer Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your jobs and find service providers
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => setShowCreateJob(true)}
            className="hidden sm:flex shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Post a Job
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 sm:p-6 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 sm:mb-2 font-medium">
              Total Jobs
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-foreground">
              {myJobs.length}
            </p>
          </Card>
          <Card className="p-4 sm:p-6 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 sm:mb-2 font-medium">
              Open Jobs
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
              {openJobs.length}
            </p>
          </Card>
          <Card className="p-4 sm:p-6 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 sm:mb-2 font-medium">
              In Progress
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">
              {inProgressJobs.length}
            </p>
          </Card>
          <Card className="p-4 sm:p-6 border-border shadow-sm">
            <p className="text-sm text-muted-foreground mb-1 sm:mb-2 font-medium">
              Completed
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-muted-foreground">
              {completedJobs.length}
            </p>
          </Card>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-auto p-1 bg-muted/50 border border-border">
            <TabsTrigger value="all" className="py-2 text-xs sm:text-sm">
              All Jobs
            </TabsTrigger>
            <TabsTrigger value="open" className="py-2 text-xs sm:text-sm">
              Open
            </TabsTrigger>
            <TabsTrigger
              value="in-progress"
              className="py-2 text-xs sm:text-sm"
            >
              In Progress
            </TabsTrigger>
            <TabsTrigger value="completed" className="py-2 text-xs sm:text-sm">
              Completed
            </TabsTrigger>
          </TabsList>

          {["all", "open", "in-progress", "completed"].map(tab => {
            const filtered =
              tab === "all"
                ? myJobs
                : tab === "open"
                  ? openJobs
                  : tab === "in-progress"
                    ? inProgressJobs
                    : completedJobs;

            return (
              <TabsContent key={tab} value={tab} className="space-y-4 mt-6">
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="animate-spin w-8 h-8 text-primary" />
                  </div>
                ) : filtered.length > 0 ? (
                  <div className="grid gap-4">
                    {filtered.map(job => (
                      <Card
                        key={String(job._id)}
                        onClick={() => setLocation(`/jobs/${String(job._id)}`)}
                        className="hover:shadow-md transition-all cursor-pointer p-5 sm:p-6 border-border shadow-sm group hover:border-primary/50"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold mb-1 text-foreground group-hover:text-primary transition-colors line-clamp-1">
                              {job.title}
                            </h3>
                            <p className="text-muted-foreground text-sm line-clamp-1 sm:line-clamp-2">
                              {job.description}
                            </p>
                          </div>
                          <div className="self-start">
                            <Badge
                              variant="outline"
                              className={
                                job.status === "completed"
                                  ? "bg-secondary text-secondary-foreground border-border"
                                  : job.status === "in-progress"
                                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                                    : job.status === "cancelled"
                                      ? "bg-destructive/10 text-destructive border-destructive/20"
                                      : "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                              }
                            >
                              {
                                JOB_STATUSES[
                                  job.status as keyof typeof JOB_STATUSES
                                ]?.label
                              }
                            </Badge>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-border/50 text-sm justify-between items-center w-full">
                          <div className="flex flex-wrap gap-4 items-center">
                            <Badge
                              variant="secondary"
                              className="font-normal text-muted-foreground bg-muted/50 border-transparent"
                            >
                              {job.category}
                            </Badge>
                            <div className="flex items-center gap-1 text-primary font-medium">
                              <Banknote className="w-4 h-4" />
                              {job.budget === 0
                                ? "Negotiable"
                                : `PKR ${(job.budget / 100).toFixed(0)}`}
                            </div>
                            {job.location && (
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <MapPin className="w-3.5 h-3.5" />
                                <span className="truncate max-w-[150px] sm:max-w-xs">
                                  {job.location}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Message Provider Quick Action */}
                          {job.hiredProviderId && (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="gap-2 z-10"
                              onClick={e => {
                                e.stopPropagation();
                                setLocation(
                                  `/chat/${String(job.hiredProviderId)}`
                                );
                              }}
                            >
                              <MessageCircle className="w-4 h-4 text-primary" />
                              <span className="hidden sm:inline">
                                Message Provider
                              </span>
                              <span className="sm:hidden">Message</span>
                            </Button>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center border-dashed border-border bg-muted/30">
                    <Briefcase className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                    <p className="text-foreground mb-2 font-medium text-lg">
                      No jobs here yet
                    </p>
                    <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                      Post a job and start finding skilled service providers in
                      Quetta today.
                    </p>
                    {tab === "all" && (
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button onClick={() => setShowCreateJob(true)}>
                          <Plus className="w-4 h-4 mr-2" />
                          Post Your First Job
                        </Button>
                        <Button
                          variant="outline"
                          asChild
                          className="bg-background"
                        >
                          <Link href="/services">Browse Services Instead</Link>
                        </Button>
                      </div>
                    )}
                  </Card>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>

      {/* ── Create Job Dialog ─────────────────────────────── */}
      <Dialog
        open={showCreateJob}
        onOpenChange={open => {
          setShowCreateJob(open);
          if (!open) {
            setShowMap(false);
            setFormData({
              title: "",
              description: "",
              category: "",
              budget: "",
              location: "",
              latitude: "",
              longitude: "",
              images: [],
            });
          }
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Post a New Job</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Job Title *
              </label>
              <Input
                placeholder="e.g., Fix leaky kitchen faucet"
                value={formData.title}
                onChange={e =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Description *
              </label>
              <Textarea
                placeholder="Describe the work you need done..."
                value={formData.description}
                onChange={e =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Category *
              </label>
              <Select
                value={formData.category}
                onValueChange={value =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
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
              <label className="block text-sm font-medium mb-2 text-foreground">
                Budget (PKR){" "}
                <span className="text-muted-foreground font-normal ml-1">
                  - Optional
                </span>
              </label>
              <Input
                type="number"
                placeholder="e.g. 5000 (Leave blank if Negotiable)"
                value={formData.budget}
                onChange={e =>
                  setFormData({ ...formData, budget: e.target.value })
                }
                step="100"
                min="0"
              />
            </div>

            {/* Image Upload section via Cloudinary */}
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Job Images{" "}
                <span className="text-muted-foreground font-normal ml-1">
                  - Optional
                </span>
              </label>
              <ImageUpload
                folder="quettagigs/jobs"
                maxImages={5}
                onUpload={(url, publicId) => {
                  setFormData(prev => ({
                    ...prev,
                    images: [...prev.images, { url, publicId }],
                  }));
                }}
                onDelete={publicId => {
                  setFormData(prev => ({
                    ...prev,
                    images: prev.images.filter(
                      img => img.publicId !== publicId
                    ),
                  }));
                }}
                existingImages={formData.images}
                label="Upload Job Photos"
              />
            </div>

            {/* Location — text + map toggle */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-foreground">
                  Location
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMap(v => !v)}
                  className="text-primary hover:text-primary/80 hover:bg-primary/10 px-2 h-8"
                >
                  <MapIcon className="w-4 h-4 mr-1" />
                  {showMap ? "Hide map" : "Pick on map"}
                </Button>
              </div>

              <Input
                placeholder="e.g., Satellite Town, Quetta"
                value={formData.location}
                onChange={e =>
                  setFormData({ ...formData, location: e.target.value })
                }
              />

              {showMap && (
                <div className="mt-3 rounded-lg overflow-hidden border border-border">
                  <p className="text-xs text-muted-foreground px-3 py-2 bg-muted/50 border-b border-border">
                    Click anywhere on the map to set the job location
                  </p>
                  <MapView
                    className="h-[280px] w-full"
                    initialCenter={QUETTA_CENTER}
                    initialZoom={13}
                    onMapReady={handleMapReady}
                  />
                  {formData.latitude && (
                    <p className="text-xs text-green-600 dark:text-green-400 px-3 py-2 bg-green-500/10 flex items-center gap-1 border-t border-border">
                      <MapPin className="w-3 h-3" />
                      {formData.location}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4 border-t border-border">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowCreateJob(false);
                  setShowMap(false);
                }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleCreateJob}
                disabled={createJobMutation.isPending}
              >
                {createJobMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Posting…
                  </>
                ) : (
                  "Post Job"
                )}
              </Button>
            </div>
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
              your posted jobs, messages, and profile data will be permanently
              removed from QuettaGigs.
            </p>
            <div className="flex gap-3 justify-end pt-4 border-t border-border">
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
    </div>
  );
}
