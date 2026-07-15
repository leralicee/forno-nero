'use client';

import { useState } from 'react';
import type { ImageAsset } from '@/lib/content';

interface SiteImageProps {
  image: ImageAsset;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export default function SiteImage({
  image,
  className = '',
  priority = false,
  sizes,
}: SiteImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-carbone ${className}`}>
      {!failed ? (
        <img
          src={image.src}
          alt={image.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          {...(priority ? { fetchPriority: 'high' as const } : {})}
          sizes={sizes}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={image.alt}
          className="absolute inset-0 flex flex-col justify-end p-4"
          style={{
            background:
              'radial-gradient(120% 90% at 50% 120%, rgba(232,93,4,0.28), rgba(90,26,9,0.18) 38%, #16110e 72%)',
          }}
        >
          {image.prompt && (
            <div className="max-w-md">
              <span className="block font-mono text-[0.62rem] uppercase tracking-[0.2em] text-ember/80">
                Higgsfield · {image.size ?? ''} · {image.src}
              </span>
              <p className="mt-1.5 font-body text-[0.7rem] leading-relaxed text-cenere/55">
                {image.prompt}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
