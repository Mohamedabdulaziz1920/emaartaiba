// src/components/home/LatestBlogWrapper.tsx
'use client';

import dynamic from 'next/dynamic';

const LatestBlog = dynamic(() => import('./LatestBlog'), {
  ssr: false, // ✅ منع SSR تماماً
  loading: () => (
    <div style={{
      padding: '5rem 0',
      background: 'linear-gradient(170deg, #0a0e1a 0%, #0f172a 50%, #0a0e1a 100%)',
      textAlign: 'center',
      color: '#FFD700',
      minHeight: '600px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📰</div>
        <div>جاري تحميل المقالات...</div>
      </div>
    </div>
  ),
});

export default LatestBlog;