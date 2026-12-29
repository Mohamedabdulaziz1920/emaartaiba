
const API_URL =
  'https://api.emaartaiba.com/sitemap-images.xml';

export const revalidate = 3600;

export async function GET() {
  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: 'application/xml',
      },
      next: {
        revalidate: 3600,
      },
    });

    if (!response.ok) {
      console.error(
        `[Image Sitemap] API returned HTTP ${response.status}`
      );

      return new Response('Image sitemap temporarily unavailable', {
        status: 502,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    const xml = await response.text();

    if (
      !xml.includes('<urlset') ||
      !xml.includes('<image:image')
    ) {
      console.error('[Image Sitemap] Invalid XML response');

      return new Response('Invalid image sitemap response', {
        status: 502,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    return new Response(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control':
          'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('[Image Sitemap] Fetch error:', error);

    return new Response('Image sitemap temporarily unavailable', {
      status: 502,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}
