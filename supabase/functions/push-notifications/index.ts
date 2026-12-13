// Push notifications for installed devices. Subscription data is accessible only through this function.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import webpush from 'web-push';

type RateLimitClient = {
  rpc: (
    functionName: 'consume_maman_request_limit',
    args: {
      p_client_key: string;
      p_max_requests: number;
      p_window_seconds: number;
    },
  ) => PromiseLike<{ data: boolean | null; error: { message: string } | null }>;
};

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUuid = (value: unknown): value is string =>
  typeof value === 'string'
  && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const cleanString = (value: unknown, maxLength: number) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

function isAllowedPushEndpoint(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const pushDomains = [
      'fcm.googleapis.com',
      'push.apple.com',
      'push.services.mozilla.com',
      'notify.windows.com',
      'push.services.opera.com',
    ];
    return url.protocol === 'https:'
      && pushDomains.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

async function allowSubscriptionRequest(adminClient: RateLimitClient, req: Request) {
  const secret = Deno.env.get('RATE_LIMIT_SECRET');
  if (!secret) throw new Error('Le secret RATE_LIMIT_SECRET doit être configuré.');

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim()
    || req.headers.get('cf-connecting-ip')
    || req.headers.get('x-real-ip')
    || 'unknown';
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${secret}:push-subscribe:${ip}`),
  );
  const clientKey = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const { data, error } = await adminClient.rpc('consume_maman_request_limit', {
    p_client_key: clientKey,
    p_max_requests: 30,
    p_window_seconds: 3600,
  });
  if (error) throw error;
  return data === true;
}

async function requireAdmin(req: Request, supabaseUrl: string, anonKey: string, serviceKey: string) {
  const authorization = req.headers.get('Authorization') ?? '';
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return null;

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile, error } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .maybeSingle();
  if (error) throw error;
  return profile?.role === 'admin' ? adminClient : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !anonKey || !serviceKey) {
      return json({ error: 'La fonction Supabase est mal configurée.' }, 503);
    }

    const rawBody = await req.text();
    if (rawBody.length > 12000) return json({ error: 'La requête est trop volumineuse.' }, 413);
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return json({ error: 'Corps de requête invalide.' }, 400);
    }
    if (!isRecord(body)) return json({ error: 'Requête invalide.' }, 400);

    const action = cleanString(body.action, 20);
    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (action === 'subscribe') {
      if (!await allowSubscriptionRequest(adminClient, req)) {
        return json({ error: 'Trop de tentatives d’activation. Réessayez un peu plus tard.' }, 429);
      }
      const clientId = body.client_id;
      const subscription = body.subscription;
      if (!isUuid(clientId) || !isRecord(subscription) || !isRecord(subscription.keys)) {
        return json({ error: 'Abonnement invalide.' }, 400);
      }
      const endpoint = cleanString(subscription.endpoint, 2048);
      const p256dh = cleanString(subscription.keys.p256dh, 256);
      const auth = cleanString(subscription.keys.auth, 128);
      if (!isAllowedPushEndpoint(endpoint) || !p256dh || !auth) {
        return json({ error: 'Les informations d’abonnement sont invalides.' }, 400);
      }

      const { error } = await adminClient.from('push_subscriptions').upsert({
        endpoint,
        client_id: clientId,
        p256dh,
        auth,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'endpoint' });
      if (error) throw error;
      return json({ subscribed: true });
    }

    if (action === 'unsubscribe') {
      const clientId = body.client_id;
      const endpoint = cleanString(body.endpoint, 2048);
      if (!isUuid(clientId) || !isAllowedPushEndpoint(endpoint)) {
        return json({ error: 'Demande de désabonnement invalide.' }, 400);
      }
      const { error } = await adminClient
        .from('push_subscriptions')
        .delete()
        .eq('client_id', clientId)
        .eq('endpoint', endpoint);
      if (error) throw error;
      return json({ subscribed: false });
    }

    if (action !== 'publish') return json({ error: 'Action inconnue.' }, 400);

    const authorizedClient = await requireAdmin(req, supabaseUrl, anonKey, serviceKey);
    if (!authorizedClient) return json({ error: 'Accès réservé aux administrateurs.' }, 403);
    const contentType = cleanString(body.content_type, 20);
    const contentId = body.content_id;
    if (!['post', 'event'].includes(contentType) || !isUuid(contentId)) {
      return json({ error: 'Contenu à notifier invalide.' }, 400);
    }

    const table = contentType === 'post' ? 'posts' : 'events';
    const { data: content, error: contentError } = await authorizedClient
      .from(table)
      .select('id, title, published, slug, excerpt, description')
      .eq('id', contentId)
      .maybeSingle();
    if (contentError) throw contentError;
    if (!content || !content.published) {
      return json({ error: 'Ce contenu n’existe pas ou n’est pas publié.' }, 404);
    }

    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');
    const vapidSubject = Deno.env.get('VAPID_SUBJECT');
    if (!vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
      return json({ error: 'Les clés VAPID ne sont pas configurées.' }, 503);
    }
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

    const subscriptions: Array<{ endpoint: string; p256dh: string; auth: string }> = [];
    let afterEndpoint = '';
    while (true) {
      let query = adminClient
        .from('push_subscriptions')
        .select('endpoint, p256dh, auth')
        .order('endpoint', { ascending: true })
        .limit(500);
      if (afterEndpoint) query = query.gt('endpoint', afterEndpoint);
      const { data, error } = await query;
      if (error) throw error;
      subscriptions.push(...(data || []));
      if (!data || data.length < 500) break;
      afterEndpoint = data[data.length - 1].endpoint;
    }
    if (!subscriptions.length) return json({ sent: 0, failed: 0, removed: 0 });

    const detail = contentType === 'post' ? content.excerpt : content.description;
    const notification = JSON.stringify({
      title: content.title,
      body: cleanString(detail, 180) || 'Une nouvelle information est disponible sur le site.',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: `musau-${contentType}-${content.id}`,
      url: contentType === 'post' && content.slug
        ? `/actualites/${encodeURIComponent(content.slug)}`
        : contentType === 'event'
          ? '/evenements'
          : '/actualites',
    });

    let sent = 0;
    let failed = 0;
    const expiredEndpoints: string[] = [];
    for (let start = 0; start < subscriptions.length; start += 40) {
      const batch = subscriptions.slice(start, start + 40);
      await Promise.all(batch.map(async (item) => {
        try {
          await webpush.sendNotification({
            endpoint: item.endpoint,
            keys: { p256dh: item.p256dh, auth: item.auth },
          }, notification);
          sent += 1;
        } catch (error) {
          failed += 1;
          const statusCode = isRecord(error) ? Number(error.statusCode) : 0;
          if (statusCode === 404 || statusCode === 410) {
            expiredEndpoints.push(item.endpoint);
          } else {
            console.error('Échec d’envoi d’une notification push :', error);
          }
        }
      }));
    }

    let removed = 0;
    if (expiredEndpoints.length) {
      const { error: deleteError } = await adminClient
        .from('push_subscriptions')
        .delete()
        .in('endpoint', expiredEndpoints);
      if (deleteError) throw deleteError;
      removed = expiredEndpoints.length;
    }
    return json({ sent, failed, removed });
  } catch (error) {
    console.error(
      'Erreur de la fonction push-notifications :',
      error instanceof Error ? error.message : 'erreur inconnue',
    );
    return json({
      error: error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
    }, 500);
  }
});
