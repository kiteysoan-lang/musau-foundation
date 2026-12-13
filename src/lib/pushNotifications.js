import { supabase } from './supabaseClient';

export async function notifyPublishedContent(contentType, contentId) {
  try {
    const { data, error } = await supabase.functions.invoke('push-notifications', {
      body: { action: 'publish', content_type: contentType, content_id: contentId },
    });
    if (error) return { error: error.message || 'Le service de notification est indisponible.' };
    if (!data || typeof data.sent !== 'number' || typeof data.failed !== 'number') {
      return { error: 'Le service de notification a renvoyé une réponse invalide.' };
    }
    return { sent: data.sent, failed: data.failed };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Le service de notification est indisponible.' };
  }
}

export function getPushNotificationMessage(result) {
  if (result.error) return `La notification n’a pas pu être envoyée : ${result.error}`;
  if (result.sent === 0 && result.failed === 0) {
    return 'Aucun appareil n’a encore activé les notifications.';
  }
  const sent = `${result.sent} notification${result.sent === 1 ? '' : 's'} envoyée${result.sent === 1 ? '' : 's'}`;
  return result.failed
    ? `${sent}, ${result.failed} en échec.`
    : `${sent}.`;
}
