import { createClient } from '@supabase/supabase-js';



const supabaseUrl = "https://pculxvgaeehscandwmic.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjdWx4dmdhZWVoc2NhbmR3bWljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1Njc2NjQsImV4cCI6MjA3NTE0MzY2NH0.5ch1gJH5RiIH3Spp_Ne-eg6D1oqSFEYtJPsAO7CqlJk"

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
