/* ============================================================================
   LOADER COMPONENT — LOADING STATE INDICATOR
   ============================================================================
   A CSS-only spinning loader component that indicates content is loading.
   Supports two modes:
   
   1. Full-screen overlay — covers the entire viewport with a blurred backdrop.
      Used for page-level loading states (initial data fetch, auth check).
   
   2. Inline — renders just the spinner in the component's flow.
      Used for component-level loading (refresh, pagination).
   
   Props:
   - fullScreen (boolean): If true, renders with the full-page overlay
   - text (string, optional): Loading message displayed below the spinner
   
   Usage:
   <Loader fullScreen />              // Full page overlay with spinner
   <Loader />                          // Inline spinner only
   <Loader fullScreen text="Loading payments..." />  // With custom message
   ============================================================================ */

import React from 'react';
import styles from './Loader.module.css';

/**
 * Loader — Animated loading spinner component.
 *
 * @param {Object} props
 * @param {boolean} props.fullScreen - Whether to render as a full-page overlay
 * @param {string} props.text - Optional loading message text
 * @returns {JSX.Element} - The loader UI
 */
const Loader = ({ fullScreen = false, text = '' }) => {
  /* The core spinner element — used in both modes.
     The spinning animation is handled entirely by CSS (see Loader.module.css).
     ARIA attributes provide accessibility context for screen readers. */
  const spinnerContent = (
    <div className={styles.container} role="status" aria-label="Loading">
      {/* Spinning circle — CSS border technique creates the visual spinner */}
      <div className={styles.spinner} />

      {/* Optional loading text — shown below the spinner when provided.
          Useful for giving context about what's being loaded. */}
      {text && <p className={styles.text}>{text}</p>}

      {/* Screen reader only text — provides context when no visible text */}
      {!text && <span className="sr-only">Loading...</span>}
    </div>
  );

  /* --------------------------------------------------------------------------
     Full-Screen Mode
     Wraps the spinner in a fixed-position overlay that covers the viewport.
     The overlay has a semi-transparent background with backdrop blur
     to create a frosted glass effect over the underlying content.
     -------------------------------------------------------------------------- */
  if (fullScreen) {
    return (
      <div className={styles.overlay} aria-busy="true">
        {spinnerContent}
      </div>
    );
  }

  /* --------------------------------------------------------------------------
     Inline Mode
     Renders just the spinner content within the normal document flow.
     The parent component controls positioning and sizing.
     -------------------------------------------------------------------------- */
  return spinnerContent;
};

export default Loader;
