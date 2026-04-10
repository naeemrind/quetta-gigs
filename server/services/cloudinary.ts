import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResponse {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

/**
 * Upload an image to Cloudinary
 * @param file - File buffer or URL
 * @param folder - Folder name in Cloudinary (e.g., 'quettagigs/services')
 * @returns Upload response with URL and public ID
 */
export async function uploadImage(file: Buffer | string, folder: string): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) {
          reject(new Error(`Cloudinary upload failed: ${error.message}`));
        } else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
          });
        }
      }
    );

    if (typeof file === "string") {
      // If file is a URL, use fetch to get the buffer
      fetch(file)
        .then((res) => res.arrayBuffer())
        .then((buffer) => uploadStream.end(Buffer.from(buffer)))
        .catch((err) => reject(err));
    } else {
      // If file is a buffer, write directly
      uploadStream.end(file);
    }
  });
}

/**
 * Delete an image from Cloudinary
 * @param publicId - Public ID of the image
 */
export async function deleteImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error: any) {
    throw new Error(`Failed to delete image: ${error.message}`);
  }
}

/**
 * Get a signed URL for an image (for restricted access)
 * @param publicId - Public ID of the image
 * @param expiresIn - Expiration time in seconds (default: 1 hour)
 */
export function getSignedUrl(publicId: string, expiresIn: number = 3600): string {
  const timestamp = Math.floor(Date.now() / 1000) + expiresIn;
  const signature = cloudinary.utils.api_sign_request(
    {
      public_id: publicId,
      timestamp: timestamp,
    },
    process.env.CLOUDINARY_API_SECRET || ""
  );

  return cloudinary.url(publicId, {
    sign_url: true,
    type: "authenticated",
    resource_type: "image",
  });
}

/**
 * Transform an image URL (resize, crop, etc.)
 * @param publicId - Public ID of the image
 * @param transformations - Cloudinary transformation object
 */
export function getTransformedUrl(publicId: string, transformations: any = {}): string {
  return cloudinary.url(publicId, {
    ...transformations,
    secure: true,
  });
}
