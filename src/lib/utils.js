export function formatDate(value, withTime = false) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

export function slugify(text) {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

export const STATUS_LABELS = {
  en_cours: 'En cours',
  realise: 'Réalisé',
};

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

/** Traduit les erreurs Supabase courantes en messages lisibles. */
export function errorMessage(error, fallback = 'Une erreur est survenue. Réessayez.') {
  if (!error) return fallback;
  const msg = error.message || '';
  if (msg.includes('schema cache') || msg.includes('Could not find the table')) {
    const table = msg.match(/'public\.(\w+)'/)?.[1] || 'demandée';
    return `La table « ${table} » est introuvable dans Supabase. Exécutez la migration SQL correspondante (SQL Editor), puis rechargez la page.`;
  }
  if (msg.includes('Invalid login credentials')) return 'Email ou mot de passe incorrect.';
  if (msg.includes('row-level security')) return "Action refusée : droits administrateur requis.";
  if (msg.includes('duplicate key')) return 'Cet élément existe déjà (titre ou identifiant en double).';
  if (msg.includes('Failed to fetch')) return 'Connexion impossible. Vérifiez votre réseau.';
  return msg || fallback;
}

export function formatTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/** ISO -> valeur pour <input type="datetime-local"> (heure locale). */
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function isHttpUrl(v) {
  return typeof v === 'string' && /^https?:\/\/\S+$/i.test(v.trim());
}

/** Extrait l'identifiant d'une vidéo YouTube (watch, youtu.be, embed, shorts, live ou ID brut). */
export function extractYouTubeId(input) {
  if (!input) return null;
  const v = input.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1, 12) || null;
    if (u.searchParams.get('v')) return u.searchParams.get('v').slice(0, 11);
    const m = u.pathname.match(/\/(embed|shorts|live|v)\/([\w-]{11})/);
    return m ? m[2] : null;
  } catch {
    return null;
  }
}

export function timeAgo(value) {
  if (!value) return '';
  const s = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (s < 60) return "à l'instant";
  const m = Math.floor(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `il y a ${d} j`;
  return formatDate(value);
}
