// supabase/functions/send-notification/index.ts
// Deno Edge Function — inserts in-app notifications + sends Expo push if tokens exist
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { title, body, data, user_ids, role } = await req.json();

    if (!title || !body) {
      return new Response(JSON.stringify({ error: 'title and body are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ── 1. Resolve target user IDs ────────────────────────────────
    let targetIds: string[] = [];

    if (user_ids && user_ids.length > 0) {
      targetIds = user_ids;
    } else if (role) {
      // Fix: table is 'users', not 'user_profiles'
      const { data: rows, error: roleErr } = await supabase
        .from('users')
        .select('id')
        .eq('role', role);
      if (roleErr) throw roleErr;
      targetIds = (rows ?? []).map((r: { id: string }) => r.id);
    } else {
      // All users
      const { data: rows, error: allErr } = await supabase.from('users').select('id');
      if (allErr) throw allErr;
      targetIds = (rows ?? []).map((r: { id: string }) => r.id);
    }

    if (targetIds.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No target users found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ── 2. Insert in-app notification rows ───────────────────────
    const notifRows = targetIds.map((user_id: string) => ({
      user_id,
      title,
      message: body,
      type: 'campaign',
      is_read: false,
    }));

    const { error: insertErr } = await supabase.from('notifications').insert(notifRows);
    if (insertErr) throw insertErr;

    // ── 3. Send push notifications if tokens exist (best-effort) ─
    const { data: tokenRows } = await supabase
      .from('push_tokens')
      .select('token')
      .in('user_id', targetIds);

    const tokens: string[] = (tokenRows ?? [])
      .map((r: { token: string }) => r.token)
      .filter((t: string) => t.startsWith('ExponentPushToken'));

    if (tokens.length > 0) {
      const chunks: string[][] = [];
      for (let i = 0; i < tokens.length; i += 100) chunks.push(tokens.slice(i, i + 100));
      for (const chunk of chunks) {
        const messages = chunk.map(to => ({ to, title, body, data: data ?? {}, sound: 'default' }));
        await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(messages),
        });
      }
    }

    return new Response(JSON.stringify({ sent: targetIds.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
