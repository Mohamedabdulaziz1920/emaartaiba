// src/components/home/TestimonialsWrapper.tsx
'use client';

import dynamic from 'next/dynamic';

interface Props {
  featured?: boolean;
  limit?: number;
  showAddButton?: boolean;
  autoplaySpeed?: number;
}

const Testimonials = dynamic(() => import('./Testimonials'), {
  ssr: false,
  loading: () => (
    <div style={{
      padding: '5rem 0',
      background: 'linear-gradient(170deg, #f8faff 0%, #ffffff 50%, #f8faff 100%)',
      textAlign: 'center',
      minHeight: '500px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
        <div style={{ color: '#64748b', fontWeight: 600 }}>جاري تحميل آراء العملاء...</div>
      </div>
    </div>
  ),
});

export default function TestimonialsWrapper(props: Props) {
  return <Testimonials {...props} />;
}