import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://yobcwzhdlfuyrdekwsth.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImJlMTM2M2U3LTVhMTItNDcxNC1hOWM4LTFlNThjNTYxNGEwZCJ9.eyJwcm9qZWN0SWQiOiJ5b2Jjd3poZGxmdXlyZGVrd3N0aCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzY4MzUwMDkwLCJleHAiOjIwODM3MTAwOTAsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.X8WwcleeaeW2fKYBrnvgJGsPrOvS7fMiWh8zZ4R_AAQ';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };