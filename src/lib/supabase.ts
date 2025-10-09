import { createClient } from '@supabase/supabase-js';

console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
// console.log('Anon Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 10) + '...');

const supabaseUrl = 'https://ckykjcifbfhdtooebhgc.supabase.co';
const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNreWtqY2lmYmZoZHRvb2ViaGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMzYxNjcsImV4cCI6MjA3NDcxMjE2N30.ZXOnHV5AIDMen5ZRcrZ1X-sGbSJVdYCIeUKt73HxYIw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);