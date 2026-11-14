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
  if (msg.includes('Invalid login credentials')) return 'Email ou mot de passe incorrect.';
  if (msg.includes('row-level security')) return "Action refusée : droits administrateur requis.";
  if (msg.includes('duplicate key')) return 'Cet élément existe déjà (titre ou identifiant en double).';
  if (msg.includes('Failed to fetch')) return 'Connexion impossible. Vérifiez votre réseau.';
  return msg || fallback;
}
