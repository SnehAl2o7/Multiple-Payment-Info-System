/* ============================================================================
   TOAST COMPONENT — NOTIFICATION DISPLAY SYSTEM
   ============================================================================
   Renders a stack of toast notifications in the top-right corner of the
   viewport. Each toast is color-coded by type and auto-dismisses.
   
   Props:
   - toasts: Array of toast objects from useToast hook
   - removeToast: Function to manually dismiss a toast
   
   Toast Object Shape:
   { id: number, message: string, type: 'success'|'error'|'info', visible: boolean }
   
   Architecture:
   - ToastContainer: Wrapper that positions all toasts
   - ToastItem: Individual toast with icon, message, and dismiss button
   - Icons change based on toast type for visual reinforcement
   ============================================================================ */

// eslint-disable-next-line no-unused-vars
import React, { useEffect } from 'react';
import styles from './Toast.module.css';
import {
  IoClose,                /* Dismiss button icon */
  IoCheckmarkCircle,      /* Success icon (green checkmark) */
  IoAlertCircle,          /* Error icon (red alert) */
  IoInformationCircle,    /* Info icon (blue info) */
} from 'react-icons/io5';

/* --------------------------------------------------------------------------
   Icon Map — Maps toast types to their corresponding react-icons component.
   This avoids a switch statement and makes the icon selection declarative.
   -------------------------------------------------------------------------- */
const ICON_MAP = {
  success: IoCheckmarkCircle,
  error: IoAlertCircle,
  info: IoInformationCircle,
};

/* --------------------------------------------------------------------------
   ToastItem — Individual Toast Notification
   Renders a single toast with appropriate icon, message, and dismiss button.
   
   Props:
   - toast: The toast object { id, message, type, visible }
   - onDismiss: Callback to remove this toast
   -------------------------------------------------------------------------- */
const ToastItem = ({ toast, onDismiss }) => {
  /* Look up the icon component based on toast type.
     Falls back to info icon if type is unrecognized. */
  const IconComponent = ICON_MAP[toast.type] || IoInformationCircle;

  /* Determine CSS class names:
     - Base .toast class for layout
     - Type-specific class (.success, .error, .info) for color
     - .exiting class when visible=false for exit animation */
  const toastClasses = [
    styles.toast,
    styles[toast.type],
    !toast.visible ? styles.exiting : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={toastClasses} role="alert" aria-live="polite">
      {/* Status icon — visually reinforces the toast type */}
      <span className={styles.icon}>
        <IconComponent />
      </span>

      {/* Toast message text */}
      <span className={styles.message}>{toast.message}</span>

      {/* Dismiss button — allows manual removal before auto-dismiss */}
      <button
        className={styles.dismissBtn}
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <IoClose />
      </button>
    </div>
  );
};

/* --------------------------------------------------------------------------
   ToastContainer — Container for All Active Toasts
   Renders the fixed-position wrapper and maps over the toasts array
   to display each ToastItem.
   
   Props:
   - toasts: Array of toast objects from useToast hook
   - removeToast: Function to dismiss a specific toast by ID
   
   Usage:
   <ToastContainer toasts={toasts} removeToast={removeToast} />
   -------------------------------------------------------------------------- */
export const ToastContainer = ({ toasts, removeToast }) => {
  /* Don't render the container at all if there are no toasts.
     This prevents an invisible container from blocking interactions. */
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className={styles.container} aria-label="Notifications">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={removeToast}
        />
      ))}
    </div>
  );
};

export default ToastContainer;
