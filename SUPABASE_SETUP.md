# Supabase Setup Instructions

## 1. Create a Supabase Project
1. Go to https://supabase.com
2. Sign up/Log in
3. Create a new project
4. Wait for the project to be ready

## 2. Set up Environment Variables
1. Go to Project Settings > API
2. Copy your Project URL and anon/public key
3. Update your `.env.local` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

## 3. Create Database Table
Go to the SQL Editor in your Supabase dashboard and run this SQL:

```sql
-- Create sounds table
CREATE TABLE sounds (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  audio_url TEXT NOT NULL,
  file_size BIGINT,
  duration REAL,
  play_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create storage bucket for audio files
INSERT INTO storage.buckets (id, name, public) VALUES ('sounds', 'sounds', true);

-- Set up RLS (Row Level Security) policies
ALTER TABLE sounds ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Public read access" ON sounds FOR SELECT USING (true);

-- Allow public insert access (you might want to restrict this later)
CREATE POLICY "Public insert access" ON sounds FOR INSERT WITH CHECK (true);

-- Allow public update access for play count (you might want to restrict this later)
CREATE POLICY "Public update access" ON sounds FOR UPDATE USING (true);

-- Set up storage policies
CREATE POLICY "Public read access" ON storage.objects FOR SELECT USING (bucket_id = 'sounds');
CREATE POLICY "Public insert access" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'sounds');
CREATE POLICY "Public update access" ON storage.objects FOR UPDATE USING (bucket_id = 'sounds');
```

## 4. Test Connection
After setting up the environment variables and database, restart your development server:
```bash
npm run dev
```

The application should now connect to your Supabase database!

## 5. Optional: Add Sample Data
You can add some sample data to test:

```sql
INSERT INTO sounds (name, description, audio_url, play_count) VALUES 
('Sample Sound 1', 'A test sound', 'https://example.com/sound1.mp3', 0),
('Sample Sound 2', 'Another test sound', 'https://example.com/sound2.mp3', 5);
```

## Security Notes
- The current setup allows public access for demo purposes
- For production, consider implementing proper authentication
- Restrict file upload permissions and add validation
- Add rate limiting to prevent abuse