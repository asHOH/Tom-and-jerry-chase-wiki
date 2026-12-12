import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

const binaryFlag = z.enum(['0', '1']).optional();

export const env = createEnv({
  server: {
    SKIP_ENV_VALIDATION: z.enum(['0', '1']).optional(),

    // Feedback email (Resend)
    RESEND_API_KEY: z.string().optional(),
    FEEDBACK_EMAIL: z.email().optional(),
    RESEND_FROM_EMAIL: z.email().optional(),
    NOTIFICATION_UNSUBSCRIBE_SECRET: z.string().min(32).optional(),

    // Supabase
    SUPABASE_SECRET_KEY: z.string().optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),

    // Local compaction CLI only; UUID validation happens when syncing a batch.
    GAME_DATA_COMPACTION_ACTOR_ID: z.string().optional(),

    FLOWKEY: z.string().optional(),

    // Debug
    CHAT_DEBUG_LOG: binaryFlag,

    // Captcha
    CAPTCHA_SECRET_KEY: z.string().optional(),
    HCAPTCHA_FALLBACK_SECRET_KEY: z.string().trim().min(1).optional(),

    // Chat Service (AI)
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_BASE_URL: z.string().url().optional(),

    // Rate Limit (Upstash)
    UPSTASH_REDIS_REST_URL: z.url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

    // Rich text editor
    SUPABASE_RTE_IMAGE_BUCKET: z.string().optional(),

    // Deployment metadata (optional)
    DEPLOY_BUILD_ID: z.string().min(1).optional(),
    GAME_DATA_BUILD_ARTIFACT_PATH: z.string().min(1).optional(),
    COMMIT_SHA: z.string().optional(),
    DEPLOY_COMMIT_SHA: z.string().optional(),
    NETLIFY_COMMIT_SHA: z.string().optional(),
    CF_PAGES_COMMIT_SHA: z.string().optional(),
    VERCEL_GIT_COMMIT_SHA: z.string().optional(),
    GITHUB_SHA: z.string().optional(),
    COMMIT_REF: z.string().optional(),

    DEPLOYMENT_ENVIRONMENT: z.string().optional(),
    DEPLOY_ENV: z.string().optional(),
    RUNTIME_ENVIRONMENT: z.string().optional(),

    VERCEL: z.string().optional(),
    VERCEL_ENV: z.string().optional(),

    CONTEXT: z.string().optional(),
    NETLIFY_CONTEXT: z.string().optional(),

    CF_PAGES: z.string().optional(),
    CF_PAGES_BRANCH: z.string().optional(),
    CF_PAGES_BASE_BRANCH: z.string().optional(),
  },

  client: {
    // Feature flags / toggles ("1" enabled, "0" disabled)
    NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL: binaryFlag,
    NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS: z.enum(['0', '1']).optional(),
    NEXT_PUBLIC_DISABLE_ARTICLES: binaryFlag,
    NEXT_PUBLIC_DISABLE_WIKITEXT_EDITOR: binaryFlag,
    NEXT_PUBLIC_DISABLE_IMAGE_OPTIMIZATION: binaryFlag,

    // Supabase
    NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
    NEXT_PUBLIC_SUPABASE_AUTH_USER_EMAIL_DOMAIN: z.string().optional(),
    NEXT_PUBLIC_SUPABASE_RTE_IMAGE_BUCKET: z.string().optional(),

    // Captcha
    NEXT_PUBLIC_CAPTCHA_PROVIDER: z.enum(['hcaptcha', 'turnstile']).optional(),
    NEXT_PUBLIC_CAPTCHA_SITE_KEY: z.string().optional(),
    NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY: z.string().trim().min(1).optional(),

    // Chat Service (AI)
    NEXT_PUBLIC_AI_CHAT_MODEL: z.string().optional(),

    // Build metadata
    NEXT_PUBLIC_BUILD_TIMESTAMP: z.string().optional(),

    // Custom Site URL (for mirror deployments)
    NEXT_PUBLIC_SITE_URL: z.url().optional(),

    // Optional ICP filing footer
    NEXT_PUBLIC_ICP_RECORD_NUMBER: z.string().trim().min(1).optional(),
  },

  experimental__runtimeEnv: {
    NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL: process.env.NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL,
    NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS,
    NEXT_PUBLIC_DISABLE_ARTICLES: process.env.NEXT_PUBLIC_DISABLE_ARTICLES,
    NEXT_PUBLIC_DISABLE_WIKITEXT_EDITOR: process.env.NEXT_PUBLIC_DISABLE_WIKITEXT_EDITOR,
    NEXT_PUBLIC_DISABLE_IMAGE_OPTIMIZATION: process.env.NEXT_PUBLIC_DISABLE_IMAGE_OPTIMIZATION,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_AUTH_USER_EMAIL_DOMAIN:
      process.env.NEXT_PUBLIC_SUPABASE_AUTH_USER_EMAIL_DOMAIN,
    NEXT_PUBLIC_SUPABASE_RTE_IMAGE_BUCKET: process.env.NEXT_PUBLIC_SUPABASE_RTE_IMAGE_BUCKET,
    NEXT_PUBLIC_CAPTCHA_PROVIDER: process.env.NEXT_PUBLIC_CAPTCHA_PROVIDER,
    NEXT_PUBLIC_CAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY,
    NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY: process.env.NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY,
    NEXT_PUBLIC_AI_CHAT_MODEL: process.env.NEXT_PUBLIC_AI_CHAT_MODEL,
    NEXT_PUBLIC_BUILD_TIMESTAMP: process.env.NEXT_PUBLIC_BUILD_TIMESTAMP,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_ICP_RECORD_NUMBER: process.env.NEXT_PUBLIC_ICP_RECORD_NUMBER,
  },

  skipValidation: process.env.SKIP_ENV_VALIDATION === '1',
  emptyStringAsUndefined: true,
});
