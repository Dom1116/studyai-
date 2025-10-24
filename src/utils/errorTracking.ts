// Error tracking and monitoring utilities

interface ErrorInfo {
  message: string;
  stack?: string;
  url: string;
  userAgent: string;
  timestamp: number;
  userId?: string;
  userPlan?: string;
}

class ErrorTracker {
  private errors: ErrorInfo[] = [];
  private maxErrors = 50;

  logError(error: Error, context?: any) {
    const errorInfo: ErrorInfo = {
      message: error.message,
      stack: error.stack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: Date.now(),
      ...context
    };

    this.errors.push(errorInfo);
    
    // Keep only recent errors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors);
    }

    // Store in localStorage for persistence
    try {
      localStorage.setItem('error_log', JSON.stringify(this.errors));
    } catch (e) {
      console.warn('Could not save error log to localStorage');
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error tracked:', errorInfo);
    }

    // Send to analytics if available
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'exception', {
        description: error.message,
        fatal: false
      });
    }
  }

  getErrors(): ErrorInfo[] {
    return [...this.errors];
  }

  clearErrors() {
    this.errors = [];
    localStorage.removeItem('error_log');
  }

  // Initialize error tracking
  init() {
    // Load existing errors from localStorage
    try {
      const stored = localStorage.getItem('error_log');
      if (stored) {
        this.errors = JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Could not load error log from localStorage');
    }

    // Global error handler
    window.addEventListener('error', (event) => {
      this.logError(new Error(event.message), {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.logError(new Error(event.reason), {
        type: 'unhandledrejection'
      });
    });
  }
}

export const errorTracker = new ErrorTracker();

// React error boundary hook
export const useErrorHandler = () => {
  return React.useCallback((error: Error, errorInfo?: any) => {
    errorTracker.logError(error, errorInfo);
  }, []);
};

// Async error wrapper
export const withErrorHandling = async <T>(
  asyncFn: () => Promise<T>,
  context?: string
): Promise<T> => {
  try {
    return await asyncFn();
  } catch (error) {
    errorTracker.logError(error as Error, { context });
    throw error;
  }
};