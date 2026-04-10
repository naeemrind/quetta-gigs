import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, Star, MapPin, MessageCircle } from "lucide-react";
import { Link } from "wouter";

export default function ProviderProfile() {
  const { providerId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const userId = providerId || "";

  const { data: profile, isLoading: profileLoading } =
    trpc.provider.getProfile.useQuery({
      userId,
    });

  const { data: services, isLoading: servicesLoading } =
    trpc.services.list.useQuery({
      providerId: userId,
    });

  const { data: reviews, isLoading: reviewsLoading } =
    trpc.reviews.getProviderReviews.useQuery({
      providerId: userId,
    });

  if (profileLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-orange-500" />
      </div>
    );
  }

  const avgRating = profile?.averageRating
    ? (profile.averageRating / 10).toFixed(1)
    : "0";

  // Safely fallback for properties that might not be strongly typed in the Mongoose Schema yet
  const totalReviews = reviews?.length || 0;
  const serviceArea = (profile as any)?.serviceArea || profile?.location;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <Link href="/services">
          <Button variant="outline" className="mb-6">
            ← Back to Services
          </Button>
        </Link>

        {/* Profile Header */}
        <Card className="p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 bg-orange-200 rounded-full flex items-center justify-center text-4xl">
                👤
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">Service Provider</h1>
                <p className="text-gray-600 mb-4">ID: {userId}</p>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-2xl font-bold">{avgRating}</span>
                    <span className="text-gray-600">
                      ({totalReviews} reviews)
                    </span>
                  </div>
                </div>

                {profile?.bio && (
                  <p className="text-gray-700 mb-4">{profile.bio}</p>
                )}

                {serviceArea && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {serviceArea}
                  </div>
                )}
              </div>
            </div>

            {isAuthenticated && String(user?._id) !== String(userId) && (
              <Link href={`/chat/${userId}`}>
                <Button>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
              </Link>
            )}
          </div>
        </Card>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">Total Services</p>
            <p className="text-3xl font-bold">{services?.length || 0}</p>
          </Card>
          <Card className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">Rating</p>
            <div className="flex items-center justify-center gap-2">
              <p className="text-3xl font-bold">{avgRating}</p>
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            </div>
          </Card>
          <Card className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-2">Reviews</p>
            <p className="text-3xl font-bold">{totalReviews}</p>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="services" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="space-y-4">
            {servicesLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin w-8 h-8 text-orange-500" />
              </div>
            ) : services && services.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {services.map(service => (
                  <Link
                    key={String(service._id)}
                    href={`/services/${String(service._id)}`}
                  >
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer p-6">
                      <h3 className="text-lg font-bold mb-2">
                        {service.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {service.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-orange-600">
                          PKR {(service.price / 100).toFixed(0)}
                        </div>
                        <Badge variant="outline">{service.priceType}</Badge>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-gray-600">No services available</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4">
            {reviewsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin w-8 h-8 text-orange-500" />
              </div>
            ) : reviews && reviews.length > 0 ? (
              reviews.map(review => (
                <Card key={String(review._id)} className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-yellow-400 text-yellow-400"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {review.comment && (
                    <p className="text-gray-700">{review.comment}</p>
                  )}
                </Card>
              ))
            ) : (
              <Card className="p-8 text-center">
                <p className="text-gray-600">No reviews yet</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
