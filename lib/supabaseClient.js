import { createClient } from '@supabase/supabase-js';



const supabaseUrl = "https://oqkmxnrtynckvcqujaek.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9xa214bnJ0eW5ja3ZjcXVqYWVrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzkxNzY4NiwiZXhwIjoyMDk5NDkzNjg2fQ.MkDjcFNWoxluoVmJu7HyxET1o5VJv95vDZd8Mgb8TlA"
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
