-- ==============================================================================
-- Supabase Schema Migration: Client Hub Portal FAQs & Video Tutorials
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.client_hub_faqs (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'Getting Started',
  question TEXT NOT NULL,
  summary TEXT,
  video_url TEXT,
  duration_label TEXT,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_client_hub_faqs_sort
  ON public.client_hub_faqs (sort_order ASC);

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

ALTER TABLE public.client_hub_faqs ENABLE ROW LEVEL SECURITY;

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
END $$;
