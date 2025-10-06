import { Sound } from './supabase';

/**
 * Ensures that an array of sounds contains only unique sounds by ID
 * @param sounds Array of sounds that may contain duplicates
 * @returns Array of sounds with duplicates removed, keeping the first occurrence
 */
export function deduplicateSounds(sounds: Sound[]): Sound[] {
  const seenIds = new Set<string>();
  const uniqueSounds: Sound[] = [];
  
  for (const sound of sounds) {
    if (!seenIds.has(sound.id)) {
      seenIds.add(sound.id);
      uniqueSounds.push(sound);
    }
  }
  
  return uniqueSounds;
}

/**
 * Merges two arrays of sounds, ensuring no duplicates by ID
 * @param existingSounds The existing array of sounds
 * @param newSounds The new array of sounds to add
 * @returns A merged array with unique sounds
 */
export function mergeSounds(existingSounds: Sound[], newSounds: Sound[]): Sound[] {
  // Create a map of existing sounds by ID for quick lookup
  const existingSoundMap = new Map<string, Sound>();
  for (const sound of existingSounds) {
    existingSoundMap.set(sound.id, sound);
  }
  
  // Add new sounds that don't already exist
  const mergedSounds: Sound[] = [...existingSounds];
  for (const sound of newSounds) {
    if (!existingSoundMap.has(sound.id)) {
      mergedSounds.push(sound);
      existingSoundMap.set(sound.id, sound);
    }
  }
  
  return mergedSounds;
}

/**
 * Updates a sound in an array, or adds it if it doesn't exist
 * @param sounds Array of sounds
 * @param updatedSound The sound to update/add
 * @returns New array with the updated sound
 */
export function updateSound(sounds: Sound[], updatedSound: Sound): Sound[] {
  const soundIndex = sounds.findIndex(sound => sound.id === updatedSound.id);
  
  if (soundIndex === -1) {
    // Sound doesn't exist, add it
    return [...sounds, updatedSound];
  } else {
    // Sound exists, update it
    const newSounds = [...sounds];
    newSounds[soundIndex] = updatedSound;
    return newSounds;
  }
}