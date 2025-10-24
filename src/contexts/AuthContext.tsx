import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

console.log('AuthContext loading...');

export type UserPlan = 'free' | 'pro' | 'premium';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userPlan: UserPlan;
  signIn: (email: string, password: string) => Promise<{ error?: any }>;
  signUp: (email: string, password: string) => Promise<{ error?: any }>;
  signOut: () => Promise<void>;
  checkPlanFeature: (feature: string) => { allowed: boolean; remainingUses?: number };
  checkFeatureAccess: (feature: string) => Promise<{ allowed: boolean; remainingUses?: number }>;
  trackProgress: (feature: string, score: number | null, content?: any) => Promise<void>;
  forceRefresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  userPlan: 'free',
  signIn: async () => ({}),
  signUp: async () => ({}),
  signOut: async () => {},
  checkPlanFeature: () => ({ allowed: false }),
  checkFeatureAccess: async () => ({ allowed: false }),
  trackProgress: async () => {},
  forceRefresh: async () => {}
});

// Feature limits for different plans
const FEATURE_LIMITS = {
  free: {
    'make-quiz': 2,
    'make-flashcards': 2,
    'academic-summarizer': 2,
    'make-essay': 2,
    'ai-grader': 2,
    'math-study': 2,
    'learn': 2,
    'record-lecture': 1,
    'homework-helper': 2
  },
  pro: {
    // High limits for pro users to control costs
    'make-quiz': -1,
    'make-flashcards': -1,
    'academic-summarizer': 50, // Limit expensive GPT-4o usage
    'make-essay': -1,
    'ai-grader': -1,
    'math-study': -1,
    'learn': -1,
    'record-lecture': 10, // Limit expensive Whisper usage
    'homework-helper': -1
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userPlan, setUserPlan] = useState<UserPlan>('free');

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserPlan(session.user.id);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadUserPlan(session.user.id);
        } else {
          setUserPlan('free');
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserPlan = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('plan')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error loading plan:', error);
        setUserPlan('free');
      } else {
        setUserPlan((data?.plan as UserPlan) || 'free');
      }
    } catch (error) {
      console.error('Error loading plan:', error);
      setUserPlan('free');
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error };
      }

      return {};
    } catch (error) {
      console.error('Sign in error:', error);
      return { error: { message: 'Failed to sign in. Please check your connection and try again.' } };
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
        }
      });

      if (error) {
        return { error };
      }

      // Create subscription record for new user using the secure RPC function
      if (data.user) {
        try {
          const { error: rpcError } = await supabase.rpc(
            'update_user_subscription',
            {
              p_user_id: data.user.id,
              new_plan: 'free'
            }
          );

          if (rpcError) {
            console.error('Error creating subscription:', rpcError);
          }

          // Load the user plan immediately
          await loadUserPlan(data.user.id);
        } catch (subError) {
          console.error('Error creating subscription:', subError);
          // Don't fail signup if subscription creation fails
        }
      }

      return {};
    } catch (error) {
      console.error('Sign up error:', error);
      return { error: { message: 'Failed to create account. Please check your connection and try again.' } };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserPlan('free');
  };

  const checkPlanFeature = (feature: string) => {
    if (!user) {
      return { allowed: false, remainingUses: 0 };
    }

    const limit = FEATURE_LIMITS[userPlan][feature as keyof typeof FEATURE_LIMITS.free];

    if (limit === -1) {
      return { allowed: true };
    }

    return { allowed: true, remainingUses: limit };
  };

  const checkFeatureAccess = async (feature: string) => {
    if (!user) {
      return { allowed: false, remainingUses: 0 };
    }

    const limit = FEATURE_LIMITS[userPlan][feature as keyof typeof FEATURE_LIMITS.free];

    if (limit === -1) {
      return { allowed: true };
    }

    try {
      const { data: existingUsage } = await supabase
        .from('usage_tracking')
        .select('uses_count, last_reset')
        .eq('user_id', user.id)
        .eq('feature', feature)
        .maybeSingle();

      const now = new Date();
      const lastReset = existingUsage?.last_reset ? new Date(existingUsage.last_reset) : now;
      const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

      const shouldReset = daysSinceReset >= 30;
      const currentCount = shouldReset ? 0 : (existingUsage?.uses_count || 0);

      const remainingUses = Math.max(0, limit - currentCount);
      const allowed = remainingUses > 0;

      return { allowed, remainingUses };
    } catch (error) {
      console.error('Error checking feature access:', error);
      return { allowed: false, remainingUses: 0 };
    }
  };

  const trackProgress = async (
    feature: string,
    score: number | null,
    content: any = {}
  ) => {
    if (!user) return;

    try {
      // Update or create usage tracking
      const { data: existingUsage } = await supabase
        .from('usage_tracking')
        .select('uses_count, last_reset')
        .eq('user_id', user.id)
        .eq('feature', feature)
        .maybeSingle();

      const now = new Date();
      const lastReset = existingUsage?.last_reset ? new Date(existingUsage.last_reset) : now;
      const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

      // Reset monthly usage
      const shouldReset = daysSinceReset >= 30;
      const newCount = shouldReset ? 1 : (existingUsage?.uses_count || 0) + 1;

      await supabase
        .from('usage_tracking')
        .upsert({
          user_id: user.id,
          feature,
          uses_count: newCount,
          last_reset: shouldReset ? now.toISOString() : lastReset.toISOString(),
          updated_at: now.toISOString()
        }, {
          onConflict: 'user_id,feature'
        });

      // Save to study history
      await supabase
        .from('study_history')
        .insert({
          user_id: user.id,
          activity_type: feature,
          topic: content.topic || 'Unknown',
          score: score,
          content: content
        });
    } catch (error) {
      console.error('Error tracking progress:', error);
    }
  };

  const forceRefresh = async () => {
    if (user) {
      await loadUserPlan(user.id);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      userPlan,
      signIn,
      signUp,
      signOut,
      checkPlanFeature,
      checkFeatureAccess,
      trackProgress,
      forceRefresh
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);