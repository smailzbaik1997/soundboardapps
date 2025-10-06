import { useState, useCallback, useRef } from 'react';
import { Sound } from '../lib/supabase';
import { deduplicateSounds, mergeSounds } from '../lib/soundUtils';

interface UsePaginationProps {
  fetchSounds: (page: number, append?: boolean) => Promise<Sound[]>;
  soundsPerPage?: number;
}

interface UsePaginationReturn {
  sounds: Sound[];
  setSounds: React.Dispatch<React.SetStateAction<Sound[]>>;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  hasMoreSounds: boolean;
  setHasMoreSounds: React.Dispatch<React.SetStateAction<boolean>>;
  isLoadingMore: boolean;
  setIsLoadingMore: React.Dispatch<React.SetStateAction<boolean>>;
  soundsPerPage: number;
  fetchSoundsCallback: (page?: number, append?: boolean) => Promise<void>;
  loadMoreSounds: () => Promise<void>;
}

export function usePagination({ 
  fetchSounds, 
  soundsPerPage = 50 
}: UsePaginationProps): UsePaginationReturn {
  const [sounds, setSounds] = useState<Sound[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreSounds, setHasMoreSounds] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Use refs for prefetch data to avoid re-renders
  const prefetchPageRef = useRef(0);
  const prefetchedSoundsRef = useRef<Sound[]>([]);
  const hasMoreSoundsRef = useRef(true);

  // Update hasMoreSoundsRef when hasMoreSounds changes
  hasMoreSoundsRef.current = hasMoreSounds;

  // Fetch sounds callback
  const fetchSoundsCallback = useCallback(async (page = 0, append = false) => {
    try {
      const data = await fetchSounds(page, append);
      
      // Ensure we have unique sounds before updating state
      const uniqueData = deduplicateSounds(data);
      
      if (append) {
        // Merge new sounds with existing sounds, ensuring no duplicates
        setSounds(prevSounds => mergeSounds(prevSounds, uniqueData));
      } else {
        setSounds(uniqueData);
      }
      
      // Check if we have more data
      const newHasMore = uniqueData.length === soundsPerPage;
      setHasMoreSounds(newHasMore);
      hasMoreSoundsRef.current = newHasMore;
      setCurrentPage(page);
    } catch (error) {
      console.error('Failed to fetch sounds:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [fetchSounds, soundsPerPage]);

  // Pre-fetch the next page of sounds
  const prefetchSounds = useCallback(async (page: number) => {
    // Don't prefetch the same page again
    if (prefetchPageRef.current === page) {
      return;
    }
    
    try {
      const data = await fetchSounds(page, false);
      const uniqueData = deduplicateSounds(data);
      prefetchedSoundsRef.current = uniqueData;
      prefetchPageRef.current = page;
    } catch (error) {
      console.error('Failed to prefetch sounds:', error);
    }
  }, [fetchSounds]);

  // Load more sounds (pagination)
  const loadMoreSounds = useCallback(async () => {
    if (isLoadingMore || !hasMoreSounds) return;
    
    setIsLoadingMore(true);
    
    // If we have prefetched sounds, use them
    if (prefetchedSoundsRef.current.length > 0 && prefetchPageRef.current === currentPage + 1) {
      setSounds(prevSounds => mergeSounds(prevSounds, prefetchedSoundsRef.current));
      setHasMoreSounds(prefetchedSoundsRef.current.length === soundsPerPage);
      hasMoreSoundsRef.current = prefetchedSoundsRef.current.length === soundsPerPage;
      setCurrentPage(prefetchPageRef.current);
      setIsLoadingMore(false);
      
      // Clear prefetched data
      prefetchedSoundsRef.current = [];
      prefetchPageRef.current = 0;
      
      // Pre-fetch the next page if we still have more
      if (hasMoreSoundsRef.current) {
        // Call prefetch directly without going through useCallback to avoid circular dependency
        try {
          const nextPage = currentPage + 3; // currentPage + 2 + 1 (since we just loaded currentPage + 1)
          if (prefetchPageRef.current !== nextPage) {
            const data = await fetchSounds(nextPage, false);
            const uniqueData = deduplicateSounds(data);
            prefetchedSoundsRef.current = uniqueData;
            prefetchPageRef.current = nextPage;
          }
        } catch (error) {
          console.error('Failed to prefetch sounds:', error);
        }
      }
    } else {
      // Otherwise fetch normally
      await fetchSoundsCallback(currentPage + 1, true);
      
      // Pre-fetch the next page if we still have more
      if (hasMoreSoundsRef.current) {
        // Call prefetch directly without going through useCallback to avoid circular dependency
        try {
          const nextPage = currentPage + 3; // currentPage + 2 + 1 (since we just loaded currentPage + 1)
          if (prefetchPageRef.current !== nextPage) {
            const data = await fetchSounds(nextPage, false);
            const uniqueData = deduplicateSounds(data);
            prefetchedSoundsRef.current = uniqueData;
            prefetchPageRef.current = nextPage;
          }
        } catch (error) {
          console.error('Failed to prefetch sounds:', error);
        }
      }
    }
  }, [
    isLoadingMore, 
    hasMoreSounds, 
    currentPage, 
    fetchSoundsCallback,
    fetchSounds, // Add fetchSounds directly instead of prefetchSounds
    soundsPerPage
  ]);

  return {
    sounds,
    setSounds,
    currentPage,
    setCurrentPage,
    hasMoreSounds,
    setHasMoreSounds,
    isLoadingMore,
    setIsLoadingMore,
    soundsPerPage,
    fetchSoundsCallback,
    loadMoreSounds
  };
}