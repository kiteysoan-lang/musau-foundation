// Edge Function Supabase : importe les dernières vidéos d'une chaîne YouTube (flux RSS public, sans clé API).
// Réservée aux administrateurs. Les vidéos déjà présentes ne sont jamais écrasées (vos modifications sont conservées).
// Déploiement : supabase functions deploy sync-youtube
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // 1) Authentification + contrôle du rôle admin
    const userClient = createClient(url, anon, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: userData } = await userClient.auth.getUser();
    if (!userData?.user) return json({ error: 'Non authentifié.' }, 401);

    const admin = createClient(url, service);
    const { data: profile } = await admin.from('profiles').select('role').eq('id', userData.user.id).maybeSingle();
    if (profile?.role !== 'admin') return json({ error: 'Accès réservé aux administrateurs.' }, 403);

    // 2) Validation de l'identifiant de chaîne
    const body = await req.json().catch(() => ({}));
    const channelId = String(body?.channel_id ?? '').trim();
    if (!/^UC[\w-]{22}$/.test(channelId)) {
      return json({ error: "Identifiant de chaîne invalide (format attendu : UC suivi de 22 caractères)." }, 400);
    }

    // 3) Lecture du flux RSS YouTube
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
    if (!res.ok) return json({ error: `YouTube a répondu ${res.status}. Vérifiez l'identifiant de la chaîne.` }, 502);
    const xml = await res.text();

    const rows = xml
      .split('<entry>')
      .slice(1)
      .map((entry) => {
        const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
        const title = entry.match(/<title>([^<]*)<\/title>/)?.[1];
        const published = entry.match(/<published>([^<]+)<\/published>/)?.[1];
        const desc = entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] ?? '';
        if (!id || !title) return null;
        return {
          youtube_id: id,
          title: decode(title).slice(0, 200),
          description: decode(desc).slice(0, 2000) || null,
          published_at: published ?? null,
          source: 'youtube',
        };
      })
      .filter(Boolean);

    if (rows.length === 0) return json({ added: 0, total: 0 });

    // 4) Insertion des nouvelles vidéos uniquement
    const { data, error } = await admin
      .from('videos')
      .upsert(rows, { onConflict: 'youtube_id', ignoreDuplicates: true })
      .select('id');
    if (error) return json({ error: error.message }, 500);

    return json({ added: data?.length ?? 0, total: rows.length });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Erreur inattendue.' }, 500);
  }
});
