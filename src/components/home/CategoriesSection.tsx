// src/components/home/CategoriesSection.tsx
'use client';

import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { imageUrl } from '@/lib/image';
import { api, type Category } from '@/lib/api';

/* ═══════════════════════════════════════════════════
   🎯 Types
   ═══════════════════════════════════════════════════ */
interface Props {
  title?: string;
  subtitle?: string;
  badge?: string;
  limit?: number;
  showViewAll?: boolean;
  type?: 'blog' | 'service' | 'project';
}

/* ═══════════════════════════════════════════════════
   🎨 Constants
   ═══════════════════════════════════════════════════ */
const CATEGORY_ICONS: Record<string, string> = {
  'الأخبار': '📰', 'المقالات': '📝', 'الدروس': '📚',
  'النصائح': '💡', 'الأدلة': '📖', 'التقنية': '💻',
  'التصميم': '🎨', 'التسويق': '📊', 'الأعمال': '💼',
  'الصحة': '🏥', 'التعليم': '🎓', 'الرياضة': '⚽',
  'السفر': '✈️', 'الطعام': '🍽️', 'الموضة': '👔',
  'البناء': '🏗️', 'الديكور': '🛋️', 'الدهانات': '🎨',
  'التشطيبات': '🔨',
};

const DEFAULT_ICONS = ['📁', '📂', '🗂️', '📋', '📑', '📊'] as const;

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
] as const;

/* ═══════════════════════════════════════════════════
   🛠️ Helpers
   ═══════════════════════════════════════════════════ */
function getCategoryIcon(name: string, index: number): string {
  for (const [key, value] of Object.entries(CATEGORY_ICONS)) {
    if (name.includes(key)) return value;
  }
  return DEFAULT_ICONS[index % DEFAULT_ICONS.length];
}

function truncate(text: string, max = 80): string {
  if (!text) return '';
  return text.length > max ? `${text.substring(0, max)}...` : text;
}

/* ═══════════════════════════════════════════════════
   🎯 Component
   ═══════════════════════════════════════════════════ */
export default function CategoriesSection({
  title = 'تصنيفات المحتوى',
  subtitle = 'تصفح المحتوى حسب التصنيف الذي يهمك واكتشف مقالات متنوعة في كل مجال',
  badge = '📂 تصفح المحتوى',
  limit = 20,
  showViewAll = true,
  type = 'blog',
}: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.categories(type);
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setCategories(
          list
            .filter((c: Category) => c.is_active === true)
            .sort((a, b) => (b.stats?.posts || 0) - (a.stats?.posts || 0))
        );
      } catch {
        if (!cancelled) setError('حدث خطأ في تحميل التصنيفات');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [type]);

  const display = useMemo(() => categories.slice(0, limit), [categories, limit]);

  const onImgLoad = useCallback((u: string) => {
    setLoadedImages(p => new Set(p).add(u));
  }, []);

  const onImgErr = useCallback((u: string) => {
    setFailedImages(p => new Set(p).add(u));
  }, []);

  /* ═══════════════════════════════════════════
     💀 Loading
     ═══════════════════════════════════════════ */
  if (loading) {
    return (
      <div style={{
        padding: '4rem 2rem',
        textAlign: 'center',
        background: 'var(--color-secondary, #d4af37)',
        color: '#0f172a',
        minHeight: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📂</div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>جاري تحميل التصنيفات...</div>
        </div>
      </div>
    );
  }

  /* ═══ Error ═══ */
  if (error) {
    return (
      <div style={{
        padding: '4rem 2rem',
        textAlign: 'center',
        background: 'var(--color-secondary, #d4af37)',
        color: '#0f172a',
        minHeight: '300px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h3 style={{ fontWeight: 800, fontSize: '1.25rem', marginBottom: '0.5rem' }}>حدث خطأ</h3>
          <p style={{ color: '#1a365d', marginBottom: '1rem' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.7rem 2rem',
              border: 'none',
              borderRadius: '999px',
              background: '#0f172a',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  /* ═══ Empty ═══ */
  if (!display.length) return null;

  /* ═══════════════════════════════════════════
     🎯 Main Render
     ═══════════════════════════════════════════ */
  return (
    <section style={{
      padding: 'clamp(4rem, 8vw, 7rem) 0',
      background: 'var(--color-secondary, #d4af37)',
      direction: 'rtl',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem',
        position: 'relative',
        zIndex: 2,
      }}>

        {/* ════════════════════════════════════════
            📌 Header
            ════════════════════════════════════════ */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>

          {/* شارة علوية */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.55rem 1.3rem',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '999px',
            marginBottom: '1.5rem',
            backdropFilter: 'blur(10px)',
          }}>
            <span style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: '#d4af37',
              boxShadow: '0 0 12px rgba(212, 175, 55, 0.6)',
              display: 'inline-block',
            }} />
            <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#fff' }}>
              {badge.replace('📂 ', '')}
            </span>
          </div>

          <br />

          {/* العنوان الرئيسي */}
          <h2 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 900,
            margin: '0 0 1rem',
            lineHeight: 1.3,
            letterSpacing: '-0.025em',
          }}>
            <span style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1a365d 50%, #0f172a 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {title}
            </span>
          </h2>

          {/* النص الوصفي */}
          <p style={{
            fontSize: 'clamp(0.97rem, 1.4vw, 1.1rem)',
            lineHeight: 2,
            color: '#0f172a',
            maxWidth: '620px',
            margin: '1rem auto 0',
            fontWeight: 600,
          }}>
            {subtitle}
          </p>

          {/* خط زخرفي */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.8rem',
            marginTop: '1.5rem',
          }}>
            <span style={{
              width: '55px',
              height: '2px',
              borderRadius: '99px',
              background: 'linear-gradient(90deg, transparent, rgba(15, 23, 42, 0.5), transparent)',
            }} />
            <span style={{ color: '#0f172a', fontSize: '0.55rem' }}>◆</span>
            <span style={{
              width: '55px',
              height: '2px',
              borderRadius: '99px',
              background: 'linear-gradient(90deg, transparent, rgba(15, 23, 42, 0.5), transparent)',
            }} />
          </div>
        </div>

        {/* ════════════════════════════════════════
            🎯 Categories Grid
            ════════════════════════════════════════ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '1.75rem',
        }}>
          {display.map((cat, i) => {
            const posts = cat.stats?.posts || 0;
            const pop = posts > 10;
            const grad = GRADIENTS[i % GRADIENTS.length];
            const ico = getCategoryIcon(cat.name_ar, i);
            const src = cat.image ? imageUrl(cat.image) : null;
            const validImg = src && !failedImages.has(src);
            const imgLoaded = src && loadedImages.has(src);

            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                style={{ textDecoration: 'none' }}
              >
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.92)',
                    border: '2px solid rgba(255, 255, 255, 0.4)',
                    borderRadius: '1.5rem',
                    overflow: 'hidden',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    height: '100%',
                    cursor: 'pointer',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-10px)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.boxShadow = '0 30px 60px rgba(0, 0, 0, 0.15), 0 15px 35px rgba(255, 255, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
                    e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                  }}
                >
                  {/* ═══ Image / Icon Area ═══ */}
                  <div style={{
                    position: 'relative',
                    height: '180px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    background: validImg ? '#0f172a' : grad,
                  }}>
                    {validImg ? (
                      <>
                        {!imgLoaded && (
                          <div style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: '#0f172a',
                            fontSize: '2rem',
                            opacity: 0.4,
                          }}>
                            <span>📷</span>
                          </div>
                        )}
                        <img
                          src={src}
                          alt={cat.name_ar}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transition: 'transform 0.5s ease',
                            opacity: imgLoaded ? 1 : 0,
                          }}
                          loading="lazy"
                          decoding="async"
                          onLoad={() => onImgLoad(src)}
                          onError={() => onImgErr(src)}
                          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                        />
                        {/* Image Overlay */}
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(to bottom, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.35) 100%)',
                          pointerEvents: 'none',
                        }} />
                      </>
                    ) : (
                      <>
                        <span style={{
                          fontSize: 'clamp(3rem, 6vw, 4.5rem)',
                          position: 'relative',
                          zIndex: 2,
                          filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))',
                        }}>
                          {ico}
                        </span>
                        {/* Pattern Overlay */}
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          backgroundImage:
                            'radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.08) 0%, transparent 50%)',
                          pointerEvents: 'none',
                        }} />
                      </>
                    )}

                    {/* Popular Badge */}
                    {pop && (
                      <div style={{
                        position: 'absolute',
                        top: '0.8rem',
                        right: '0.8rem',
                        zIndex: 5,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.35rem 0.8rem',
                        borderRadius: '999px',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        background: 'linear-gradient(135deg, #0f172a, #1a365d)',
                        color: '#fff',
                        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.3)',
                      }}>
                        ⭐ الأكثر قراءة
                      </div>
                    )}

                    {/* Count Badge */}
                    <div style={{
                      position: 'absolute',
                      bottom: '0.75rem',
                      left: '0.75rem',
                      zIndex: 5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.25rem 0.7rem',
                      background: 'rgba(15, 23, 42, 0.8)',
                      color: '#fff',
                      borderRadius: '999px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}>
                      📄 {posts} مقال
                    </div>
                  </div>

                  {/* ═══ Content ═══ */}
                  <div style={{ padding: '1.25rem 1.5rem 1.5rem', textAlign: 'center' }}>

                    {/* Title */}
                    <h3 style={{
                      fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)',
                      fontWeight: 900,
                      color: '#0f172a',
                      margin: '0 0 0.5rem',
                      lineHeight: 1.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical' as const,
                      overflow: 'hidden',
                    }}>
                      {cat.name_ar}
                    </h3>

                    {/* Description */}
                    {cat.description_ar && (
                      <p style={{
                        fontSize: '0.87rem',
                        lineHeight: 1.85,
                        color: '#475569',
                        margin: '0 0 1rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical' as const,
                        overflow: 'hidden',
                      }}>
                        {truncate(cat.description_ar, 80)}
                      </p>
                    )}

                    {/* Stats */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      marginBottom: '1rem',
                      flexWrap: 'wrap' as const,
                    }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.25rem 0.7rem',
                        borderRadius: '999px',
                        background: 'rgba(15, 23, 42, 0.06)',
                        color: '#475569',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        border: '1px solid rgba(15, 23, 42, 0.05)',
                      }}>
                        📄 {posts} مقال
                      </span>
                      {pop && (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.25rem 0.7rem',
                          borderRadius: '999px',
                          background: 'rgba(15, 23, 42, 0.1)',
                          color: '#0f172a',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          border: '1px solid rgba(15, 23, 42, 0.15)',
                        }}>
                          🔥 رائج
                        </span>
                      )}
                    </div>

                    {/* CTA Button */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.7rem 1.5rem',
                        background: '#0f172a',
                        borderRadius: '999px',
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        color: '#fff',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #d4af37, #B8960F)';
                        e.currentTarget.style.color = '#0f172a';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 10px 28px rgba(212, 175, 55, 0.35)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = '#0f172a';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.15)';
                      }}
                    >
                      <span>🔍</span> استكشف المحتوى
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* ════════════════════════════════════════
            🎯 View All Button
            ════════════════════════════════════════ */}
        {showViewAll && categories.length > limit && (
          <div style={{
            textAlign: 'center',
            marginTop: 'clamp(2.5rem, 5vw, 4rem)',
          }}>
            <Link
              href="/categories"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.9rem 2.5rem',
                borderRadius: '999px',
                textDecoration: 'none',
                background: '#0f172a',
                color: '#fff',
                fontSize: '0.95rem',
                fontWeight: 800,
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                transition: 'all 0.4s ease',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.transform = 'translateY(-4px)';
                el.style.background = 'linear-gradient(135deg, #d4af37, #B8960F)';
                el.style.color = '#0f172a';
                el.style.boxShadow = '0 20px 40px rgba(212, 175, 55, 0.35)';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.transform = 'translateY(0)';
                el.style.background = '#0f172a';
                el.style.color = '#fff';
                el.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)';
              }}
            >
              <span>عرض جميع التصنيفات ({categories.length})</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}