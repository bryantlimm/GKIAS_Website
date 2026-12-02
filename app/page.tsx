// app/page.tsx
import HeroSection from '@/components/home/HeroSection';
import NewsSection from '@/components/home/NewsSection';
import VisiMisi from '@/components/home/VisiMisi';
import GerejaInduk from '@/components/home/GerejaInduk';
import JadwalKebaktian from '@/components/home/JadwalKebaktian';
import PhotoSection from '@/components/home/PhotoSection'; // <-- Import the new component
import BannerSection from '@/components/home/BannerSection';
import { getHomePageSettings, getServiceSchedules, getLatestNews } from '@/lib/data';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore'; 
// for retreat purposes

export const dynamic = 'force-dynamic';

export default async function Home() {
  
  // 1. Fetch the normal data
  const [settings, schedules, latestNews] = await Promise.all([
    getHomePageSettings(),
    getServiceSchedules(),
    getLatestNews(),
  ]);

  // 2. Fetch banner and photo section data
  let bannerImageUrls: string[] = [];
  let bannerTitle = '';
  let bannerDescription = '';
  let photoData: { title: string; description: string; imageUrls: string[] } = {
    title: '',
    description: '',
    imageUrls: [],
  };

  try {
    const [bannerDoc, photoDoc] = await Promise.all([
      getDoc(doc(db, 'settings', 'bannerSection')),
      getDoc(doc(db, 'settings', 'photoSection')),
    ]);
    
    if (bannerDoc.exists()) {
      const bannerData = bannerDoc.data();
      bannerImageUrls = Array.isArray(bannerData.imageUrls) ? bannerData.imageUrls : [];
      bannerTitle = typeof bannerData.title === 'string' ? bannerData.title : '';
      bannerDescription = typeof bannerData.description === 'string' ? bannerData.description : '';
    }
    if (photoDoc.exists()) {
      const photoRawData = photoDoc.data() as { title?: string; description?: string; imageUrls?: string[] };
      photoData = {
        title: photoRawData.title || '',
        description: photoRawData.description || '',
        imageUrls: Array.isArray(photoRawData.imageUrls) ? photoRawData.imageUrls : []
      };
    }
  } catch (e) {
    console.error("Failed to fetch extra section data", e);
  }

  if (!settings) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center pt-20">
        <p className="text-xl text-red-500">Error: Home page settings data is missing.</p>
      </div>
    );
  }

  // Debug logging
  console.log("Home page - photoData:", photoData);
  console.log("Home page - photoData.imageUrls:", photoData.imageUrls);

  return (
    <main>
      <HeroSection 
        heroTitle={settings.heroTitle} 
        heroSubtitle={settings.heroSubtitle} 
        heroImageUrls={settings.heroImageUrls}
        schedules={schedules.slice(0, 3)} 
      />

      <BannerSection 
        imageUrls={bannerImageUrls} 
        title={bannerTitle} 
        description={bannerDescription} 
      />

      {/* <RetreatBanner /> */}

      <NewsSection latestNews={latestNews} />
      
      {/* <JadwalKebaktian 
        heroImageUrls={settings.heroImageUrls}
        schedules={schedules.slice(0, 3)} 
      /> */}

      <JadwalKebaktian schedules={schedules.slice(0, 3)} />

      <PhotoSection 
        title={photoData.title}
        description={photoData.description}
        imageUrls={photoData.imageUrls}
      />

      <VisiMisi visi={settings.visi} misi={settings.misi} />

      <GerejaInduk 
        gerejaIndukTitle={settings.gerejaIndukTitle}
        gerejaIndukDescription={settings.gerejaIndukDescription}
        gerejaIndukImageUrl={settings.gerejaIndukImageUrl} 
      />
    </main>
  );
}