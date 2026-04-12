// client/src/pages/ServiceListing.tsx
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
import { CATEGORIES } from "@shared/constants";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Loader2,
  Star,
  Search,
  Banknote,
  Clock,
  ChevronRight,
  Wrench,
  X,
  LogIn,
  UserPlus,
  User,
  LogOut,
  ChevronDown,
  Briefcase,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";

export default function ServiceListing() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  // In a real production environment, the backend list procedure
  // should be updated to include the first image URL for each service.
  const { data: services, isLoading } = trpc.services.list.useQuery({
    category: selectedCategory || undefined,
  });

  const filteredServices =
    services?.filter(
      service =>
        service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const handleServiceClick = () => {
    if (!isAuthenticated) {
      setShowAuthPrompt(true);
    }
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors flex items-center gap-2">
              <Wrench className="text-primary" size={28} />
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3 text-foreground">
              <Search size={32} className="text-primary" />
              Explore Services
            </h1>
            <p className="text-muted-foreground">
              Find the best local professionals in Quetta for any task
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={20}
              />
              <Input
                placeholder="Search for services (e.g. 'electrician')..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.icon} {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(selectedCategory || searchTerm) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCategory("");
                  setSearchTerm("");
                }}
                className="flex items-center justify-center gap-2"
              >
                <X size={18} />
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Services Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center min-h-96">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : filteredServices.length === 0 ? (
          <Card className="p-12 text-center">
            <Search
              size={48}
              className="mx-auto text-muted-foreground mb-4 opacity-50"
            />
            <h3 className="text-xl font-semibold mb-2">No services found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or selecting a different category
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory("");
                setSearchTerm("");
              }}
            >
              Clear Filters
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service: any) => (
              <div key={service._id} onClick={handleServiceClick}>
                <Link href={isAuthenticated ? `/services/${service._id}` : "#"}>
                  <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer h-full flex flex-col border-border">
                    {/* Service Image Area */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                      {service.imageUrl ? (
                        <img
                          src={service.imageUrl}
                          alt={service.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-blue-600/10">
                          <Wrench
                            size={48}
                            className="text-primary opacity-60"
                          />
                        </div>
                      )}
                      <Badge className="absolute top-3 right-3 bg-background/90 text-foreground backdrop-blur-sm border-none shadow-sm">
                        {service.category}
                      </Badge>
                    </div>

                    {/* Service Info */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">
                          {service.title}
                        </h3>
                      </div>

                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-1">
                        {service.description}
                      </p>

                      <div className="mb-4 pb-4 border-t border-border pt-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-bold">4.8</span>
                            <span className="text-xs text-muted-foreground">
                              (12)
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-primary font-bold">
                            <Banknote size={16} />
                            <span>PKR {(service.price / 100).toFixed(0)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          <span>{service.deliveryTime || "3-5"} days</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User size={14} />
                          <span>Pro Provider</span>
                        </div>
                      </div>

                      <Button
                        className="w-full mt-auto group-hover:bg-primary transition-all"
                        size="sm"
                      >
                        {isAuthenticated ? (
                          <>
                            View Details
                            <ChevronRight size={16} className="ml-1" />
                          </>
                        ) : (
                          <>
                            Sign In to View
                            <LogIn size={16} className="ml-1" />
                          </>
                        )}
                      </Button>
                    </div>
                  </Card>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Auth Prompt Modal */}
      {showAuthPrompt && !isAuthenticated && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="w-full max-w-md p-8 shadow-2xl border-0 animate-in fade-in zoom-in duration-200">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <LogIn className="text-primary w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold">Sign In Required</h2>
              <p className="text-muted-foreground leading-relaxed">
                To view full service details, check provider portfolios, and
                start a conversation, please sign in to your account.
              </p>
              <div className="flex flex-col gap-3 pt-4">
                <a href={getLoginUrl()} className="w-full">
                  <Button className="w-full flex items-center justify-center gap-2 py-6 text-lg">
                    Sign In / Sign Up
                  </Button>
                </a>
                <Button
                  variant="ghost"
                  onClick={() => setShowAuthPrompt(false)}
                  className="w-full text-muted-foreground"
                >
                  Continue Browsing
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
