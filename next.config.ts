import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { NextConfig } from 'next';
import createMDX from '@next/mdx';

import { buildCspHeader } from './csp.config';

import './src/env';

const productionBuildIdentity = process.env.DEPLOY_BUILD_ID?.trim() || randomUUID();
const requestedBuildCpuCount = Number.parseInt(process.env.NEXT_CPU_COUNT ?? '', 10);
const buildCpuCount =
  Number.isInteger(requestedBuildCpuCount) && requestedBuildCpuCount > 0
    ? requestedBuildCpuCount
    : undefined;

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      path.join(process.cwd(), 'scripts/remark-usage-last-updated.mjs'),
      'remark-gfm',
    ],
  },
});

const shouldIncludeVercelAnalytics = () => {
  const override = process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS;
  if (override === '0') {
    return false;
  }
  if (override === '1') {
    return true;
  }
  return process.env.VERCEL === '1' && process.env.NODE_ENV === 'production';
};

const nextConfig: NextConfig = {
  agentRules: false,
  generateBuildId: () => productionBuildIdentity,
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  transpilePackages: [
    'motion',
    'pinyin-pro',
    'valtio',
    // sanitize-html 2.17.6 is CommonJS but depends on an ESM-only parser chain.
    'sanitize-html',
    'html-react-parser',
    'html-dom-parser',
    'style-to-js',
    'style-to-object',
    'htmlparser2',
    'domhandler',
    'domutils',
    'dom-serializer',
    'domelementtype',
    'entities',
  ],
  // esbuild-wasm is required for Serwist with Turbopack; vm2 must retain its
  // native Node.js runtime behavior for the server-only AI sandbox.
  serverExternalPackages: ['esbuild-wasm', 'vm2'],
  outputFileTracingIncludes: {
    '/api/chat': [
      './src/lib/ai/chatCodeRunner.cjs',
      './node_modules/vm2/**/*',
      './node_modules/acorn/**/*',
      './node_modules/acorn-walk/**/*',
    ],
  },
  typescript: {
    ignoreBuildErrors: process.env.SKIP_BUILD_CHECKS === 'true',
  },
  env: {
    // Server-only consumers import this embedded value from buildIdentity.ts. Keeping
    // the exact generateBuildId value in the built artifact prevents cache reuse
    // across deployments even when the source commit is unchanged.
    TJWIKI_BUILD_IDENTITY: productionBuildIdentity,
    // The reference cards share build revisions and carry runtime approval changes on the page.
    TJWIKI_REFERENCE_BUILD_REVISIONS: process.env.TJWIKI_REFERENCE_BUILD_REVISIONS || '{}',
    // Preserve version metadata when runtime revalidation follows build-artifact cleanup.
    TJWIKI_GAME_DATA_ARTIFACT_METADATA: process.env.TJWIKI_GAME_DATA_ARTIFACT_METADATA || 'null',
    // Use the commit timestamp if available (set by start_server.sh), otherwise fallback to build time
    NEXT_PUBLIC_BUILD_TIMESTAMP:
      process.env.NEXT_PUBLIC_BUILD_TIMESTAMP || new Date().toISOString(),
  },
  async redirects() {
    return [
      {
        source: '/mechanics/hp/',
        destination: '/mechanics/role/',
        permanent: true,
      },
      {
        source: '/special-skills/:factionId/:skillId/discussion/',
        destination: '/discuss/special-skills/:factionId/:skillId/',
        permanent: true,
      },
      {
        source: '/achievements/:factionId/:achievementName/discussion/',
        destination: '/discuss/achievements/:factionId/:achievementName/',
        permanent: true,
      },
      {
        source: '/:entityType/:entityId/discussion/',
        destination: '/discuss/:entityType/:entityId/',
        permanent: true,
      },
      {
        source: '/:entityType/discussion/',
        destination: '/discuss/:entityType/',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    const supabasePublicKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const rewriteContents = [
      {
        source: '/version.json',
        destination: '/api/version',
      },
    ];

    if (
      process.env.NEXT_PUBLIC_DISABLE_ARTICLES === '1' ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !supabasePublicKey
    ) {
      rewriteContents.push(
        { source: '/api/articles', destination: '/404' },
        { source: '/api/articles/:path*', destination: '/404' },
        { source: '/api/admin', destination: '/404' },
        { source: '/api/admin/:path*', destination: '/404' },
        { source: '/api/auth', destination: '/404' },
        { source: '/api/auth/:path*', destination: '/404' },
        { source: '/api/moderation', destination: '/404' },
        { source: '/api/moderation/:path*', destination: '/404' },
        { source: '/api/site-images', destination: '/404' },
        { source: '/api/site-images/:path*', destination: '/404' },
        { source: '/api/uploads', destination: '/404' },
        { source: '/api/uploads/:path*', destination: '/404' },
        { source: '/articles', destination: '/404' },
        { source: '/articles/:path*', destination: '/404' },
        { source: '/admin', destination: '/404' },
        { source: '/admin/:path*', destination: '/404' }
      );
    }

    if (process.env.NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL === '1') {
      rewriteContents.push({ source: '/api/feedback', destination: '/404' });
    }

    return rewriteContents;
  },
  async headers() {
    const headers = [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'fullscreen=(self), geolocation=(), microphone=(), camera=()',
          },
          {
            key: 'Content-Security-Policy',
            value: buildCspHeader({
              includeVercelAnalytics: shouldIncludeVercelAnalytics(),
              allowUnsafeEval: process.env.NODE_ENV !== 'production',
            }),
          },
        ],
      },
    ];

    const allowedOrigin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
    const corsHeaders = [
      { key: 'Vary', value: 'Origin' },
      { key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
      {
        key: 'Access-Control-Allow-Headers',
        value: 'Content-Type, Authorization, Idempotency-Key',
      },
      { key: 'Access-Control-Allow-Credentials', value: 'true' },
    ];

    if (allowedOrigin) {
      headers.push({
        source: '/api/(.*)',
        headers: [{ key: 'Access-Control-Allow-Origin', value: allowedOrigin }, ...corsHeaders],
      });
    }

    return [
      ...headers,
      {
        source: '/api/(.*)',
        // Next anchors this match and substitutes the captured origin into the header.
        // Keep it last so trusted subdomains override the configured site origin.
        has: [
          {
            type: 'header' as const,
            key: 'origin',
            value: '(?<origin>https://(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+tjwiki\\.com)',
          },
        ],
        headers: [{ key: 'Access-Control-Allow-Origin', value: ':origin' }, ...corsHeaders],
      },
    ];
  },
  trailingSlash: true,
  images: {
    // unoptimized: true,
    formats: ['image/avif' as const, 'image/webp' as const],
    minimumCacheTTL: 31536000, // 1 year
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // loader: 'custom',
    // loaderFile: './src/components/Image.tsx',
  },
  poweredByHeader: false,
  compress: true,
  // Safe webpack configuration
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
  reactCompiler: {
    compilationMode: 'annotation' as const,
  },
  // Enable typed routes for better navigation safety
  typedRoutes: true,
  experimental: {
    useTypeScriptCli: true,
    ...(buildCpuCount ? { cpus: buildCpuCount } : {}),
  },
};

const finalConfig = withMDX(nextConfig);

export default finalConfig;
