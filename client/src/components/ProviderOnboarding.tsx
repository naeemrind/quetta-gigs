import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User,
  FileText,
  Briefcase,
  CheckCircle,
  ArrowRight,
  Upload,
  X,
  Camera,
} from "lucide-react";
import { CATEGORIES } from "@shared/constants";
import { trpc } from "@/lib/trpc";

interface ProviderOnboardingProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

export default function ProviderOnboarding({
  open,
  onOpenChange,
  onComplete,
}: ProviderOnboardingProps) {
  const [step, setStep] = useState(1);
  const [profileData, setProfileData] = useState({
    profileImage: "",
    name: "",
    bio: "",
    selectedCategories: [] as string[],
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const updateProfileMutation = trpc.providerProfiles.create.useMutation();

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setProfileData((prev) => ({
          ...prev,
          profileImage: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCategory = (categoryValue: string) => {
    setProfileData((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(categoryValue)
        ? prev.selectedCategories.filter((c) => c !== categoryValue)
        : [...prev.selectedCategories, categoryValue],
    }));
  };

  const handleNext = () => {
    if (step === 1 && !profileData.name.trim()) {
      alert("Please enter your name");
      return;
    }
    if (step === 2 && !profileData.bio.trim()) {
      alert("Please tell us about yourself");
      return;
    }
    if (step === 3 && profileData.selectedCategories.length === 0) {
      alert("Please select at least one service category");
      return;
    }
    setStep(step + 1);
  };

  const handleComplete = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        bio: profileData.bio,
        serviceCategories: profileData.selectedCategories,
        profileImage: profileData.profileImage,
      });
      onOpenChange(false);
      onComplete?.();
    } catch (error) {
      alert("Failed to save profile. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Briefcase className="text-primary" size={28} />
            Complete Your Profile
          </DialogTitle>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Step {step} of {totalSteps}
            </span>
            <span className="font-semibold text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step 1: Profile Picture */}
        {step === 1 && (
          <div className="space-y-6 py-6">
            <div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <User className="text-primary" size={24} />
                Let's Start with Your Profile
              </h3>
              <p className="text-muted-foreground">
                Add a profile picture and your name so customers can recognize you
              </p>
            </div>

            {/* Profile Picture Upload */}
            <div className="flex flex-col items-center gap-4">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover border-4 border-primary"
                  />
                  <button
                    onClick={() => {
                      setImagePreview(null);
                      setProfileData((prev) => ({
                        ...prev,
                        profileImage: "",
                      }));
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="w-32 h-32 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center">
                  <Camera className="text-muted-foreground" size={40} />
                </div>
              )}

              <label className="cursor-pointer">
                <Button
                  type="button"
                  variant="outline"
                  className="flex items-center gap-2"
                  asChild
                >
                  <span>
                    <Upload size={18} />
                    {imagePreview ? "Change Photo" : "Upload Photo"}
                  </span>
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                JPG, PNG or GIF (max 5MB)
              </p>
            </div>

            {/* Name Input */}
            <div>
              <label className="text-sm font-medium">Your Full Name *</label>
              <Input
                value={profileData.name}
                onChange={(e) =>
                  setProfileData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g., Ahmed Hassan"
                className="mt-2"
              />
            </div>

            <Button onClick={handleNext} className="w-full flex items-center justify-center gap-2">
              Next
              <ArrowRight size={18} />
            </Button>
          </div>
        )}

        {/* Step 2: Bio */}
        {step === 2 && (
          <div className="space-y-6 py-6">
            <div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <FileText className="text-primary" size={24} />
                Tell Us About Yourself
              </h3>
              <p className="text-muted-foreground">
                Write a brief bio so customers know your experience and expertise
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Your Bio *</label>
              <Textarea
                value={profileData.bio}
                onChange={(e) =>
                  setProfileData((prev) => ({
                    ...prev,
                    bio: e.target.value,
                  }))
                }
                placeholder="e.g., I'm a professional plumber with 10 years of experience. I specialize in fixing leaks, installing pipes, and bathroom renovations. Available 24/7 for emergencies."
                rows={5}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-2">
                {profileData.bio.length}/300 characters
              </p>
            </div>

            {/* Bio Tips */}
            <Card className="bg-primary/5 border-primary/20 p-4">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <CheckCircle size={16} className="text-primary" />
                Tips for a Great Bio
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Mention your years of experience</li>
                <li>• Highlight your specialties</li>
                <li>• Include your availability (24/7, weekends, etc.)</li>
                <li>• Be honest and friendly</li>
              </ul>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={() => setStep(step - 1)}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button onClick={handleNext} className="flex-1 flex items-center justify-center gap-2">
                Next
                <ArrowRight size={18} />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Service Categories */}
        {step === 3 && (
          <div className="space-y-6 py-6">
            <div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Briefcase className="text-primary" size={24} />
                What Services Do You Offer?
              </h3>
              <p className="text-muted-foreground">
                Select all the service categories you're skilled in. You can add more later.
              </p>
            </div>

            {/* Category Grid */}
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map((category) => (
                <Card
                  key={category.value}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    profileData.selectedCategories.includes(category.value)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary"
                  }`}
                  onClick={() => toggleCategory(category.value)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{category.label}</span>
                    {profileData.selectedCategories.includes(category.value) && (
                      <CheckCircle className="text-primary" size={20} />
                    )}
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setStep(step - 1)}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button onClick={handleNext} className="flex-1 flex items-center justify-center gap-2">
                Next
                <ArrowRight size={18} />
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Review & Complete */}
        {step === 4 && (
          <div className="space-y-6 py-6">
            <div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <CheckCircle className="text-primary" size={24} />
                Review Your Profile
              </h3>
              <p className="text-muted-foreground">
                Everything looks good? Let's get you started!
              </p>
            </div>

            {/* Review Summary */}
            <Card className="bg-muted/50 p-6 space-y-4">
              {imagePreview && (
                <div className="flex justify-center">
                  <img
                    src={imagePreview}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-4 border-primary"
                  />
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-semibold text-lg">{profileData.name}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Bio</p>
                <p className="text-sm leading-relaxed">{profileData.bio}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Service Categories</p>
                <div className="flex flex-wrap gap-2">
                  {profileData.selectedCategories.map((catValue) => {
                    const category = CATEGORIES.find((c) => c.value === catValue);
                    return (
                      <Badge key={catValue} variant="secondary">
                        {category?.label}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            </Card>

            {/* Benefits */}
            <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 p-4">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                What's Next?
              </h4>
              <ul className="text-sm text-green-900 dark:text-green-100 space-y-1">
                <li>✓ Your profile is now live</li>
                <li>✓ Start browsing job opportunities</li>
                <li>✓ Create service listings to attract customers</li>
                <li>✓ Build your reputation with great work</li>
              </ul>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={() => setStep(step - 1)}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleComplete}
                disabled={updateProfileMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <div className="animate-spin">⏳</div>
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Complete Profile
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
