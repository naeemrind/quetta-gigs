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
import { trpc } from "@/lib/trpc";
import { CATEGORIES } from "@shared/constants";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import ThemeToggle from "@/components/ThemeToggle";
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
} from "lucide-react";

export default function ServiceListing() {
  const { isAuthenticated } = useAuth();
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors flex items-center gap-2">
              <Wrench className="text-primary" size={28} />
              QuettaGigs
            </h1>
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {!isAuthenticated && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowAuthPrompt(true)}
                  className="flex items-center gap-2"
                >
                  <LogIn size={18} />
                  Sign In
                </Button>
                <a href={getLoginUrl()}>
                  <Button size="sm" className="flex items-center gap-2">
                    <UserPlus size={18} />
                    Sign Up
                  </Button>
                </a>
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
                className="pl-10 bg-background"
              />
            </div>

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="bg-background">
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
                className="flex items-center justify-center gap-2 border-border hover:bg-accent"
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
          <Card className="p-12 text-center border-border bg-card shadow-sm">
            <Search
              size={48}
              className="mx-auto text-muted-foreground mb-4 opacity-50"
            />
            <h3 className="text-xl font-semibold mb-2 text-foreground">
              No services found
            </h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or selecting a different category
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory("");
                setSearchTerm("");
              }}
              className="border-border"
            >
              Clear Filters
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service: any) => (
              <div key={service._id} onClick={handleServiceClick}>
                <Link href={isAuthenticated ? `/services/${service._id}` : "#"}>
                  <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer h-full flex flex-col border-border bg-card shadow-sm">
                    {/* Service Image Area */}
                    <div className="relative h-48 w-full overflow-hidden bg-muted">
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
                      <Badge className="absolute top-3 right-3 bg-background/90 text-foreground backdrop-blur-sm border-border shadow-sm">
                        {service.category}
                      </Badge>
                    </div>

                    {/* Service Info */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors text-foreground">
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
                            <span className="text-sm font-bold text-foreground">
                              4.8
                            </span>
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
          <Card className="w-full max-w-md p-8 shadow-2xl border-border bg-card animate-in fade-in zoom-in duration-200">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <LogIn className="text-primary w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">
                Sign In Required
              </h2>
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
