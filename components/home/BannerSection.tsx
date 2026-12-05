// components/home/BannerSection.tsx
'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

interface BannerSectionProps {
  imageUrls: string[];
  title: string;
  description: string;
}

export default function BannerSection({ imageUrls = [], title = '', description = '' }: BannerSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (imageUrls.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % imageUrls.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [imageUrls]);

  const hasText = Boolean(title.trim() || description.trim());
  if (!imageUrls.length && !hasText) return null;

  return (
    <section className="bg-white py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!imageUrls.length ? (
          <div className="mx-auto max-w-3xl text-left md:text-center">
            {title && (
              <h2 className="text-3xl font-extrabold text-blue-900 md:text-4xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-4 text-base leading-relaxed text-gray-700 md:text-lg">
                {description}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:items-center md:gap-10">
            <div className="order-1 text-center md:order-2 md:text-left">
              {title && (
                <h2 className="text-3xl font-extrabold text-blue-900 md:text-4xl">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-4 text-base leading-relaxed text-gray-700 md:text-lg">
                  {description}
                </p>
              )}
            </div>

            <div className="order-2 relative isolate h-[220px] w-full overflow-hidden rounded-[24px] bg-white ring-1 ring-black/5 sm:h-[320px] md:order-1 md:h-[420px]">
              {imageUrls.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className={`absolute inset-0 overflow-hidden rounded-[24px] transition-opacity duration-1000 ease-in-out ${
                    index === currentSlide ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                >
                  <Image
                    src={url}
                    alt={`Banner ${index + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 60vw"
                    className="rounded-2xl object-cover"
                    priority={index === 0}
                  />
                </div>
              ))}

              {imageUrls.length > 1 && (
                <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full bg-black/20 px-3 py-2 backdrop-blur-sm">
                  {imageUrls.map((url, index) => (
                    <button
                      key={`${url}-indicator-${index}`}
                      type="button"
                      onClick={() => setCurrentSlide(index)}
                      aria-label={`Tampilkan banner ${index + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        index === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/60 hover:bg-white/90'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}