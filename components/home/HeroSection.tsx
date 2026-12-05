// components/home/HeroSection.tsx
'use client'; // <-- Required for state and intervals

import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';

interface Schedule {
  id: string;
  name: string;
  time: string;
  order: number;
}

interface HeroProps {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrls: string[];
  schedules: Schedule[];
}

export default function HeroSection({ heroTitle, heroSubtitle, heroImageUrls }: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [titleAnimationKey, setTitleAnimationKey] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const heroBackgroundRef = useRef<HTMLDivElement>(null);

  // Auto-play interval
  useEffect(() => {
    if (!heroImageUrls || heroImageUrls.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImageUrls.length);
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, [heroImageUrls]);

  // Restart the title entrance animation whenever the hero re-enters the viewport
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTitleAnimationKey((previousKey) => previousKey + 1);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Update the hero background position from scroll position using requestAnimationFrame for a smooth parallax effect
  useEffect(() => {
    const hero = heroRef.current;
    const background = heroBackgroundRef.current;
    if (!hero || !background) return;

    let frameId = 0;

    const updateParallax = () => {
      frameId = 0;
      const rect = hero.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const offset = Math.max(-180, Math.min(180, rect.top * -0.32));
      background.style.transform = `translate3d(0, ${offset}px, 0) scale(1.16)`;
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

  // Fallback in case no images exist
  const displayImages = Array.isArray(heroImageUrls) 
  ? heroImageUrls 
  : (typeof heroImageUrls === 'string' && heroImageUrls !== '' 
      ? [heroImageUrls] 
      : ['/placeholder-hero.jpg']);

  return (
    <section ref={heroRef} className="relative h-[60vh] md:h-[87vh] flex items-center justify-center text-white overflow-hidden">
      
      {/* Background Carousel Images */}
      <div ref={heroBackgroundRef} className="absolute inset-0 will-change-transform">
      {displayImages.map((url, index) => (
        <div 
          key={url + index}
          className={`absolute inset-0 transition-opacity duration-1500 ease-out ${
            index === currentSlide ? 'opacity-100 z-0' : 'opacity-0 -z-10'
          }`}
        >
          <Image
            src={url}
            alt={`GKIAS Background ${index + 1}`}
            fill
            style={{ objectFit: 'cover' }}
            priority={index === 0}
          />
        </div>
      ))}
      </div>

      {/* Dark Overlay for better text visibility */}
      <div className="absolute inset-0 bg-black opacity-50 z-10"></div>
      
      {/* Carousel Indicators (Dots at the bottom) */}
      {/* {displayImages.length > 1 && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {displayImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide ? 'bg-white scale-110' : 'bg-white/50 hover:bg-white/80'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )} */}
      
      {/* Content Container (z-index 20) */}
      <div className="relative z-20 max-w-6xl mx-auto p-4 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Title + Subtitle (Left Side) */}
        <div key={titleAnimationKey} className="md:w-1/2 text-center md:text-left">
          <h1 className="hero-title-enter text-4xl md:text-6xl font-extrabold leading-tight shadow-text">
            {heroTitle}
          </h1>
          {heroSubtitle && (
            <p
              className="hero-title-enter mt-2 text-xl md:text-3xl font-medium leading-snug text-white/90 shadow-text"
              style={{ animationDelay: '0.2s', animationFillMode: 'both' }}
            >
              {heroSubtitle}
            </p>
          )}
        </div>

        {/* Services Schedule (Right Side) */}
        {/* <div className="md:w-1/2 bg-white/90 p-6 md:p-8 rounded-xl shadow-2xl text-blue-900">
          <h2 className="text-2xl font-bold mb-4 border-b-2 border-blue-200 pb-2">Jadwal Kebaktian</h2>
          <ul className="space-y-3">
            {schedules.map((s) => (
              <li key={s.id} className="flex justify-between text-base md:text-xl"> 
                <span className="font-semibold text-sm md:text-lg">{s.name}</span>
                <span className="font-medium text-blue-700 text-base md:text-xl">{s.time}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 text-center">
            <Link href="/kebaktian" className="inline-block bg-blue-600 text-white font-semibold py-2 px-6 rounded-full hover:bg-blue-700 transition duration-300">
              View More &rarr;
            </Link>
          </div>
        </div> */}

      </div>
    </section>
  );
}