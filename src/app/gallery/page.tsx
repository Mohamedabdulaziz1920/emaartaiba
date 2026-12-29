// src/app/gallery/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// 🛠️ Utilities
import { getImageUrl } from '@/lib/image';

interface Gallery {
  id: number;
  title_ar: string;
  slug: string;
  description_ar: string | null;
  category_ar: string | null;
  image: string | null;
  gallery_images: string[] | null;
  is_featured: boolean;
  is_active: boolean;
}

// ✅ جلب المعارض من API مباشرة
async function fetchGalleries() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    const response = await fetch(`${baseUrl}/galleries`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.log('⚠️ Failed to fetch galleries:', response.status);
      return [];
    }

    const result = await response.json();
    console.log('📸 Galleries response:', result);
    
    if (result.success && result.data) {
      return result.data;
    }
    return result.data || [];
  } catch (error) {
    console.error('❌ Error fetching galleries:', error);
    return [];
  }
}

export default function GalleryIndexPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  useEffect(() => {
    const loadGalleries = async () => {
      try {
        console.log('🔍 Fetching galleries...');
        const data = await fetchGalleries();
        console.log('📸 Galleries loaded:', data);
        setGalleries(data || []);
      } catch (err) {
        console.error('❌ Error fetching galleries:', err);
        setError('فشل في تحميل المعارض');
      } finally {
        setLoading(false);
      }
    };

    loadGalleries();
  }, []);

  // ✅ حالة التحميل
  if (loading) {
    return (
      <div style={{
        padding: '4rem 0',
        background: '#f8faff',
        minHeight: '100vh',
        direction: 'rtl',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📸</div>
          <p>جاري تحميل المعارض...</p>
        </div>
      </div>
    );
  }

  // ✅ حالة الخطأ
  if (error) {
    return (
      <div style={{
        padding: '4rem 0',
        background: '#f8faff',
        minHeight: '100vh',
        direction: 'rtl',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <p style={{ color: '#ef4444' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1.5rem',
              background: '#1a365d',
              color: 'white',
              border: 'none',
              borderRadius: '999px',
              cursor: 'pointer'
            }}
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  const hasGalleries = galleries && galleries.length > 0;

  return (
    <section style={{
      padding: '4rem 0',
      background: '#f8faff',
      minHeight: '100vh',
      direction: 'rtl'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
        
        {/* العنوان */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            fontWeight: '800',
            marginBottom: '0.5rem'
          }}>
            📸 معرض الصور
          </h1>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
            استعرض أحدث مشاريعنا وأعمالنا المميزة
          </p>
        </div>

        {hasGalleries ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '2rem'
          }}>
            {galleries.map((gallery) => {
              const imageUrl = getImageUrl(gallery.image);
              const imageCount = (gallery.gallery_images?.length || 0) + (gallery.image ? 1 : 0);
              const isHovered = hoveredId === gallery.id;
              
              return (
                <Link
                  key={gallery.id}
                  href={`/gallery/${gallery.slug}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    style={{
                      background: 'white',
                      borderRadius: '1rem',
                      overflow: 'hidden',
                      border: '1px solid #e5e7eb',
                      transition: 'all 0.3s ease',
                      height: '100%',
                      cursor: 'pointer',
                      transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
                      boxShadow: isHovered ? '0 12px 30px rgba(0,0,0,0.08)' : 'none',
                    }}
                    onMouseEnter={() => setHoveredId(gallery.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
                      <Image
                        src={imageUrl || '/placeholder.jpg'}
                        alt={gallery.title_ar || 'معرض'}
                        fill
                        style={{ 
                          objectFit: 'cover',
                          transition: 'transform 0.5s ease',
                          transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                        }}
                        unoptimized={imageUrl?.includes('localhost') || imageUrl?.includes('127.0.0.1')}
                      />
                      
                      {gallery.is_featured && (
                        <span style={{
                          position: 'absolute',
                          top: '1rem',
                          right: '1rem',
                          background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                          padding: '0.3rem 0.8rem',
                          borderRadius: '999px',
                          fontSize: '0.7rem',
                          fontWeight: '800',
                          color: '#0f172a'
                        }}>
                          ⭐ مميز
                        </span>
                      )}
                      
                      <span style={{
                        position: 'absolute',
                        bottom: '1rem',
                        left: '1rem',
                        background: 'rgba(0,0,0,0.6)',
                        backdropFilter: 'blur(8px)',
                        padding: '0.3rem 0.8rem',
                        borderRadius: '999px',
                        fontSize: '0.7rem',
                        fontWeight: '700',
                        color: 'white'
                      }}>
                        🖼️ {imageCount} صور
                      </span>
                    </div>
                    
                    <div style={{ padding: '1.25rem' }}>
                      {gallery.category_ar && (
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: '700',
                          color: '#FFD700',
                          display: 'block',
                          marginBottom: '0.25rem'
                        }}>
                          {gallery.category_ar}
                        </span>
                      )}
                      <h3 style={{
                        fontSize: '1.1rem',
                        fontWeight: '700',
                        color: '#0f172a',
                        margin: 0
                      }}>
                        {gallery.title_ar}
                      </h3>
                      {gallery.description_ar && (
                        <p style={{
                          fontSize: '0.85rem',
                          color: '#64748b',
                          marginTop: '0.5rem',
                          lineHeight: '1.6',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {gallery.description_ar}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            background: 'white',
            borderRadius: '1rem',
            color: '#64748b'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📸</div>
            <h3>لا توجد معارض</h3>
            <p>لم يتم إضافة أي معارض بعد. تابعونا قريباً!</p>
          </div>
        )}
      </div>
    </section>
  );
}