import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ImagePlus, X, Loader2 } from "lucide-react";

interface ImageUploadProps {
  folder?: string;
  maxImages?: number;
  onUpload: (url: string, publicId: string) => void;
  onDelete?: (publicId: string) => void;
  existingImages?: { url: string; publicId: string }[];
  label?: string;
}

export default function ImageUpload({
  folder = "quettagigs/general",
  maxImages = 5,
  onUpload,
  onDelete,
  existingImages = [],
  label = "Upload Images",
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] =
    useState<{ url: string; publicId: string }[]>(existingImages);

  const uploadMutation = trpc.upload.image.useMutation({
    onSuccess: result => {
      setPreviews(prev => [
        ...prev,
        { url: result.url, publicId: result.publicId },
      ]);
      onUpload(result.url, result.publicId);
      toast.success("Image uploaded");
    },
    onError: err => {
      toast.error(err.message || "Upload failed");
    },
  });

  const deleteMutation = trpc.upload.deleteImage.useMutation({
    onSuccess: (_, vars) => {
      setPreviews(prev => prev.filter(p => p.publicId !== vars.publicId));
      onDelete?.(vars.publicId);
      toast.success("Image removed");
    },
    onError: err => {
      toast.error(err.message || "Delete failed");
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = maxImages - previews.length;
    const toUpload = files.slice(0, remaining);

    if (files.length > remaining) {
      toast.warning(`Only ${remaining} more image(s) allowed`);
    }

    toUpload.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        const base64 = ev.target?.result as string;
        uploadMutation.mutate({ data: base64, folder });
      };
      reader.readAsDataURL(file);
    });

    // Reset input so the same file can be re-selected
    e.target.value = "";
  };

  const isUploading = uploadMutation.isPending;
  const canUploadMore = previews.length < maxImages;

  return (
    <div className="space-y-3">
      {/* Previews grid */}
      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {previews.map(img => (
            <div
              key={img.publicId}
              className="relative group rounded-md overflow-hidden aspect-square"
            >
              <img
                src={img.url}
                alt="Uploaded"
                className="w-full h-full object-cover"
              />
              {onDelete && (
                <button
                  type="button"
                  onClick={() =>
                    deleteMutation.mutate({ publicId: img.publicId })
                  }
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload button */}
      {canUploadMore && (
        <Button
          type="button"
          variant="outline"
          className="w-full border-dashed"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading…
            </>
          ) : (
            <>
              <ImagePlus className="w-4 h-4 mr-2" />
              {label} ({previews.length}/{maxImages})
            </>
          )}
        </Button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
