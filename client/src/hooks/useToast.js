/* ============================================================================
   useToast — CUSTOM TOAST NOTIFICATION HOOK
   ============================================================================
   Manages a queue of toast notifications (success, error, info) that appear
   in the top-right corner of the screen and auto-dismiss after a duration.
   
   Features:
   - Multiple toasts can be shown simultaneously (stacked vertically)
   - Each toast auto-dismisses after a configurable duration
   - Toasts can be manually dismissed via removeToast
   - Type-based styling (success=green, error=red, info=blue)
   - Each toast gets a unique ID for independent lifecycle management
   
   Usage:
   const { toasts, showToast, removeToast } = useToast();
   
   showToast('Payment added successfully!', 'success');
   showToast('Failed to delete payment', 'error');
   showToast('Processing...', 'info', 5000);
   ============================================================================ */

import { useState, useCallback } from 'react';

/**
 * useToast — Toast notification management hook.
 *
 * @returns {Object} - { toasts, showToast, removeToast }
 *   - toasts: Array of active toast objects
 *   - showToast: Function to display a new toast
 *   - removeToast: Function to manually dismiss a toast by ID
 */
export function useToast() {
  /* Array of active toast objects.
     Each toast: { id: number, message: string, type: string, visible: boolean }
     The 'visible' flag enables exit animations before removal. */
  const [toasts, setToasts] = useState([]);

  /* --------------------------------------------------------------------------
     showToast — Display a new toast notification.
     
     @param {string} message - The text to display in the toast
     @param {string} type - 'success' | 'error' | 'info' (determines color/icon)
     @param {number} duration - Auto-dismiss delay in ms (default: 3000ms)
     -------------------------------------------------------------------------- */
  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    /* Generate a unique ID using timestamp + random number.
       This ensures each toast can be independently tracked and dismissed,
       even if multiple toasts are created in rapid succession. */
    const id = Date.now() + Math.random();

    /* Create the toast object and add it to the array.
       visible=true — the toast is currently showing (used for animations). */
    const newToast = { id, message, type, visible: true };

    setToasts((prev) => [...prev, newToast]);

    /* Schedule auto-dismiss: after `duration` ms, mark as not visible
       (triggers exit animation), then remove from array after animation. */
    setTimeout(() => {
      /* Step 1: Set visible to false → triggers CSS exit animation */
      setToasts((prev) =>
        prev.map((toast) =>
          toast.id === id ? { ...toast, visible: false } : toast
        )
      );

      /* Step 2: After exit animation (300ms), remove from DOM entirely.
         The 300ms matches the CSS slideOutRight animation duration. */
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, 300);
    }, duration);
  }, []);

  /* --------------------------------------------------------------------------
     removeToast — Manually dismiss a toast by its ID.
     Used when the user clicks the dismiss (×) button on a toast.
     Follows the same two-step removal: animate out, then remove from DOM.
     -------------------------------------------------------------------------- */
  const removeToast = useCallback((id) => {
    /* Step 1: Trigger exit animation by setting visible to false */
    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, visible: false } : toast
      )
    );

    /* Step 2: Remove from array after animation completes */
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 300);
  }, []);

  const showSuccess = useCallback((message, duration) => {
    showToast(message, 'success', duration);
  }, [showToast]);

  const showError = useCallback((message, duration) => {
    showToast(message, 'error', duration);
  }, [showToast]);

  return { toasts, showToast, showSuccess, showError, removeToast };
}

export default useToast;
