import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static 404 for URLs outside every route (src/app/global-not-found.js).
  experimental: {
    globalNotFound: true,
  },
  // altsendme.com 301s every path to the same path here (vercel.json), so
  // routes the old site had must keep resolving. Search Console still shows
  // impressions for altsendme.com/en/faq, which otherwise lands on a 404.
  async redirects() {
    return [
      {
        source: "/:locale(en|ru|th|de|fr|ja|zh|ko|it)/faq",
        destination: "/:locale#faq-section",
        permanent: true,
      },
      {
        source: "/:locale(en|ru|th|de|fr|ja|zh|ko|it)/blog",
        destination: "/:locale",
        permanent: true,
      },
      { source: "/faq", destination: "/en#faq-section", permanent: true },
      { source: "/blog", destination: "/en", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
