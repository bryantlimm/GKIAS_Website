// app/page.tsx
import HeroSection from '@/components/home/HeroSection';
import NewsSection from '@/components/home/NewsSection';
import VisiMisi from '@/components/home/VisiMisi';
import GerejaInduk from '@/components/home/GerejaInduk';
import JadwalKebaktian from '@/components/home/JadwalKebaktian';
import PhotoSection from '@/components/home/PhotoSection'; // <-- Import the new component
import BannerSection from '@/components/home/BannerSection';
import {
  getHomePageSettings,
  getServiceSchedules,
  getLatestNews,
  getBannerSection,
  getPhotoSection,
} from '@/lib/data';
// for retreat purposes

export const dynamic = 'force-dynamic';

export default async function Home() {

  // Everything on this page comes from the REST API
  const [settings, schedules, latestNews, banner, photoData] = await Promise.all([
    getHomePageSettings(),
    getServiceSchedules(),
    getLatestNews(),
    getBannerSection(),
    getPhotoSection(),
  ]);

  const bannerImageUrls = banner.imageUrls;
  const bannerTitle = banner.title;
  const bannerDescription = banner.description;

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