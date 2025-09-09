import React, { createContext, useContext } from 'react';
import { toast, Toaster } from 'react-hot-toast';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  // Default toast configuration
  const defaultConfig = {
    duration: 4000,
    position: 'top-right',
    style: {
      borderRadius: '8px',
      background: '#333',
      color: '#fff',
      fontSize: '14px',
      fontWeight: '500',
      padding: '12px 16px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    },
  };

  // Success toast with custom styling
  const showSuccess = (message, options = {}) => {
    return toast.success(message, {
      ...defaultConfig,
      style: {
        ...defaultConfig.style,
        background: '#10b981',
        color: '#fff',
      },
      iconTheme: {
        primary: '#fff',
        secondary: '#10b981',
      },
      ...options,
    });
  };

  // Error toast with custom styling
  const showError = (message, options = {}) => {
    return toast.error(message, {
      ...defaultConfig,
      duration: 5000, // Longer duration for errors
      style: {
        ...defaultConfig.style,
        background: '#ef4444',
        color: '#fff',
      },
      iconTheme: {
        primary: '#fff',
        secondary: '#ef4444',
      },
      ...options,
    });
  };

  // Info toast
  const showInfo = (message, options = {}) => {
    return toast(message, {
      ...defaultConfig,
      style: {
        ...defaultConfig.style,
        background: '#3b82f6',
        color: '#fff',
      },
      icon: 'ℹ️',
      ...options,
    });
  };

  // Warning toast
  const showWarning = (message, options = {}) => {
    return toast(message, {
      ...defaultConfig,
      style: {
        ...defaultConfig.style,
        background: '#f59e0b',
        color: '#fff',
      },
      icon: '⚠️',
      ...options,
    });
  };

  // Loading toast
  const showLoading = (message, options = {}) => {
    return toast.loading(message, {
      ...defaultConfig,
      style: {
        ...defaultConfig.style,
        background: '#6b7280',
        color: '#fff',
      },
      ...options,
    });
  };

  // Promise toast for async operations
  const showPromise = (promise, messages, options = {}) => {
    return toast.promise(
      promise,
      {
        loading: messages.loading || 'Loading...',
        success: messages.success || 'Success!',
        error: messages.error || 'Something went wrong!',
      },
      {
        ...defaultConfig,
        success: {
          style: {
            ...defaultConfig.style,
            background: '#10b981',
            color: '#fff',
          },
        },
        error: {
          style: {
            ...defaultConfig.style,
            background: '#ef4444',
            color: '#fff',
          },
          duration: 5000,
        },
        loading: {
          style: {
            ...defaultConfig.style,
            background: '#6b7280',
            color: '#fff',
          },
        },
        ...options,
      }
    );
  };

  // Dismiss specific toast
  const dismiss = (toastId) => {
    toast.dismiss(toastId);
  };

  // Dismiss all toasts
  const dismissAll = () => {
    toast.dismiss();
  };

  const value = {
    toast: {
      success: showSuccess,
      error: showError,
      info: showInfo,
      warning: showWarning,
      loading: showLoading,
      promise: showPromise,
      dismiss: dismiss,
    },
    showSuccess,
    showError,
    showInfo,
    showWarning,
    showLoading,
    showPromise,
    dismiss,
    dismissAll,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{
          top: 20,
          right: 20,
        }}
        toastOptions={{
          className: '',
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </ToastContext.Provider>
  );
};

export default ToastContext;