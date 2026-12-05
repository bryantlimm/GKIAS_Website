'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealOnViewProps {
  children: ReactNode;
  className?: string;
  threshold?: number;
}

export default function RevealOnView({ children, className = '', threshold = 0.2 }: RevealOnViewProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div ref={elementRef} className={`${className} ${isVisible ? 'viewport-enter' : 'viewport-hidden'}`}>
      {children}
    </div>
  );
}
