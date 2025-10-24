import { createClient } from '@supabase/supabase-js';

// Validate environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? 'Present' : 'Missing');
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Present' : 'Missing');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
    debug: false
  },
  global: {
    headers: {
      'x-client-info': 'studyaismart-web'
    }
  }
});

export const updateUserSubscription = async (userId: string, plan: 'pro' | 'free') => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }
    
    if (!['pro', 'free'].includes(plan)) {
      throw new Error('Invalid plan type');
    }

    // First update the subscription in the database using RPC
    const { data: subscriptionData, error: rpcError } = await supabase.rpc(
      'update_user_subscription',
      { 
        p_user_id: userId, 
        new_plan: plan 
      }
    );

    if (rpcError) throw rpcError;

    // Force a session refresh to get updated metadata
    const { error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) throw refreshError;

    // Verify the update was successful
    const { data: verifyData, error: verifyError } = await supabase
      .from('subscriptions')
      .select('plan, status')
      .eq('user_id', userId)
      .single();
      
    if (verifyError) throw verifyError;
    
    if (verifyData.plan !== plan || verifyData.status !== 'active') {
      throw new Error('Subscription verification failed');
    }

    return { success: true, data: verifyData };
  } catch (error) {
    console.error('Error updating subscription:', error);
    return { success: false, error };
  }
};

export const cancelSubscription = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Use RPC to cancel subscription
    const { error: rpcError } = await supabase.rpc(
      'update_user_subscription',
      { 
        p_user_id: user.id, 
        new_plan: 'free' 
      }
    );

    if (rpcError) throw rpcError;

    // Force session refresh
    const { error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) throw refreshError;

    return { success: true };
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    return { success: false, error };
  }
};