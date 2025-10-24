import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    if (!signature || !webhookSecret) {
      throw new Error('Missing signature or webhook secret');
    }

    const event = JSON.parse(body);

    console.log('Received webhook:', event.type);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const customerEmail = session.customer_details?.email;
        const customerId = session.customer;
        const subscriptionId = session.subscription;

        if (!customerEmail) {
          throw new Error('No customer email found');
        }

        const { data: user, error: userError } = await supabaseClient.auth.admin.getUserByEmail(customerEmail);

        if (userError || !user) {
          console.error('User not found:', customerEmail);
          throw new Error('User not found');
        }

        let plan = 'pro';
        if (session.amount_total === 1199) {
          plan = 'premium';
        }

        const { error: updateError } = await supabaseClient
          .from('subscriptions')
          .upsert({
            user_id: user.user.id,
            plan: plan,
            status: 'active',
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });

        if (updateError) {
          throw updateError;
        }

        console.log(`Updated user ${customerEmail} to ${plan} plan`);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const { data: subData, error: subError } = await supabaseClient
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .maybeSingle();

        if (subError || !subData) {
          console.error('Subscription not found for customer:', customerId);
          break;
        }

        const { error: downgradeError } = await supabaseClient
          .from('subscriptions')
          .update({
            plan: 'free',
            status: 'cancelled',
            updated_at: new Date().toISOString()
          })
          .eq('user_id', subData.user_id);

        if (downgradeError) {
          throw downgradeError;
        }

        console.log(`Downgraded user to free plan for customer: ${customerId}`);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer;
        const status = subscription.status;

        const { data: subData, error: subError } = await supabaseClient
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .maybeSingle();

        if (subError || !subData) {
          console.error('Subscription not found for customer:', customerId);
          break;
        }

        let newStatus = 'active';
        let newPlan = 'pro';

        if (status === 'canceled' || status === 'unpaid') {
          newStatus = 'cancelled';
          newPlan = 'free';
        }

        const { error: updateError } = await supabaseClient
          .from('subscriptions')
          .update({
            plan: newPlan,
            status: newStatus,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', subData.user_id);

        if (updateError) {
          throw updateError;
        }

        console.log(`Updated subscription status for customer: ${customerId} to ${newStatus}`);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    );
  }
});