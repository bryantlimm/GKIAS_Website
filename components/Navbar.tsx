// components/Navbar.tsx
'use client'; 

import Link from 'next/link';
import Image from 'next/image';
import React, { useState, useEffect } from 'react';

const liveUrl = 'https://www.youtube.com/@gkibungurbakaljemaatalamsu6315/streams';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about-us' },
  { name: 'Warta', href: '/news' },
  { name: 'Kebaktian', href: '/kebaktian' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    // Set fixed position and transparent background, turns solid blue on scroll
    <nav className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 h-16 w-[calc(100%-2rem)] max-w-7xl rounded-4xl transition-all duration-300 ${
      isScrolled
        ? 'bg-blue-900/90 shadow-xl backdrop-blur-lg'
        : 'bg-blue-900/45 shadow-lg backdrop-blur-md'
    }`}>
      <div className="mx-auto h-full px-3 sm:px-5 lg:px-6">
        <div className="flex justify-between items-center h-full">
          
          {/* Logo (Left Side - Desktop) */}
          <div className="flex-shrink-0 ml-2">
            <Link href="/" className="flex items-center">
              <Image 
                src="/main_logo.png" 
                alt="GKIAS Logo" 
                width={90} 
                height={90} 
              />
            </Link>
          </div>

          {/* Desktop Links (Right Side) */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-white hover:text-blue-200 px-3 py-2 text-sm font-medium transition duration-150" 
              >
                {link.name}
              </Link>
            ))}
            
            {/* Online Service Button */}
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 mr-2 inline-flex items-center gap-2 rounded-full bg-white py-2 pl-3 pr-3 text-sm font-medium shadow-sm transition duration-150 hover:bg-blue-50"
            >
              Online Service ▶
            </a>

            {/* Admin Sign In Button */}
            {/* <Link
              href="/admin/login"
              className="bg-blue-600 text-white hover:bg-blue-500 px-3 py-2 rounded-md text-sm font-medium ml-4"
            >
              Admin Sign In
            </Link> */}
          </div>

          {/* Mobile View: Hamburger Menu (Left) and Logo (Right) */}
          <div className="flex items-center sm:hidden">
             {/* Hamburger Button (Left) */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:text-blue-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>

            {/* <Link href="/" className="flex items-center ml-auto">
              <Image 
                src="/main_logo.png" 
                alt="GKIAS Logo" 
                width={32} 
                height={32} 
              />
            </Link> */}
          </div>
        </div>
      </div>

      {/* Mobile Menu Content (Slides open) - Dark background and white text */}
      {isOpen && (
        <div className="sm:hidden absolute top-full left-0 mt-2 w-full rounded-2xl border border-white/15 bg-blue-900/95 pb-2 shadow-xl backdrop-blur-lg">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium transition duration-150"
              >
                {link.name}
              </Link>
            ))}

            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="ml-3 mt-2 inline-flex items-center gap-2 rounded-full bg-white py-2 pl-3 pr-3 text-base font-medium text-gray-900"
            >
              Online Service ▶
            </a>

            {/* Admin Sign In for Mobile */}
            {/* <Link
              href="/admin/login"
              onClick={() => setIsOpen(false)}
              className="bg-blue-600 text-white hover:bg-blue-500 block w-full text-center px-3 py-2 mt-2 rounded-md text-base font-medium"
            >
              Admin Sign In
            </Link> */}
          </div>
        </div>
      )}
    </nav>
  );
}