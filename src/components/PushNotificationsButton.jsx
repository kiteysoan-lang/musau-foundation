import { useEffect, useState } from 'react';
import { Bell, BellRing, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const CLIENT_ID_KEY = 'musau-push-client-id';
const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

function isInstalledApp() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function decodeVapidKey(value) {
  const padded = `${value}${'='.repeat((4 - (value.length % 4)) % 4)}`;
  const base64 = padded.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function getErrorMessage(error) {
  return error?.message || 'Une erreur est survenue. Veuillez réessayer.';
}

export default function PushNotificationsButton() {
  const [available, setAvailable] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (
      !isInstalledApp()
      || !('serviceWorker' in navigator)
      || !('PushManager' in window)
      || !('Notification' in window)
    ) return undefined;

    let active = true;
    setAvailable(true);
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((current) => {
        if (active) setSubscription(current);
      })
      .catch((error) => {
        if (active) setStatus({ kind: 'error', text: getErrorMessage(error) });
      });

    return () => {
      active = false;
    };
  }, []);

  if (!available) return null;

  const toggleSubscription = async () => {
    setBusy(true);
    setStatus(null);
    try {
      if (subscription) {
        const { error: serverError } = await supabase.functions.invoke('push-notifications', {
          body: {
            action: 'unsubscribe',
            client_id: getClientId(),
            endpoint: subscription.endpoint,
          },
        });
        await subscription.unsubscribe();
        setSubscription(null);
        setStatus(serverError
          ? { kind: 'error', text: `Désactivées sur cet appareil, mais le nettoyage serveur a échoué : ${getErrorMessage(serverError)}` }
          : { kind: 'success', text: 'Notifications désactivées sur cet appareil.' });
        return;
      }

      if (!vapidPublicKey) {
        throw new Error('Les notifications ne sont pas encore configurées sur le serveur.');
      }
      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission;
      if (permission !== 'granted') {
        throw new Error('Autorisez les notifications dans les réglages de votre téléphone et réessayez.');
      }

      const registration = await navigator.serviceWorker.ready;
      const nextSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeVapidKey(vapidPublicKey),
      });
      const { error } = await supabase.functions.invoke('push-notifications', {
        body: {
          action: 'subscribe',
          client_id: getClientId(),
          subscription: nextSubscription.toJSON(),
        },
      });
      if (error) {
        await nextSubscription.unsubscribe();
        throw new Error(getErrorMessage(error));
      }

      setSubscription(nextSubscription);
      setStatus({ kind: 'success', text: 'Notifications activées sur cet appareil.' });
    } catch (error) {
      setStatus({ kind: 'error', text: getErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleSubscription}
        disabled={busy}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-navy-200 px-3 text-sm font-semibold text-navy-700 transition hover:bg-navy-50 disabled:opacity-60"
        aria-label={subscription ? 'Désactiver les notifications' : 'Activer les notifications'}
        title={subscription ? 'Désactiver les notifications' : 'Activer les notifications'}
      >
        {busy
          ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          : subscription
            ? <BellRing className="h-4 w-4" aria-hidden="true" />
            : <Bell className="h-4 w-4" aria-hidden="true" />}
        <span className="hidden sm:inline">{subscription ? 'Notifications activées' : 'Activer les notifications'}</span>
      </button>
      {status && (
        <p
          role="status"
          className={`absolute right-0 top-full z-50 mt-2 w-72 rounded-lg border bg-white p-3 text-xs shadow-lg ${
            status.kind === 'error' ? 'border-red-200 text-red-800' : 'border-green-200 text-green-800'
          }`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
