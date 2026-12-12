"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./landing-photo.module.css";

interface LandingPhotoProps {
  src: string;
  alt: string;
  /** CSS aspect-ratio of the frame, e.g. "4/3". Omit to fill the parent. */
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Zooms 1.02 inside the frame when an ancestor link or card is hovered. */
  hoverZoom?: boolean;
  /** CSS object-position, to keep the subject off the words. */
  position?: string;
  /** Encoding quality; must be listed in images.qualities (next.config.ts). */
  quality?: number;
}

/**
 * A landing photograph in a fixed frame. If the file is missing, the frame shows a brand surface
 * (never an empty box) until the owner's image is saved at the same path.
 */
export function LandingPhoto({
  src,
  alt,
  ratio,
  sizes = "100vw",
  priority,
  className = "",
  hoverZoom,
  position,
  quality,
}: LandingPhotoProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`${styles.frame} ${hoverZoom ? styles.zoom : ""} ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      {failed ? (
        <div className={styles.fallback} role="img" aria-label={alt} />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          quality={quality}
          className={styles.img}
          style={position ? { objectPosition: position } : undefined}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
