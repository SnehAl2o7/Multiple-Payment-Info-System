/* ============================================================================
   useDebounce — CUSTOM DEBOUNCE HOOK
   ============================================================================
   Delays updating a value until a specified period of inactivity has passed.
   Essential for search/filter inputs where we want to wait for the user to
   stop typing before triggering an expensive operation (like an API call).
   
   How it works:
   1. Value changes → start a timer
   2. If value changes again before timer expires → reset the timer
   3. Only when the timer completes (user stopped typing) → update output
   
   Usage:
   const [searchTerm, setSearchTerm] = useState('');
   const debouncedSearch = useDebounce(searchTerm, 500);
   
   useEffect(() => {
     // This only fires 500ms after the user stops typing
     fetchResults(debouncedSearch);
   }, [debouncedSearch]);
   ============================================================================ */

import { useState, useEffect } from 'react';

/**
 * useDebounce — Debounces a rapidly changing value.
 *
 * @param {*} value - The value to debounce (typically from an input field)
 * @param {number} delay - Milliseconds to wait after last change (default: 500ms)
 * @returns {*} - The debounced value (updates only after `delay` ms of inactivity)
 */
const useDebounce = (value, delay = 500) => {
  /* State to hold the debounced version of the value.
     This only updates after the delay period has passed. */
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    /* Start a timer that will update the debounced value after `delay` ms.
       If `value` changes again before the timer expires, the cleanup
       function below will cancel this timer and a new one starts. */
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    /* Cleanup function — runs when value or delay changes, OR on unmount.
       Cancels the pending timer so only the latest one executes.
       This is the core of the debounce mechanism. */
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]); /* Re-run effect whenever value or delay changes */

  return debouncedValue;
};

export default useDebounce;
