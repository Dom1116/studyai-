// Google Analytics utility functions
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export const trackEvent = (
  action: string,
  category: string,
  label?: string,
  value?: number
) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

export const trackPageView = (url: string, title?: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', 'GA_MEASUREMENT_ID', {
      page_location: url,
      page_title: title,
    });
  }
};

// Track user interactions
export const trackFeatureUsage = (feature: string, plan: string) => {
  trackEvent('feature_used', 'engagement', feature, plan === 'pro' ? 1 : 0);
};

export const trackUpgrade = (plan: string) => {
  trackEvent('upgrade', 'conversion', plan);
};

export const trackSignup = () => {
  trackEvent('sign_up', 'conversion');
};

export const trackError = (error: string, page: string) => {
  trackEvent('error', 'technical', `${page}: ${error}`);
};