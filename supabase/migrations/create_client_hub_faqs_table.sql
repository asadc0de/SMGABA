-- ==============================================================================
-- Supabase Schema Migration: Client Hub Resource Center (FAQs, Videos, Settings)
-- ==============================================================================

-- 1. FAQs Table (63 questions across 9 categories)
CREATE TABLE IF NOT EXISTS public.client_hub_faqs (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT '01 / Getting started & access',
  question TEXT NOT NULL,
  summary TEXT,
  video_url TEXT,
  duration_label TEXT,
  is_quick_answer BOOLEAN NOT NULL DEFAULT false,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.client_hub_faqs
  ADD COLUMN IF NOT EXISTS is_quick_answer BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_client_hub_faqs_sort
  ON public.client_hub_faqs (sort_order ASC);

-- 2. Dedicated Video Tutorials Table
CREATE TABLE IF NOT EXISTS public.client_hub_videos (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Planned',
  coverage TEXT NOT NULL DEFAULT '',
  video_url TEXT,
  duration_label TEXT DEFAULT '1–3 min',
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_client_hub_videos_sort
  ON public.client_hub_videos (sort_order ASC);

-- 3. Page Content & Graphics Settings Table
CREATE TABLE IF NOT EXISTS public.client_hub_resource_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Updated-at triggers
CREATE OR REPLACE FUNCTION public.set_client_hub_faqs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_client_hub_faqs_updated_at ON public.client_hub_faqs;
CREATE TRIGGER tr_client_hub_faqs_updated_at
  BEFORE UPDATE ON public.client_hub_faqs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_client_hub_faqs_updated_at();

DROP TRIGGER IF EXISTS tr_client_hub_videos_updated_at ON public.client_hub_videos;
CREATE TRIGGER tr_client_hub_videos_updated_at
  BEFORE UPDATE ON public.client_hub_videos
  FOR EACH ROW
  EXECUTE FUNCTION public.set_client_hub_faqs_updated_at();

DROP TRIGGER IF EXISTS tr_client_hub_settings_updated_at ON public.client_hub_resource_settings;
CREATE TRIGGER tr_client_hub_settings_updated_at
  BEFORE UPDATE ON public.client_hub_resource_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_client_hub_faqs_updated_at();

-- 5. Row Level Security (RLS)
ALTER TABLE public.client_hub_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_hub_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_hub_resource_settings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'client_hub_faqs' AND policyname = 'Public read enabled client_hub_faqs'
  ) THEN
    CREATE POLICY "Public read enabled client_hub_faqs"
      ON public.client_hub_faqs
      FOR SELECT
      USING (enabled = true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'client_hub_videos' AND policyname = 'Public read enabled client_hub_videos'
  ) THEN
    CREATE POLICY "Public read enabled client_hub_videos"
      ON public.client_hub_videos
      FOR SELECT
      USING (enabled = true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'client_hub_resource_settings' AND policyname = 'Public read client_hub_resource_settings'
  ) THEN
    CREATE POLICY "Public read client_hub_resource_settings"
      ON public.client_hub_resource_settings
      FOR SELECT
      USING (true);
  END IF;
END $$;
