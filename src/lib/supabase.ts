import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://zfsqfofiqzauiioljkfd.supabase.co';
const supabaseKey = 'sb_publishable_XQsTsFTYaTO9TcJFcsZPcw_4GG0Jjk0';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };