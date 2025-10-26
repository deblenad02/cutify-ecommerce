// src/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'your_supabase_url';
const SUPABASE_ANON_KEY = 'your_anon_public_key'; // Use anon key, NOT service role key

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
