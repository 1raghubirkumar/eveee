import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? 'https://enpoelescgymbnlzrkxe.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_6wtJ_kYkWiQFgsi1NuAHtg_XlL3nfqh';

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  global: {
    fetch: async (url: RequestInfo | URL, init?: RequestInit) => {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 10000);

      try {
        return await fetch(url, {
          ...init,
          signal: controller.signal,
        });
      } catch {
        return new Response(null, { status: 503 });
      } finally {
        window.clearTimeout(timeout);
      }
    },
  },
});
