// lib/data.ts
// Server-side data for the public pages. Everything here comes from the REST API
// (see lib/api.ts) -- the website no longer talks to Firebase directly for public content.
import { cache } from 'react';
import { ApiError, apiGet } from '@/lib/api';

// ----------------------------------------------------
// Shapes returned by the API
// ----------------------------------------------------
interface ApiHomePage {
  heroTitle: string | null;
  heroSubtitle: string | null;
  heroImageUrls: string[];
  visi: string | null;
  misi: string | null;
  gerejaIndukTitle: string | null;
  gerejaIndukDescription: string | null;
  gerejaIndukImageUrl: string | null;
}

export interface GallerySection {
  title: string;
  description: string;
  imageUrls: string[];
}

interface ApiSettings {
  homePage: ApiHomePage | null;
  bannerSection: GallerySection | null;
  photoSection: GallerySection | null;
}

export interface Schedule {
  id: string;
  name: string;
  time: string;
  order: number;
  imageUrl: string;
  description: string;
}

export interface NewsListItem {
  id: string;
  title: string;
  imageUrl: string;
  date: string; // already formatted for display, e.g. "4 Desember 2026"
}

export interface NewsDetail extends NewsListItem {
  body: string;
  pdfUrl: string;
}

// One request for all settings sections. `cache()` makes sure that when several
// functions below need settings during the same page render, the API is only called once.
const getAllSettings = cache(() => apiGet<ApiSettings>('/settings'));

const EMPTY_GALLERY: GallerySection = { title: '', description: '', imageUrls: [] };

// ----------------------------------------------------
// 1. Settings (Visi/Misi, Gereja Induk, Hero Data)
// ----------------------------------------------------
export async function getHomePageSettings() {
  try {
    const { homePage } = await getAllSettings();

    if (!homePage) {
      console.error("No 'homePage' settings document found!");
      return null;
    }

    // Safe fallbacks, exactly as before
    return {
      heroTitle: homePage.heroTitle || "Welcome to GKI Alam Sutera",
      heroSubtitle: homePage.heroSubtitle || "Your subtitle here",
      heroImageUrls:
        homePage.heroImageUrls.length > 0
          ? homePage.heroImageUrls
          : ["https://via.placeholder.com/1600x900?text=Background+Missing"],
      visi: homePage.visi || "Visi data missing.",
      misi: homePage.misi || "Misi data missing.",
      gerejaIndukTitle: homePage.gerejaIndukTitle || "Gereja Induk",
      gerejaIndukDescription: homePage.gerejaIndukDescription || "Description missing.",
      gerejaIndukImageUrl:
        homePage.gerejaIndukImageUrl || "https://via.placeholder.com/800x600?text=Gereja+Induk+Image+Missing",
    };
  } catch (error) {
    console.error("Error fetching home page settings:", error);
    return null;
  }
}

// Banner and photo sections on the home page (empty if missing or if the API is unreachable)
export async function getBannerSection(): Promise<GallerySection> {
  try {
    return (await getAllSettings()).bannerSection ?? EMPTY_GALLERY;
  } catch (error) {
    console.error("Failed to fetch banner section", error);
    return EMPTY_GALLERY;
  }
}

export async function getPhotoSection(): Promise<GallerySection> {
  try {
    return (await getAllSettings()).photoSection ?? EMPTY_GALLERY;
  } catch (error) {
    console.error("Failed to fetch photo section", error);
    return EMPTY_GALLERY;
  }
}

// ----------------------------------------------------
// 2. Service Schedules (already ordered by the API)
// ----------------------------------------------------
export async function getServiceSchedules(): Promise<Schedule[]> {
  try {
    const { schedules } = await apiGet<{ schedules: Schedule[] }>('/schedules');
    return schedules;
  } catch (error) {
    console.error("Error fetching schedules:", error);
    return [];
  }
}

// ----------------------------------------------------
// 3. News
// ----------------------------------------------------
const toListItem = ({ id, title, imageUrl, date }: NewsListItem): NewsListItem => ({
  id,
  title,
  imageUrl,
  date,
});

// Latest 3 for the Home Page
export async function getLatestNews(): Promise<NewsListItem[]> {
  try {
    const { news } = await apiGet<{ news: NewsListItem[] }>('/news?limit=3');
    return news.map(toListItem);
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}

// All news for the /news page, newest first
export async function getAllNews(): Promise<NewsListItem[]> {
  try {
    const { news } = await apiGet<{ news: NewsListItem[] }>('/news');
    return news.map(toListItem);
  } catch (error) {
    console.error("Error fetching all news:", error);
    return [];
  }
}

// One article for /news/[id]; null when it doesn't exist (or can't be loaded)
export async function getNewsItem(id: string): Promise<NewsDetail | null> {
  try {
    return await apiGet<NewsDetail>(`/news/${encodeURIComponent(id)}`);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) {
      console.error("Error fetching news item:", error);
    }
    return null;
  }
}
