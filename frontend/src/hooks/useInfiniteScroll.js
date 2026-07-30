import { useCallback, useRef } from 'react';

/**
 * Returns a ref callback to attach to a sentinel element. When that
 * element scrolls into view, `onIntersect` fires (if there's more to
 * load and nothing is currently loading).
 */
export const useInfiniteScroll = ({ hasMore, loading, onIntersect }) => {
  const observerRef = useRef(null);

  const sentinelRef = useCallback(
    (node) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          onIntersect();
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [hasMore, loading, onIntersect]
  );

  return sentinelRef;
};
