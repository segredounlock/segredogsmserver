-- Add category column to services table
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS category text DEFAULT NULL;

-- Add category column to cached_services table  
ALTER TABLE public.cached_services ADD COLUMN IF NOT EXISTS category text DEFAULT NULL;

-- Create index for fast category lookups
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category);
CREATE INDEX IF NOT EXISTS idx_services_group_name ON public.services(group_name);
CREATE INDEX IF NOT EXISTS idx_cached_services_category ON public.cached_services(category);
CREATE INDEX IF NOT EXISTS idx_cached_services_group_name ON public.cached_services(group_name);