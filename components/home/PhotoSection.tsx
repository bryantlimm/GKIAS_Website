// components/home/PhotoSection.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import RevealOnView from '@/components/RevealOnView';

interface PhotoSectionProps {
  title?: string;
  description?: string;
  imageUrls: string[];
}

export default function PhotoSection({ title, description, imageUrls = [] }: PhotoSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  // Auto-play interval
  useEffect(() => {
    if (!imageUrls || imageUrls.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % imageUrls.length);
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, [imageUrls]);

  // Fallback if no images are uploaded yet
  const displayImages = Array.isArray(imageUrls)
  ? imageUrls
  : (typeof imageUrls === 'string' && imageUrls !== '' 
      ? [imageUrls] 
      : ['/placeholder-hero.jpg']);

  // Parallax scrolling effect
  useEffect(() => {
    const section = sectionRef.current;
    const background = backgroundRef.current;
    if (!section || !background) return;

    let frameId = 0;

    const updateParallax = () => {
      frameId = 0;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const offset = Math.max(-70, Math.min(70, (window.innerHeight - rect.top) * 0.08 - 40));
      background.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
    };

    const handleScroll = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[50vh] md:h-[60vh] flex items-center justify-center text-white overflow-hidden py-20">
    
      {/* Parallax Background Layer */}
        <div 
            ref={backgroundRef}
            className="absolute inset-0 w-full h-full will-change-transform"
        >
            {/* Background Carousel Images */}
            {displayImages.map((url, index) => (
            <div 
                key={url + index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                index === currentSlide ? 'opacity-100 z-0' : 'opacity-0 -z-10'
                }`}
            >
                    <Image
                    src={url}
                    alt={`GKIAS Gallery ${index + 1}`}
                    fill
                    unoptimized
                    priority={index === 0}
                    style={{ objectFit: 'cover', objectPosition: 'center' }}
                    onError={() => console.error(`Failed to load image: ${url}`)}
                    />
                </div>
                ))}
            </div>

      {/* Dark Overlay for text visibility */}
      <div className="absolute inset-0 bg-black opacity-60 z-10"></div>
      
        {/* Content Container (z-index 20) */}
        <div className="relative z-20 max-w-4xl mx-auto p-6 text-center">
          {title && (
            <RevealOnView>
              <h2 className="text-3xl md:text-5xl font-bold mb-4 shadow-text">
                {title}
              </h2>
            </RevealOnView>
          )}
          {description && (
            <RevealOnView>
              <p className="text-lg md:text-xl font-medium shadow-text">
                {description}
              </p>
            </RevealOnView>
          )}
        </div>
    </section>
  );
}