"use client";

import React, { useState } from "react";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
}

export default function SmartImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  fallbackGradient = "linear-gradient(135deg, #1b1408 0%, #0b1222 55%, #070b14 100%)",
}: SmartImageProps) {
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden ${className}`}
        style={{ background: fallbackGradient }}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 25%, rgba(212,175,55,0.45), transparent 60%)",
          }}
        />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
