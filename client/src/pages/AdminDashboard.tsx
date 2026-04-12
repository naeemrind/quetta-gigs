// client/src/pages/AdminDashboard.tsx
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Loader2,
  Trash2,
  ShieldCheck,
  ShieldOff,
  AlertTriangle,
  MessageSquare,
  Flag,
  Ban,
  CheckCircle,
  LogOut,
  Settings,
  Home,
  User,
  ChevronDown,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { useLocation, Link } from "wouter";
import ThemeToggle from "@/components/ThemeToggle";

export default function AdminDashboard() {
  const { user, logout, loading } = useAuth();
  const [, setLocation] = useLocation();

  // Ensure redirect happens correctly if user logs out or is not an admin
  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      setLocation("/");
    }
  }, [user, loading, setLocation]);

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  // Show a loader while authentication state is being resolved
  if (loading || !user || user.role !== "admin") {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
      </div>
    );
  }

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "AD";

  return (
    <div className="min-h-screen bg-background text-foreground">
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
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-accent transition-colors border border-transparent hover:border-border">
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:flex flex-col items-start text-left">
                    <span className="text-sm font-medium leading-none text-foreground">
                      {user?.name || "Admin"}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Administrator
                    </span>
                  </div>
                  <ChevronDown size={14} className="text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-foreground truncate">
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
                      Go to Home
                    </a>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  <LogOut size={14} className="mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* ── Main Content ────────────────────────────────────── */}
      <div className="container mx-auto max-w-6xl py-8 px-4">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Admin Panel
              </h1>
              <p className="text-muted-foreground">
                Central management for QuettaGigs platform
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="users">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="jobs">Jobs</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <UsersTab />
          </TabsContent>
          <TabsContent value="jobs">
            <JobsTab />
          </TabsContent>
          <TabsContent value="reviews">
            <ReviewsTab />
          </TabsContent>
          <TabsContent value="messages">
            <MessagesTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function UsersTab() {
  const { data: users, isLoading, refetch } = trpc.admin.listUsers.useQuery();

  const setRoleMutation = trpc.admin.setUserRole.useMutation({
    onSuccess: () => {
      toast.success("User role updated successfully");
      refetch();
    },
    onError: err => toast.error(err.message),
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-3">
      {(users || []).map(u => (
        <Card
          key={String(u._id)}
          className={`p-4 flex items-center justify-between gap-4 border-border shadow-sm ${
            u.role === "banned"
              ? "bg-destructive/5 border-destructive/20"
              : "bg-card"
          }`}
        >
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate flex items-center gap-2 text-foreground">
              {u.name || "—"}
              {u.role === "banned" && (
                <Badge variant="destructive" className="text-xs">
                  Banned
                </Badge>
              )}
            </p>
            <p className="text-sm text-muted-foreground truncate">
              {u.email || u.openId} •{" "}
              <span className="capitalize">{u.userRole}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {u.role !== "banned" && (
              <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                {u.role}
              </Badge>
            )}

            {/* Admin Toggle */}
            {u.role !== "admin" && u.role !== "banned" ? (
              <Button
                size="sm"
                variant="outline"
                className="text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                onClick={() =>
                  setRoleMutation.mutate({
                    userId: String(u._id),
                    role: "admin",
                  })
                }
                disabled={setRoleMutation.isPending}
              >
                <ShieldCheck className="w-4 h-4 mr-1" />
                Make Admin
              </Button>
            ) : u.role === "admin" ? (
              <Button
                size="sm"
                variant="outline"
                className="text-muted-foreground hover:bg-accent hover:text-foreground"
                onClick={() =>
                  setRoleMutation.mutate({
                    userId: String(u._id),
                    role: "user",
                  })
                }
                disabled={setRoleMutation.isPending}
              >
                <ShieldOff className="w-4 h-4 mr-1" />
                Remove Admin
              </Button>
            ) : null}

            {/* Ban Toggle */}
            {u.role === "banned" ? (
              <Button
                size="sm"
                variant="outline"
                className="text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                onClick={() =>
                  setRoleMutation.mutate({
                    userId: String(u._id),
                    role: "user",
                  })
                }
                disabled={setRoleMutation.isPending}
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                Unban User
              </Button>
            ) : (
              u.role !== "admin" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  onClick={() =>
                    setRoleMutation.mutate({
                      userId: String(u._id),
                      role: "banned",
                    })
                  }
                  disabled={setRoleMutation.isPending}
                >
                  <Ban className="w-4 h-4 mr-1" />
                  Ban User
                </Button>
              )
            )}
          </div>
        </Card>
      ))}
      {(!users || users.length === 0) && <Empty text="No users found" />}
    </div>
  );
}

function JobsTab() {
  const { data: jobs, isLoading, refetch } = trpc.admin.listAllJobs.useQuery();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const deleteMutation = trpc.admin.deleteJob.useMutation({
    onSuccess: () => {
      toast.success("Job deleted successfully");
      setConfirmId(null);
      refetch();
    },
    onError: err => toast.error(err.message),
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-3">
      {(jobs || []).map(job => (
        <Card
          key={String(job._id)}
          className="p-4 border-border bg-card shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate text-foreground">
                {job.title}
              </p>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {job.description}
              </p>
              <div className="flex gap-2 mt-2">
                <Badge variant="outline">{job.category}</Badge>
                <Badge variant="secondary" className="capitalize">
                  {job.status}
                </Badge>
                {job.images && job.images.length > 0 && (
                  <Badge
                    variant="outline"
                    className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                  >
                    {job.images.length} Image(s)
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex-shrink-0">
              {confirmId === String(job._id) ? (
                <div className="flex gap-2 items-center">
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Sure?
                  </p>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      deleteMutation.mutate({ jobId: String(job._id) })
                    }
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Yes, delete"
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmId(String(job._id))}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
      {(!jobs || jobs.length === 0) && <Empty text="No jobs found" />}
    </div>
  );
}

function ReviewsTab() {
  const {
    data: reviews,
    isLoading,
    refetch,
  } = trpc.admin.listAllReviews.useQuery();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const deleteMutation = trpc.admin.deleteReview.useMutation({
    onSuccess: () => {
      toast.success("Review deleted successfully");
      setConfirmId(null);
      refetch();
    },
    onError: err => toast.error(err.message),
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-3">
      {(reviews || []).map(review => (
        <Card
          key={String(review._id)}
          className="p-4 border-border bg-card shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-yellow-500 font-semibold">
                  {"★".repeat(review.rating)}
                </span>
                <span className="text-muted-foreground text-sm">
                  Job #{String(review.jobId).slice(-6).toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-foreground line-clamp-2">
                {review.comment || "No comment provided."}
              </p>
            </div>
            <div className="flex-shrink-0">
              {confirmId === String(review._id) ? (
                <div className="flex gap-2 items-center">
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Sure?
                  </p>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      deleteMutation.mutate({ reviewId: String(review._id) })
                    }
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Yes, delete"
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmId(String(review._id))}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
      {(!reviews || reviews.length === 0) && <Empty text="No reviews found" />}
    </div>
  );
}

function MessagesTab() {
  const {
    data: messages,
    isLoading,
    refetch,
  } = trpc.admin.listMessages.useQuery();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const flagMutation = trpc.admin.flagMessage.useMutation({
    onSuccess: () => {
      toast.success("Message flag status updated");
      refetch();
    },
    onError: err => toast.error(err.message),
  });

  const deleteMutation = trpc.admin.deleteMessage.useMutation({
    onSuccess: () => {
      toast.success("Message deleted permanently");
      setConfirmId(null);
      refetch();
    },
    onError: err => toast.error(err.message),
  });

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleString("en-PK", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-3">
      {(messages || []).map(msg => (
        <Card
          key={String(msg._id)}
          className={`p-4 border-l-4 shadow-sm ${
            msg.isFlagged
              ? "border-l-destructive bg-destructive/5 border-y-border border-r-border"
              : "border-l-transparent bg-card border-border"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Sender: {String(msg.senderId).slice(-6)}
                </span>
                <span>→</span>
                <span className="font-semibold text-foreground">
                  Receiver: {String(msg.receiverId).slice(-6)}
                </span>
                <span className="hidden sm:inline">•</span>
                <span>{formatDate(msg.createdAt)}</span>
                {msg.isFlagged && (
                  <Badge
                    variant="destructive"
                    className="ml-2 text-[10px] h-5 py-0"
                  >
                    Flagged
                  </Badge>
                )}
              </div>
              <p className="text-sm text-foreground break-words whitespace-pre-wrap">
                {msg.message}
              </p>
            </div>
            <div className="flex-shrink-0 flex flex-col gap-2">
              <Button
                size="sm"
                variant={msg.isFlagged ? "default" : "outline"}
                className={
                  !msg.isFlagged
                    ? "text-primary border-primary/30 hover:bg-primary/10 hover:text-primary"
                    : ""
                }
                onClick={() =>
                  flagMutation.mutate({
                    messageId: String(msg._id),
                    isFlagged: !msg.isFlagged,
                  })
                }
                disabled={flagMutation.isPending}
              >
                <Flag className="w-4 h-4 mr-1" />
                {msg.isFlagged ? "Unflag" : "Flag"}
              </Button>

              {confirmId === String(msg._id) ? (
                <div className="flex flex-col gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      deleteMutation.mutate({ messageId: String(msg._id) })
                    }
                    disabled={deleteMutation.isPending}
                  >
                    Confirm Delete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmId(String(msg._id))}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
      {(!messages || messages.length === 0) && (
        <Empty text="No messages found" />
      )}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="animate-spin w-8 h-8 text-primary" />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <Card className="p-8 text-center flex flex-col items-center justify-center border-dashed border-border bg-muted/30">
      <MessageSquare className="w-12 h-12 text-muted-foreground/50 mb-3" />
      <p className="text-muted-foreground font-medium">{text}</p>
    </Card>
  );
}
