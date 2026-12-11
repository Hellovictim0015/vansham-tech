"use client";

import React, { useEffect, useState } from "react";
import { galleryService } from "@/services/api/gallery.service";

/** <img> for a private gallery photo: fetches it with the login token, shows it via an object URL. */
export function AuthImage({ id, alt, className }: { id: number; alt: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let url: string | null = null;
    let dead = false;
    galleryService
      .imageBlob(id)
      .then((b) => {
        if (dead) return;
        url = URL.createObjectURL(b);
        setSrc(url);
      })
      .catch(() => {});
    return () => {
      dead = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  if (!src) return <div className={`${className ?? ""} animate-pulse bg-parchment-deep/60`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />;
}
