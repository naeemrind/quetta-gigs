import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  Loader2,
  ArrowLeft,
  Camera,
  Save,
  Wrench,
  Home,
  Briefcase,
  Search,
  UserCircle2,
  Mail,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { getLoginUrl } from "@/const";

export default function ProfileSettings() {
  const { user, isAuthenticated, refresh } = useAuth();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [profileImage, setProfileImage] = useState("");

  // Populate form when user data loads
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhoneNumber((user as any).phoneNumber || "");
      setProfileImage(user.profileImage || "");
    }
  }, [user]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated && user === null) {
      setLocation(getLoginUrl());
    }
  }, [isAuthenticated, user, setLocation]);

  // Mutations
  const uploadMutation = trpc.upload.image.useMutation({
    onSuccess: data => {
      setProfileImage(data.url);
      toast.success(
        "Profile photo uploaded successfully. Click Save to apply changes."
      );
    },
    onError: error => {
      toast.error(error.message || "Failed to upload image");
    },
  });

  const updateProfileMutation = trpc.auth.updateProfile.useMutation({
    onSuccess: async () => {
      toast.success("Profile updated successfully!");
      await refresh(); // Refresh global auth state
    },
    onError: error => {
      toast.error(error.message || "Failed to update profile");
    },
  });

  // Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (e.g., max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = ev => {
      const base64 = ev.target?.result as string;
      uploadMutation.mutate({ data: base64, folder: "quettagigs/profiles" });
    };
    reader.readAsDataURL(file);

    // Clear input so same file can be selected again if needed
    e.target.value = "";
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    updateProfileMutation.mutate({
      name,
      phoneNumber,
      profileImage,
    });
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
      </div>
    );
  }

  const dashboardUrl =
    (user as any).userRole === "provider"
      ? "/provider-dashboard"
      : "/customer-dashboard";
  const userInitials = name
    ? name
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Top Navigation Bar ─────────────────────────────── */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/">
            <a className="flex items-center gap-2 font-bold text-lg text-primary hover:opacity-80 transition-opacity">
              <Wrench size={20} />
              QuettaGigs
            </a>
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href={dashboardUrl}>
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:flex items-center gap-2"
              >
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Page Content ────────────────────────────────────── */}
      <main className="max-w-4xl mx-auto py-8 px-4">
        <Link href={dashboardUrl}>
          <Button
            variant="ghost"
            className="mb-6 gap-2 text-muted-foreground hover:text-foreground pl-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-slate-900">
            Account Settings
          </h1>
          <p className="text-muted-foreground">
            Manage your profile details and personal preferences.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left Column: Avatar & Basic Info */}
          <div className="md:col-span-1 space-y-6">
            <Card>
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <div className="relative group mb-4">
                  <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
                    {profileImage ? (
                      <AvatarImage
                        src={profileImage}
                        alt={name}
                        className="object-cover"
                      />
                    ) : null}
                    <AvatarFallback className="text-3xl bg-primary/10 text-primary">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadMutation.isPending}
                    className="absolute bottom-0 right-0 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors disabled:opacity-50"
                    title="Change Photo"
                  >
                    {uploadMutation.isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Camera className="w-5 h-5" />
                    )}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                </div>

                <h3 className="font-bold text-xl text-slate-900">{name}</h3>
                <p className="text-sm text-muted-foreground capitalize flex items-center justify-center gap-1 mt-1">
                  {(user as any).userRole} Account
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Form Fields */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCircle2 className="w-5 h-5 text-primary" />
                  Personal Information
                </CardTitle>
                <CardDescription>
                  Update your contact details so clients or providers can reach
                  you easily.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="max-w-md"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative max-w-md">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      value={user.email || ""}
                      readOnly
                      disabled
                      className="pl-9 bg-slate-50 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Email addresses cannot be changed directly. Contact support
                    if needed.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">
                    Phone Number{" "}
                    <span className="text-muted-foreground font-normal">
                      (Optional)
                    </span>
                  </Label>
                  <Input
                    id="phone"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="e.g., +92 300 1234567"
                    className="max-w-md"
                  />
                </div>

                <div className="pt-6 border-t border-border flex items-center justify-end gap-3">
                  <Link href={dashboardUrl}>
                    <Button variant="outline">Cancel</Button>
                  </Link>
                  <Button
                    onClick={handleSave}
                    disabled={
                      updateProfileMutation.isPending ||
                      uploadMutation.isPending
                    }
                    className="gap-2"
                  >
                    {updateProfileMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
