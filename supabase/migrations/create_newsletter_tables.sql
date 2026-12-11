-- ==============================================================================
-- Supabase Schema Migration: Mind Your Business Quarterly Newsletter
-- Tables: newsletter_editions, newsletter_quiz_questions, newsletter_survey_responses
-- ==============================================================================

-- 1. Newsletter Editions Table (Reusable CMS Template)
CREATE TABLE IF NOT EXISTS public.newsletter_editions (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  eyebrow TEXT,
  volume TEXT NOT NULL DEFAULT '01',
  issue_number TEXT NOT NULL DEFAULT '01',
  issue_label TEXT NOT NULL,
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  cover_image_url TEXT,
  cover_image_alt TEXT,
  cover_caption TEXT,
  footer_tagline TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  seo_title TEXT,
  seo_description TEXT,
  canonical_url TEXT,
  social_image_url TEXT,
  pdf_url TEXT,
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.newsletter_editions
  ADD COLUMN IF NOT EXISTS pdf_url TEXT;

CREATE INDEX IF NOT EXISTS idx_newsletter_editions_status_date
  ON public.newsletter_editions (status, publish_date DESC);

-- 2. Industry IQ Challenge Quiz Questions Table
CREATE TABLE IF NOT EXISTS public.newsletter_quiz_questions (
  id TEXT PRIMARY KEY,
  edition_id TEXT NOT NULL REFERENCES public.newsletter_editions(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  industry_label TEXT NOT NULL,
  question TEXT NOT NULL,
  choices JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_choice_id TEXT NOT NULL,
  explanation TEXT NOT NULL,
  metric_definition TEXT,
  population_geography TEXT,
  observation_year TEXT,
  source_title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_newsletter_quiz_edition_sort
  ON public.newsletter_quiz_questions (edition_id, sort_order ASC);

-- 3. Business Pulse & Owner's Corner Anonymous Survey Responses
-- Note: Intentionally stores NO IP, user agent, name, email, or company name.
CREATE TABLE IF NOT EXISTS public.newsletter_survey_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id TEXT UNIQUE NOT NULL,
  edition_id TEXT NOT NULL REFERENCES public.newsletter_editions(id) ON DELETE CASCADE,
  poll_option_id TEXT NOT NULL,
  poll_option_label TEXT NOT NULL,
  owner_comment TEXT CHECK (char_length(owner_comment) <= 1000),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_newsletter_survey_edition_submitted
  ON public.newsletter_survey_responses (edition_id, submitted_at DESC);

-- 4. Updated-at triggers
CREATE OR REPLACE FUNCTION public.set_newsletter_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_newsletter_editions_updated_at ON public.newsletter_editions;
CREATE TRIGGER tr_newsletter_editions_updated_at
  BEFORE UPDATE ON public.newsletter_editions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_newsletter_updated_at();

DROP TRIGGER IF EXISTS tr_newsletter_quiz_updated_at ON public.newsletter_quiz_questions;
CREATE TRIGGER tr_newsletter_quiz_updated_at
  BEFORE UPDATE ON public.newsletter_quiz_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_newsletter_updated_at();

-- 5. Row Level Security (RLS)
ALTER TABLE public.newsletter_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_survey_responses ENABLE ROW LEVEL SECURITY;

-- Public can read published editions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'newsletter_editions' AND policyname = 'Public read published newsletter_editions'
  ) THEN
    CREATE POLICY "Public read published newsletter_editions"
      ON public.newsletter_editions
      FOR SELECT
      USING (status = 'published');
  END IF;
END $$;

-- Public can read enabled quiz questions belonging to published editions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'newsletter_quiz_questions' AND policyname = 'Public read enabled newsletter_quiz_questions'
  ) THEN
    CREATE POLICY "Public read enabled newsletter_quiz_questions"
      ON public.newsletter_quiz_questions
      FOR SELECT
      USING (
        enabled = true
        AND EXISTS (
          SELECT 1 FROM public.newsletter_editions e
          WHERE e.id = edition_id AND e.status = 'published'
        )
      );
  END IF;
END $$;

-- Public cannot read raw survey responses (admin/service role only)
-- Service role bypasses RLS for all server-side admin & submission operations.

-- 4. Encrypted Mailchimp Configuration Table (Admin / Service Role Only)
CREATE TABLE IF NOT EXISTS public.newsletter_mailchimp_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  audience_id TEXT NOT NULL DEFAULT '',
  server_prefix TEXT NOT NULL DEFAULT '',
  encrypted_api_key TEXT,
  api_key_last4 TEXT,
  require_first_name BOOLEAN NOT NULL DEFAULT false,
  require_last_name BOOLEAN NOT NULL DEFAULT false,
  double_opt_in BOOLEAN NOT NULL DEFAULT false,
  enabled BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

DROP TRIGGER IF EXISTS tr_newsletter_mailchimp_updated_at ON public.newsletter_mailchimp_settings;
CREATE TRIGGER tr_newsletter_mailchimp_updated_at
  BEFORE UPDATE ON public.newsletter_mailchimp_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_newsletter_updated_at();

ALTER TABLE public.newsletter_mailchimp_settings ENABLE ROW LEVEL SECURITY;
-- No public read policy: service role only.
