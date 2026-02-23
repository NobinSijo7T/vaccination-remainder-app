// register-user — creates a new auth user via admin API so NO confirmation
// email is ever sent, bypassing Supabase free-tier email rate limits entirely.
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { email, password, name, role, phone } = await req.json();

    if (!email || !password || !name || !role) {
      return new Response(
        JSON.stringify({ error: 'email, password, name and role are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    // Create user with email already confirmed — Supabase sends NO email.
    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,        // ← key: no confirmation email sent
      user_metadata: { name, role },
    });

    if (error) {
      console.error('createUser failed:', error.message);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Patch phone into the auto-created profile row if provided
    if (phone && data.user) {
      const { error: phoneErr } = await adminClient
        .from('users')
        .update({ phone })
        .eq('id', data.user.id);
      if (phoneErr) console.warn('Phone update failed (non-fatal):', phoneErr.message);
    }

    return new Response(
      JSON.stringify({ user_id: data.user?.id }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    console.error('register-user exception:', message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
