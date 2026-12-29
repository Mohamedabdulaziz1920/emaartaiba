// src/app/gallery/[slug]/page.tsx
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { generateSEO, buildBreadcrumb } from '@/lib/seo/metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/seo/Breadcrumb';
import { getSiteSettings } from '@/lib/settings';
import { api } from '@/lib/api';
import { getImageUrl } from '@/lib/image';
import { toStr } from '@/lib/typeSafe';

import GalleryDetailClient from './GalleryDetailClient';

export const revalidate = 300;

interface GalleryImage {
  id: string;
  title: string;
  image: string;
}

interface GalleryData {
  id: number;
  title_ar: string;
  slug: string;
  description_ar: string | null;
  category: string | null;
  image: string | null;
  gallery_images: string[] | null;
  images: GalleryImage[];
  total_images: number;
  is_featured: boolean;
  is_active: boolean;
}

interface Props {
  params: Promise<{ slug: string }>;
}

// ════════════════════════════════════════════════
// 🛠️ Helpers
// ════════════════════════════════════════════════

async function getGalleryBySlug(slug: string): Promise<any | null> {
  try {
    // محاولة جلب بالـ slug مباشرة
    const result = await api.gallery(slug);
    if (result) return result;
  } catch {
    // fallback
  }

  try {
    // fallback - جلب الكل والبحث
    const galleries = await api.galleries();
    const list = Array.isArray(galleries) ? galleries : [];
    return list.find((g: any) => g.slug === slug) || null;
  } catch (error) {
    console.error(`❌ Gallery fetch error [${slug}]:`, error);
    return null;
  }
}

function formatGallery(data: any): GalleryData {
  const images: GalleryImage[] = [];

  if (data.image) {
    images.push({
      id: 'main',
      title: data.title_ar || '',
      image: getImageUrl(data.image),
    });
  }

  if (data.gallery_images && Array.isArray(data.gallery_images)) {
    data.gallery_images.forEach((img: string, index: number) => {
      if (img) {
        images.push({
          id: `gallery-${index}`,
          title: data.title_ar ? `${data.title_ar} - ${index + 1}` : `${index + 1}`,
          image: getImageUrl(img),
        });
      }
    });
  }

  // إزالة المكررات
  const uniqueImages = images.filter((img, index, self) =>
    index === self.findIndex((t) => t.image === img.image)
  );

  return {
    id: data.id || 0,
    title_ar: data.title_ar || '',
    slug: data.slug || '',
    description_ar: data.description_ar || null,
    category: data.category_ar || data.category || null,
    image: data.image || null,
    gallery_images: data.gallery_images || null,
    images: uniqueImages,
    total_images: uniqueImages.length,
    is_featured: data.is_featured || false,
    is_active: data.is_active !== false,
  };
}

// ════════════════════════════════════════════════
// 📝 Metadata
// ════════════════════════════════════════════════
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const [settings, galleryRaw] = await Promise.all([
    getSiteSettings(),
    getGalleryBySlug(slug),
  ]);

  if (!galleryRaw) {
    return generateSEO({
      settings,
      title: 'المعرض غير موجود',
      noindex: true,
    });
  }

  const title = toStr(galleryRaw.title_ar) || '';
  const description = toStr(galleryRaw.description_ar) || title || '';
  const image = galleryRaw.image ? getImageUrl(galleryRaw.image) : undefined;

  return generateSEO({
    settings,
    type: 'website',
    title,
    description,
    image,
    url: `/gallery/${slug}`,
  });
}

// ════════════════════════════════════════════════
// Static Params
// ════════════════════════════════════════════════
export async function generateStaticParams() {
  try {
    const galleries = await api.galleries();
    return (Array.isArray(galleries) ? galleries : [])
      .filter((g: any) => g?.slug)
      .map((g: any) => ({ slug: g.slug }));
  } catch {
    return [];
  }
}

// ════════════════════════════════════════════════
// 🖥️ Page
// ════════════════════════════════════════════════
export default async function GalleryPage({ params }: Props) {
  const { slug } = await params;

  const [settings, galleryRaw] = await Promise.all([
    getSiteSettings(),
    getGalleryBySlug(slug),
  ]);

  if (!galleryRaw) notFound();

  const gallery = formatGallery(galleryRaw);
  const mainImage = gallery.image ? getImageUrl(gallery.image) : undefined;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const breadcrumbs = buildBreadcrumb(
    { name: 'المعرض', url: '/gallery' },
    { name: gallery.title_ar, url: `/gallery/${slug}` }
  );

  // Schema
  const gallerySchema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    '@id': `${baseUrl}/gallery/${slug}#gallery`,
    name: gallery.title_ar || undefined,
    inLanguage: 'ar-SA',
    url: `${baseUrl}/gallery/${slug}`,
  };

  if (gallery.description_ar) {
    gallerySchema.description = gallery.description_ar;
  }

  if (gallery.images.length > 0) {
    gallerySchema.image = gallery.images.map((img) => ({
      '@type': 'ImageObject',
      url: img.image,
      contentUrl: img.image,
      name: img.title || undefined,
    }));
  }

  return (
    <>
      <JsonLd
        settings={settings}
        pageType="home"
        pageTitle={gallery.title_ar}
        pageDescription={gallery.description_ar || undefined}
        pageUrl={`/gallery/${slug}`}
        pageImage={mainImage}
        breadcrumbs={breadcrumbs}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gallerySchema) }}
      />

      <Breadcrumb items={breadcrumbs} variant="dark" />

      <GalleryDetailClient gallery={gallery} />
    </>
  );
}
