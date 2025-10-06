-- Insert "gear 5 luffy laugh.mp3" sound into the database
-- Make sure to verify the actual file size and duration before running this script

INSERT INTO sounds (
    name,
    description,
    audio_url,
    file_size,
    duration,
    category_id,
    play_count,
    created_at
) VALUES (
    'gear 5 luffy laugh.mp3',                    -- name (required)
    'Luffy''s iconic laugh from Gear 5 transformation',  -- description (meaningful description)
    'https://crochetto.com/wp-content/uploads/2025/10/gear5luffylaugh.mp3', -- audio_url (required)
    1024000,                                      -- file_size in bytes (REPLACE WITH ACTUAL VALUE)
    30.5,                                         -- duration in seconds (REPLACE WITH ACTUAL VALUE)
    '115fee1c-98e1-45f8-ba73-0448ff101ffc',      -- category_id (verify this exists in your categories table)
    0,                                            -- play_count (starts at 0)
    NOW()                                         -- created_at (current timestamp)
);

-- Notes:
-- 1. Please verify that the category_id '115fee1c-98e1-45f8-ba73-0448ff101ffc' exists in your categories table
-- 2. Replace file_size (1024000) with the actual file size in bytes
-- 3. Replace duration (30.5) with the actual duration in seconds
-- 4. Verify that the audio_url is accessible and the file exists