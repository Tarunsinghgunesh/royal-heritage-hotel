"use client";

import React, { useEffect, useState } from "react";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  fallbackGradient?: string;
}

const DEFAULT_LOCAL_FALLBACK = "/images/fine_dining_1796797395079.jpg";

export default function SmartImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  fallbackSrc = DEFAULT_LOCAL_FALLBACK,
  fallbackGradient = "linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 55%, #FECDD3 100%)",
}: SmartImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setErrored(false);
  }, [src, fallbackSrc]);

  if (errored || !currentSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden ${className}`}
        style={{ background: fallbackGradient }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (currentSrc !== fallbackSrc && fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setErrored(true);
        }
      }}
      className={className}
    />
  );
}
