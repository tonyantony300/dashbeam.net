import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static 404 for URLs outside every route (src/app/global-not-found.js).
  experimental: {
    globalNotFound: true,
  },
};

export default withNextIntl(nextConfig);
