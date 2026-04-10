import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  if (user && user.role !== "admin") {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-6xl py-8 px-4">
        <div className="mb-8 flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-orange-500" />
          <div>
            <h1 className="text-3xl font-bold">Admin Panel</h1>
            <p className="text-gray-600">
              Manage users, jobs, reviews, and messages
            </p>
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
          className={`p-4 flex items-center justify-between gap-4 ${u.role === "banned" ? "bg-red-50/50" : ""}`}
        >
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate flex items-center gap-2">
              {u.name || "—"}
              {u.role === "banned" && (
                <Badge variant="destructive" className="text-xs">
                  Banned
                </Badge>
              )}
            </p>
            <p className="text-sm text-gray-500 truncate">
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
                className="text-green-700 border-green-300 hover:bg-green-50"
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
                className="text-gray-600 hover:bg-gray-100"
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
                className="text-green-600 border-green-200 hover:bg-green-50"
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
                  className="text-red-600 border-red-200 hover:bg-red-50"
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
        <Card key={String(job._id)} className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{job.title}</p>
              <p className="text-sm text-gray-500 line-clamp-1">
                {job.description}
              </p>
              <div className="flex gap-2 mt-2">
                <Badge variant="outline">{job.category}</Badge>
                <Badge variant="secondary" className="capitalize">
                  {job.status}
                </Badge>
                {job.images && job.images.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-blue-50 text-blue-700"
                  >
                    {job.images.length} Image(s)
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex-shrink-0">
              {confirmId === String(job._id) ? (
                <div className="flex gap-2 items-center">
                  <p className="text-xs text-red-600 flex items-center gap-1">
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
                  className="text-red-600 border-red-200 hover:bg-red-50"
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
        <Card key={String(review._id)} className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-yellow-500 font-semibold">
                  {"★".repeat(review.rating)}
                </span>
                <span className="text-gray-400 text-sm">
                  Job #{String(review.jobId).slice(-6).toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-700 line-clamp-2">
                {review.comment || "No comment provided."}
              </p>
            </div>
            <div className="flex-shrink-0">
              {confirmId === String(review._id) ? (
                <div className="flex gap-2 items-center">
                  <p className="text-xs text-red-600 flex items-center gap-1">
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
                  className="text-red-600 border-red-200 hover:bg-red-50"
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
          className={`p-4 border-l-4 ${msg.isFlagged ? "border-l-red-500 bg-red-50/30" : "border-l-transparent"}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                <span className="font-semibold text-gray-700">
                  Sender: {String(msg.senderId).slice(-6)}
                </span>
                <span>→</span>
                <span className="font-semibold text-gray-700">
                  Receiver: {String(msg.receiverId).slice(-6)}
                </span>
                <span>•</span>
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
              <p className="text-sm text-gray-800 break-words whitespace-pre-wrap">
                {msg.message}
              </p>
            </div>
            <div className="flex-shrink-0 flex flex-col gap-2">
              <Button
                size="sm"
                variant={msg.isFlagged ? "default" : "outline"}
                className={
                  !msg.isFlagged
                    ? "text-orange-600 border-orange-200 hover:bg-orange-50"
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
                  className="text-red-600 border-red-200 hover:bg-red-50"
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
      <Loader2 className="animate-spin w-8 h-8 text-orange-500" />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <Card className="p-8 text-center flex flex-col items-center justify-center border-dashed">
      <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
      <p className="text-gray-500 font-medium">{text}</p>
    </Card>
  );
}
