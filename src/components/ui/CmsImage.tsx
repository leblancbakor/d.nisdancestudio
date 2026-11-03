import Image from "next/image";
import { isExternalImage, type ResolvedImage } from "@/lib/images";

type Props = {
  image: ResolvedImage | null;
  /** Responsive sizes hint, e.g. "(min-width: 768px) 33vw, 260px". */
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Default focal point when the editor has not set a hotspot. */
  position?: string;
  /** Override alt (e.g. "" when the image is decorative in this spot). */
  alt?: string;
};

// Fills its (relative) parent. Empty frame keeps the layout when no photo is set.
export function CmsImage({ image, sizes, className = "", priority, position, alt }: Props) {
  if (!image) return <div aria-hidden="true" className={`absolute inset-0 bg-surface ${className}`} />;
  return (
    <Image
      src={image.src}
      alt={alt ?? image.alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={isExternalImage(image.src)}
      placeholder={image.blurDataURL ? "blur" : "empty"}
      blurDataURL={image.blurDataURL}
      style={{ objectPosition: image.position ?? position ?? "50% 50%" }}
      className={`object-cover ${className}`}
    />
  );
}
