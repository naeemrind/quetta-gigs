// client/src/pages/JobListing.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { CATEGORIES, JOB_STATUSES } from "@shared/constants";
import { Link, useLocation } from "wouter";
import {
  Loader2,
  MapPin,
  Banknote,
  Briefcase,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  Zap,
  ChevronRight,
  LogIn,
  UserPlus,
  LogOut,
  ChevronDown,
  Settings,
  Home,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";
import { getLoginUrl } from "@/const";

export default function JobListing() {
  const { isAuthenticated, user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const { data: jobs, isLoading } = trpc.jobs.list.useQuery({
    category: selectedCategory || undefined,
    status: selectedStatus || undefined,
  });

  const filteredJobs =
    jobs?.filter(
      job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <AlertCircle className="text-green-500" size={16} />;
      case "in-progress":
        return <Clock className="text-blue-500" size={16} />;
      case "completed":
        return <CheckCircle className="text-gray-500" size={16} />;
      case "cancelled":
        return <X className="text-red-500" size={16} />;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors flex items-center gap-2">
              <Briefcase className="text-primary" size={28} />
              QuettaGigs
            </h1>
          </Link>
          <div className="flex items-center gap-4">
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
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3 text-foreground">
              <Briefcase className="text-primary" size={36} />
              Browse Jobs
            </h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Zap size={18} className="text-primary" />
              Find opportunities and start earning today
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div>
              <label className="flex text-sm font-medium mb-2 items-center gap-2 text-foreground">
                <Search size={16} className="text-muted-foreground" />
                Search
              </label>
              <Input
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="bg-background"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="flex text-sm font-medium mb-2 items-center gap-2 text-foreground">
                <Filter size={16} className="text-muted-foreground" />
                Category
              </label>
              <Select
                value={selectedCategory || "all"}
                onValueChange={val =>
                  setSelectedCategory(val === "all" ? "" : val)
                }
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="flex text-sm font-medium mb-2 items-center gap-2 text-foreground">
                <AlertCircle size={16} className="text-muted-foreground" />
                Status
              </label>
              <Select
                value={selectedStatus || "all"}
                onValueChange={val =>
                  setSelectedStatus(val === "all" ? "" : val)
                }
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Clear Button */}
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-2 border-border hover:bg-accent"
                onClick={() => {
                  setSelectedCategory("");
                  setSelectedStatus("");
                  setSearchTerm("");
                }}
              >
                <X size={18} />
                Clear Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Jobs List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : filteredJobs.length > 0 ? (
          <div className="space-y-4">
            {filteredJobs.map(job => (
              <Link
                key={String(job._id)}
                href={isAuthenticated ? `/jobs/${String(job._id)}` : "#"}
              >
                <Card
                  className="hover:shadow-lg transition-all hover:border-primary cursor-pointer p-6 group bg-card border-border shadow-sm"
                  onClick={() =>
                    !isAuthenticated &&
                    alert("Please sign in to view job details")
                  }
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors text-foreground">
                        {job.title}
                      </h3>
                      <p className="text-muted-foreground line-clamp-2">
                        {job.description}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1 ml-4 flex-shrink-0 border-border"
                    >
                      {getStatusIcon(job.status)}
                      {
                        JOB_STATUSES[job.status as keyof typeof JOB_STATUSES]
                          ?.label
                      }
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-4 items-center text-sm">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-muted text-muted-foreground border-transparent"
                      >
                        {job.category}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1 text-primary font-semibold">
                      <Banknote size={18} />
                      {job.budget === 0
                        ? "Negotiable"
                        : `PKR ${(job.budget / 100).toFixed(0)}`}
                    </div>

                    {job.location && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin size={18} />
                        {job.location}
                      </div>
                    )}

                    <div className="text-xs text-muted-foreground ml-auto flex items-center gap-1">
                      <Clock size={14} />
                      {formatDate(job.createdAt)}
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {isAuthenticated
                        ? "Click to view details"
                        : "Sign in to apply"}
                    </span>
                    <ChevronRight
                      className="text-muted-foreground group-hover:text-primary transition-colors"
                      size={20}
                    />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-card border border-border rounded-lg shadow-sm">
            <Briefcase
              className="mx-auto text-muted-foreground mb-4 opacity-50"
              size={48}
            />
            <p className="text-muted-foreground mb-4">
              No jobs found matching your criteria
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory("");
                setSelectedStatus("");
                setSearchTerm("");
              }}
              className="flex items-center gap-2 mx-auto border-border"
            >
              <X size={18} />
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
