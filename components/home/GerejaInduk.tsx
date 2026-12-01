// components/home/GerejaInduk.tsx
import Image from 'next/image';
import Link from "next/link";
import RevealOnView from '@/components/RevealOnView';

interface GerejaIndukProps {
  gerejaIndukTitle: string;
  gerejaIndukDescription: string;
  gerejaIndukImageUrl: string;
}

export default function GerejaInduk({ gerejaIndukTitle, gerejaIndukDescription, gerejaIndukImageUrl }: GerejaIndukProps) {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="https://gkibungur.or.id" target="_blank" rel="noopener noreferrer">
            <div className="overflow-hidden md:flex md:items-center">
          
              {/* Image (Left Side) */}
              <RevealOnView className="md:w-1/3">
                <div className="relative h-64 md:h-80">
                  <Image className="rounded-xl"
                    src={gerejaIndukImageUrl}
                    alt={gerejaIndukTitle}
                    layout="fill"
                    objectFit="cover"
                  />
                </div>
              </RevealOnView>
              
              {/* Content (Right Side) */}
              <RevealOnView className="md:w-2/3">
                <div className="p-8 md:p-12">
                  <h2 className="text-4xl font-extrabold text-blue-900 mb-3">{gerejaIndukTitle}</h2>
                  <p className="text-xl text-blue-600 font-medium mb-4">Gereja Induk Kami</p>
                  <p className="text-gray-700 leading-relaxed">{gerejaIndukDescription}</p>
                </div>
              </RevealOnView>
            </div>
          </Link>
      </div>
    </section>
  );
}