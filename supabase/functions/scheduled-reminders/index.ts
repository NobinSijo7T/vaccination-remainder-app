// supabase/functions/scheduled-reminders/index.ts
// Deno Edge Function — runs on a cron schedule (daily)
// Invoke via Supabase pg_cron or external scheduler
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const log: string[] = [];

  // 1. Mark overdue vaccinations via RPC
  const { error: rpcErr } = await supabase.rpc('update_missed_vaccinations');
  if (rpcErr) log.push(`RPC error: ${rpcErr.message}`);
  else log.push('update_missed_vaccinations() done');

  // 2. Query vaccinations due in 7 days, 1 day and today
  const today = new Date();
  const daysOffsets: { label: string; days: number }[] = [
    { label: '7-day reminder', days: 7 },
    { label: '1-day reminder', days: 1 },
    { label: 'due today',      days: 0 },
  ];

  for (const { label, days } of daysOffsets) {
    const target = new Date(today);
    target.setDate(target.getDate() + days);
    const dateStr = target.toISOString().split('T')[0];

    const { data: upcoming, error } = await supabase
      .from('child_vaccinations')
      .select(`id, child_id, vaccine_id, scheduled_date,
               children!inner(id, name, parent_id, user_profiles!inner(id, push_token)),
               vaccines!inner(name)`)
      .eq('scheduled_date', dateStr)
      .eq('status', 'pending');

    if (error) { log.push(`Query error (${label}): ${error.message}`); continue; }

    const tokens: { to: string; title: string; body: string }[] = [];

    for (const row of (upcoming ?? [])) {
      const pushToken = (row as any).children?.user_profiles?.push_token;
      const childName = (row as any).children?.name;
      const vaccineName = (row as any).vaccines?.name;
      if (!pushToken || !pushToken.startsWith('ExponentPushToken')) continue;

      tokens.push({
        to: pushToken,
        title: days === 0 ? '💉 Vaccination Due Today!' : `⏰ Upcoming Vaccination`,
        body: days === 0
          ? `${childName}'s ${vaccineName} is due today. Please visit your nearest health centre.`
          : `${childName}'s ${vaccineName} is due in ${days} day${days > 1 ? 's' : ''}.`,
      });

      // Save notification record
      await supabase.from('notifications').insert({
        user_id: (row as any).children?.parent_id,
        title: tokens[tokens.length - 1].title,
        body: tokens[tokens.length - 1].body,
        type: days === 0 ? 'overdue' : 'reminder',
        child_vaccination_id: row.id,
      });
    }

    if (tokens.length > 0) {
      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tokens),
      });
    }

    log.push(`${label}: queued ${tokens.length} notifications`);
  }

  return new Response(JSON.stringify({ success: true, log }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
