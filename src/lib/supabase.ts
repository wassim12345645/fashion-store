import { createClient } from '@supabase/supabase-js';

// Supabase configuration - will be set via environment variables
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);