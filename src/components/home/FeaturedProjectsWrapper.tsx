// src/components/home/FeaturedProjectsWrapper.tsx
'use client';

import dynamic from 'next/dynamic';
import type { Project } from '@/lib/api';

interface Props {
  initialProjects?: Project[];
  projects?: Project[];
  autoplaySpeed?: number;
}

const FeaturedProjects = dynamic(() => import('./FeaturedProjects'), {
  ssr: false,
  loading: () => (
    <div style={{
      padding: '5rem 0',
      background: 'linear-gradient(170deg, #f8faff 0%, #ffffff 50%, #f8faff 100%)',
      textAlign: 'center',
      minHeight: '600px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏗️</div>
        <div style={{ color: '#64748b', fontWeight: 600 }}>جاري تحميل المشاريع...</div>
      </div>
    </div>
  ),
});

export default function FeaturedProjectsWrapper(props: Props) {
  return <FeaturedProjects {...props} />;
}