import { createClient } from '@supabase/supabase-js';


const supabaseUrl = 'https://ckykjcifbfhdtooebhgc.supabase.co';
const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNreWtqY2lmYmZoZHRvb2ViaGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMzYxNjcsImV4cCI6MjA3NDcxMjE2N30.ZXOnHV5AIDMen5ZRcrZ1X-sGbSJVdYCIeUKt73HxYIw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);