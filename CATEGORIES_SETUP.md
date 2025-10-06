# Categories Setup SQL

## Run this SQL in your Supabase SQL Editor:

```sql
-- Create categories table
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  color TEXT DEFAULT '#3B82F6',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert predefined categories
INSERT INTO categories (name, slug, description, icon, color) VALUES 
('Anime & Manga', 'anime-manga', 'Sounds from anime series and manga adaptations', '🎌', '#FF6B6B'),
('Games', 'games', 'Gaming sounds, music, and effects', '🎮', '#4ECDC4'),
('Memes', 'memes', 'Popular internet memes and viral sounds', '😂', '#45B7D1'),
('Movies', 'movies', 'Movie quotes, soundtracks, and effects', '🎬', '#96CEB4'),
('Music', 'music', 'Songs, beats, and musical content', '🎵', '#FFEAA7'),
('Politics', 'politics', 'Political speeches and commentary', '🏛️', '#DDA0DD'),
('Pranks', 'pranks', 'Prank calls and funny sound effects', '😈', '#FF7675'),
('Reactions', 'reactions', 'Reaction sounds and expressions', '😱', '#FD79A8'),
('Sound Effects', 'sound-effects', 'Various sound effects and audio clips', '🔊', '#FDCB6E'),
('Sports', 'sports', 'Sports commentary and crowd sounds', '⚽', '#6C5CE7'),
('Television', 'television', 'TV show quotes and theme songs', '📺', '#A29BFE'),
('Tiktok Trends', 'tiktok-trends', 'Trending sounds from TikTok', '📱', '#FF9FF3'),
('Viral', 'viral', 'Viral internet sounds and trends', '🔥', '#FF6348'),
('Whatsapp Audios', 'whatsapp-audios', 'WhatsApp voice messages and audio memes', '💬', '#25D366');

-- Add category_id column to sounds table
ALTER TABLE sounds ADD COLUMN category_id UUID REFERENCES categories(id);

-- Create index for better performance
CREATE INDEX idx_sounds_category_id ON sounds(category_id);

-- Enable RLS for categories table
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Allow public read access to categories
CREATE POLICY "Public read access" ON categories FOR SELECT USING (true);

-- Update sounds table RLS policies to include category filtering
DROP POLICY IF EXISTS "Public read access" ON sounds;
CREATE POLICY "Public read access" ON sounds FOR SELECT USING (true);
```

## After running this SQL:

1. Your categories will be automatically populated
2. Each sound can now be assigned to a category
3. You can filter sounds by category
4. The upload form will include category selection

## Optional: Set default category for existing sounds

```sql
-- Get the 'Sound Effects' category ID and set it as default for existing sounds
UPDATE sounds 
SET category_id = (SELECT id FROM categories WHERE slug = 'sound-effects')
WHERE category_id IS NULL;
```