'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Props {
  blogs: any[];
  autoplayInterval?: number;
}

function formatDate(date: string) {
  try {
    return new Date(date).toLocaleDateString('ar-SA', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  } catch {
    return date;
  }
}

function getImageUrl(image: string | null | undefined): string {
  if (!image) return '';
  if (image.startsWith('http')) return image;
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
  if (image.startsWith('/storage')) return `${backendUrl}${image}`;
  if (image.startsWith('storage/')) return `${backendUrl}/${image}`;
  if (image.startsWith('blogs/')) return `${backendUrl}/storage/${image}`;
  return `${backendUrl}/storage/${image.replace(/^\/+/, '')}`;
}

function formatViews(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export default function LatestBlog({ blogs, autoplayInterval = 5000 }: Props) {
  const [mounted, setMounted] = useState(false);
  const [slidesPerView, setSlidesPerView] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  const totalBlogs = blogs?.length || 0;

  // ✅ ننتظر mount قبل عرض أي شيء يعتمد على window
  useEffect(() => {
    setMounted(true);
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setSlidesPerView(1);
      else if (w < 1024) setSlidesPerView(2);
      else setSlidesPerView(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    if (!mounted || !isAutoPlaying || totalBlogs <= slidesPerView || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % totalBlogs);
    }, autoplayInterval);
    return () => clearInterval(timer);
  }, [mounted, isAutoPlaying, totalBlogs, autoplayInterval, isPaused, slidesPerView]);

  const goNext = useCallback(() => {
    setCurrentIndex(prev => (prev + 1) % totalBlogs);
  }, [totalBlogs]);

  const goPrev = useCallback(() => {
    setCurrentIndex(prev => (prev - 1 + totalBlogs) % totalBlogs);
  }, [totalBlogs]);

  const goTo = useCallback((index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 8000);
  }, []);

  const onImgError = useCallback((id: number) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  }, []);

  if (!blogs || blogs.length === 0) return null;

  // ✅ نعرض دائماً 3 بطاقات على SSR - نفس السلوك على الكلاينت
  const spv = mounted ? slidesPerView : 3;
  const visibleBlogs = [];
  for (let i = 0; i < spv; i++) {
    const index = (currentIndex + i) % totalBlogs;
    if (blogs[index]) visibleBlogs.push({ ...blogs[index], _displayIndex: index });
  }

  return (
    <section
      style={{
        padding: '5rem 0',
        background: 'linear-gradient(170deg, #0a0e1a 0%, #0f172a 50%, #0a0e1a 100%)',
        direction: 'rtl',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem',
        position: 'relative',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1.25rem',
            background: 'rgba(255, 215, 0, 0.1)',
            border: '1px solid rgba(255, 215, 0, 0.3)',
            borderRadius: '999px',
            marginBottom: '1.5rem',
          }}>
            <span style={{ fontSize: '1.1rem' }}>📰</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#FFD700' }}>
              أحدث المقالات
            </span>
          </div>
          <br />
          <h2 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 900,
            margin: '0 0 1rem',
            background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            display: 'inline-block',
          }}>
            أحدث المقالات والنصائح
          </h2>
          <p style={{
            fontSize: '1.1rem',
            lineHeight: 1.8,
            color: '#B0B0B0',
            maxWidth: '600px',
            margin: '1rem auto 0',
            fontWeight: 500,
          }}>
            نصائح وخبرات في مجال البناء والتشييد من خبراء الصناعة
          </p>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            marginTop: '1.5rem',
          }}>
            <span style={{
              width: '50px', height: '2px',
              background: 'linear-gradient(90deg, transparent, #FFD700, transparent)',
            }}></span>
            <span style={{ color: '#FFD700', fontSize: '0.7rem' }}>✦</span>
            <span style={{
              width: '50px', height: '2px',
              background: 'linear-gradient(90deg, transparent, #FFD700, transparent)',
            }}></span>
          </div>
        </div>

        {/* Slider */}
        <div
          style={{ position: 'relative' }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Prev Arrow */}
          {totalBlogs > spv && (
            <button
              onClick={goPrev}
              aria-label="السابق"
              style={{
                position: 'absolute',
                top: '50%',
                right: '-20px',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: '2px solid rgba(255, 215, 0, 0.3)',
                background: 'rgba(15, 23, 42, 0.9)',
                color: '#FFD700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          {/* Next Arrow */}
          {totalBlogs > spv && (
            <button
              onClick={goNext}
              aria-label="التالي"
              style={{
                position: 'absolute',
                top: '50%',
                left: '-20px',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: '2px solid rgba(255, 215, 0, 0.3)',
                background: 'rgba(15, 23, 42, 0.9)',
                color: '#FFD700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          {/* Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${spv}, 1fr)`,
            gap: '1.5rem',
          }}>
            {visibleBlogs.map((blog, idx) => {
              const imgUrl = getImageUrl(blog.featured_image);
              const hasError = imageErrors[blog.id];
              const views = blog.views_count || 0;
              const isPopular = views > 500;

              return (
                <Link
                  key={`${blog.id}-${idx}`}
                  href={`/blog/${blog.slug}`}
                  style={{ textDecoration: 'none', display: 'block' }}
                >
                  <div style={{
                    background: 'linear-gradient(160deg, #1a2235 0%, #0f172a 100%)',
                    border: '2px solid rgba(255, 215, 0, 0.2)',
                    borderRadius: '1.5rem',
                    overflow: 'hidden',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                  }}>
                    {/* Image */}
                    <div style={{
                      position: 'relative',
                      height: '220px',
                      overflow: 'hidden',
                      background: '#0a0e1a',
                    }}>
                      {imgUrl && !hasError ? (
                        <img
                          src={imgUrl}
                          alt={blog.title_ar}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                          loading="lazy"
                          onError={() => onImgError(blog.id)}
                        />
                      ) : (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'linear-gradient(135deg, #1a2235, #0f172a)',
                          color: 'rgba(255, 215, 0, 0.4)',
                          fontSize: '3rem',
                        }}>
                          📰
                        </div>
                      )}

                      {blog.category?.name_ar && (
                        <div style={{
                          position: 'absolute',
                          top: '0.8rem',
                          right: '0.8rem',
                          padding: '0.3rem 0.8rem',
                          background: 'rgba(255, 215, 0, 0.15)',
                          border: '1px solid rgba(255, 215, 0, 0.3)',
                          borderRadius: '999px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: '#FFD700',
                        }}>
                          {blog.category.name_ar}
                        </div>
                      )}

                      {isPopular && (
                        <div style={{
                          position: 'absolute',
                          top: '0.8rem',
                          left: '0.8rem',
                          padding: '0.3rem 0.75rem',
                          background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                          borderRadius: '999px',
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          color: '#0f172a',
                        }}>
                          🔥 الأكثر قراءة
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div style={{
                      padding: '1.5rem',
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        marginBottom: '0.75rem',
                        fontSize: '0.75rem',
                        color: '#94a3b8',
                        fontWeight: 600,
                      }}>
                        <span>📅 {formatDate(blog.published_at)}</span>
                        {views > 0 && <span>👁️ {formatViews(views)}</span>}
                      </div>

                      <h3 style={{
                        fontSize: '1.15rem',
                        fontWeight: 900,
                        color: '#fff',
                        margin: '0 0 0.6rem',
                        lineHeight: 1.5,
                      }}>
                        {blog.title_ar}
                      </h3>

                      {blog.excerpt_ar && (
                        <p style={{
                          fontSize: '0.85rem',
                          lineHeight: 1.7,
                          color: '#94a3b8',
                          margin: '0 0 1rem',
                          flex: 1,
                        }}>
                          {blog.excerpt_ar.length > 100
                            ? `${blog.excerpt_ar.substring(0, 100)}...`
                            : blog.excerpt_ar}
                        </p>
                      )}

                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem 1.2rem',
                        background: 'rgba(255, 215, 0, 0.1)',
                        border: '1px solid rgba(255, 215, 0, 0.3)',
                        borderRadius: '999px',
                        color: '#FFD700',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        alignSelf: 'flex-start',
                      }}>
                        اقرأ المزيد ←
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Controls */}
          {mounted && totalBlogs > spv && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1.5rem',
              marginTop: '2rem',
            }}>
              <button
                onClick={() => setIsAutoPlaying(prev => !prev)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  background: 'rgba(255, 215, 0, 0.1)',
                  color: '#FFD700',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                }}
              >
                {isAutoPlaying ? '⏸' : '▶'}
              </button>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {blogs.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    style={{
                      width: i === currentIndex ? '28px' : '10px',
                      height: '10px',
                      borderRadius: '999px',
                      border: 'none',
                      background: i === currentIndex
                        ? 'linear-gradient(135deg, #FFD700, #FFA500)'
                        : 'rgba(255, 255, 255, 0.2)',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                ))}
              </div>

              <span style={{
                fontSize: '0.85rem',
                color: '#94a3b8',
                fontWeight: 700,
              }}>
                <span style={{ color: '#FFD700' }}>
                  {String(currentIndex + 1).padStart(2, '0')}
                </span>
                {' / '}
                {String(totalBlogs).padStart(2, '0')}
              </span>
            </div>
          )}
        </div>

        {/* View All */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link
            href="/blog"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.9rem 2.5rem',
              borderRadius: '999px',
              textDecoration: 'none',
              background: '#fff',
              color: '#0f172a',
              fontSize: '0.95rem',
              fontWeight: 800,
            }}
          >
            📚 استكشف جميع المقالات ←
          </Link>
        </div>
      </div>
    </section>
  );
}