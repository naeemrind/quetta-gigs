import { useParams } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Loader2,
  Star,
  MessageCircle,
  ArrowLeft,
  Wrench,
  Clock,
  Banknote,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function ServiceDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const serviceId = id || "";

  const [selectedImage, setSelectedImage] = useState<string>("");

  const { data: serviceData, isLoading } = trpc.services.getDetail.useQuery(
    { id: serviceId },
    { enabled: !!serviceId }
  );

  const { data: providerProfile } = trpc.provider.getProfile.useQuery(
    {
      userId: serviceData?.service.providerId
        ? String(serviceData.service.providerId)
        : "",
    },
    { enabled: !!serviceData?.service.providerId }
  );

  const { data: reviews } = trpc.reviews.getProviderReviews.useQuery(
    {
      providerId: serviceData?.service.providerId
        ? String(serviceData.service.providerId)
        : "",
    },
    { enabled: !!serviceData?.service.providerId }
  );

  // Set initial selected image when data loads
  useEffect(() => {
    if (serviceData?.images && serviceData.images.length > 0) {
      setSelectedImage(serviceData.images[0].imageUrl);
    }
  }, [serviceData]);

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Loader2 className="animate-spin w-12 h-12 text-primary" />
      </div>
    );
  }

  if (!serviceData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Wrench className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Service Not Found
        </h2>
        <p className="text-gray-500 mb-6">
          The service you are looking for does not exist or was removed.
        </p>
        <Link href="/services">
          <Button className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Services
          </Button>
        </Link>
      </div>
    );
  }

  const { service, images } = serviceData;
  const avgRating = providerProfile?.averageRating
    ? (providerProfile.averageRating / 10).toFixed(1)
    : "New";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <Link href="/services">
          <Button
            variant="ghost"
            className="mb-6 gap-2 text-muted-foreground hover:text-foreground pl-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Services
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Left Column: Service Details & Gallery ── */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title Section */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
                {service.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-primary font-bold">
                      {providerProfile?.userId
                        ?.toString()
                        .slice(-2)
                        .toUpperCase() || "P"}
                    </span>
                  </div>
                  <span className="font-medium text-slate-900">
                    Verified Provider
                  </span>
                </div>
                <div className="flex items-center gap-1 text-yellow-600 font-semibold">
                  <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  {avgRating}{" "}
                  <span className="text-slate-500 font-normal">
                    ({providerProfile?.totalReviews || 0} reviews)
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Image Gallery */}
            {images.length > 0 ? (
              <Card className="overflow-hidden border-border shadow-sm p-1 bg-card">
                <div className="aspect-video bg-muted rounded-md overflow-hidden relative flex items-center justify-center">
                  <img
                    src={selectedImage}
                    alt={service.title}
                    className="object-contain w-full h-full max-h-[500px]"
                  />
                </div>

                {images.length > 1 && (
                  <div className="flex gap-2 p-2 overflow-x-auto mt-1">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(img.imageUrl)}
                        className={`relative w-24 h-20 shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                          selectedImage === img.imageUrl
                            ? "border-primary opacity-100 ring-2 ring-primary/20 ring-offset-1"
                            : "border-transparent opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img.imageUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            ) : (
              <div className="aspect-video bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                <Wrench className="w-16 h-16 mb-4 opacity-50" />
                <p>No portfolio images provided yet.</p>
              </div>
            )}

            {/* About This Service */}
            <Card className="p-6 sm:p-8 shadow-sm">
              <h2 className="text-2xl font-bold mb-6">About This Service</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-lg">
                  {service.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-8 pt-8 border-t border-slate-100">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Category</p>
                  <p className="font-semibold text-slate-900">
                    {service.category}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Service Type</p>
                  <p className="font-semibold text-slate-900 capitalize">
                    {service.priceType}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Delivery Time</p>
                  <p className="font-semibold text-slate-900">
                    {service.deliveryTime}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Status</p>
                  <div className="flex items-center gap-1.5 font-semibold text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    {service.isActive ? "Available" : "Unavailable"}
                  </div>
                </div>
              </div>
            </Card>

            {/* Reviews Section */}
            {reviews && reviews.length > 0 && (
              <div className="pt-4">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  Customer Reviews
                  <Badge
                    variant="secondary"
                    className="ml-2 bg-slate-200 text-slate-700"
                  >
                    {reviews.length}
                  </Badge>
                </h2>
                <div className="space-y-4">
                  {reviews.map(review => (
                    <Card
                      key={String(review._id)}
                      className="p-6 shadow-sm border-slate-200"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold">
                            {String(review.reviewerId).slice(-2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 text-sm">
                              Customer
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-md border border-yellow-100">
                          <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                          <span className="font-bold text-yellow-700 text-sm">
                            {review.rating}.0
                          </span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-slate-700 leading-relaxed">
                          "{review.comment}"
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Right Column: Pricing & Provider Sticky Card ── */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Pricing Card */}
              <Card className="p-6 shadow-md border-primary/20">
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-900 text-lg">
                      Standard Rate
                    </h3>
                    <Badge
                      variant="outline"
                      className="bg-primary/5 text-primary border-primary/20"
                    >
                      {service.priceType}
                    </Badge>
                  </div>
                  <div className="flex items-end gap-1 mb-4">
                    <span className="text-4xl font-extrabold text-slate-900">
                      <span className="text-xl text-slate-500 font-medium mr-1">
                        PKR
                      </span>
                      {(service.price / 100).toFixed(0)}
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-slate-600 text-sm">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>
                        Delivery in <b>{service.deliveryTime}</b>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 text-sm">
                      <Banknote className="w-4 h-4 text-slate-400" />
                      <span>Secure payments via QuettaGigs</span>
                    </div>
                  </div>

                  {isAuthenticated ? (
                    user?._id !== service.providerId ? (
                      <Link href={`/chat/${service.providerId}`}>
                        <Button className="w-full h-12 text-lg shadow-sm gap-2">
                          <MessageCircle className="w-5 h-5" />
                          Contact Provider
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/services/${service._id}/edit`}>
                        <Button
                          variant="outline"
                          className="w-full h-12 text-lg"
                        >
                          Edit My Service
                        </Button>
                      </Link>
                    )
                  ) : (
                    <a href={getLoginUrl()} className="block">
                      <Button className="w-full h-12 text-lg shadow-sm gap-2">
                        Sign in to Contact
                      </Button>
                    </a>
                  )}
                </div>
              </Card>

              {/* Provider Profile Snippet */}
              {providerProfile && (
                <Card className="p-6 shadow-sm border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-4">
                    About the Provider
                  </h3>

                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-3 relative">
                      {providerProfile.profileImage ? (
                        <img
                          src={providerProfile.profileImage}
                          alt="Provider"
                          className="w-full h-full rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <span className="text-3xl">👤</span>
                      )}
                      <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>
                    <p className="font-bold text-lg text-slate-900">
                      Provider{" "}
                      {service.providerId.toString().slice(-4).toUpperCase()}
                    </p>

                    {providerProfile.location && (
                      <div className="flex items-center gap-1 text-slate-500 text-sm mt-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {providerProfile.location}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-4 text-center divide-x divide-slate-100 border-y border-slate-100 py-3">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Rating</p>
                      <p className="font-bold text-slate-900 flex items-center justify-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                        {avgRating}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">
                        Completed Jobs
                      </p>
                      <p className="font-bold text-slate-900">
                        {providerProfile.totalJobs || 0}
                      </p>
                    </div>
                  </div>

                  {providerProfile.bio && (
                    <p className="text-sm text-slate-600 line-clamp-3 mb-4 text-center italic">
                      "{providerProfile.bio}"
                    </p>
                  )}

                  <Link href={`/profile/${service.providerId}`}>
                    <Button
                      variant="outline"
                      className="w-full text-slate-700 bg-slate-50 hover:bg-slate-100"
                    >
                      View Full Profile
                    </Button>
                  </Link>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
