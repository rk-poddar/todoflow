import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const serviceRoleKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
// Create the standard client with anon key (restricted permissions)
const supabaseClient = createClient(supabaseUrl, supabaseKey);

// For admin operations like syncing users, we need a service role client
// IMPORTANT: Keep this key secret and never expose it to the client
export const supabase = serviceRoleKey 
  ? createClient(supabaseUrl, serviceRoleKey)
  : supabaseClient; // Fallback to regular client if no service role key

export default supabase;