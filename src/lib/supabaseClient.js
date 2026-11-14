import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.error(
    '[Supabase] Variables manquantes : définissez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans votre fichier .env'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export const MEDIA_BUCKET = 'media';

/**
 * Envoie une image dans le bucket Storage et retourne son URL publique.
 * @param {File} file
 * @param {string} folder - sous-dossier (ex. "projects" ou "posts")
 */
export async function uploadImage(file, folder = 'misc') {
  if (!file) return null;
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.type)) {
    throw new Error('Format non supporté. Utilisez JPG, PNG, WEBP ou GIF.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("L'image dépasse la taille maximale de 5 Mo.");
  }
  const ext = file.name.split('.').pop().toLowerCase();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Supprime une image du bucket à partir de son URL publique (silencieux en cas d'échec). */
export async function deleteImageByUrl(url) {
  if (!url) return;
  try {
    const marker = `/object/public/${MEDIA_BUCKET}/`;
    const idx = url.indexOf(marker);
    if (idx === -1) return;
    const path = decodeURIComponent(url.slice(idx + marker.length));
    await supabase.storage.from(MEDIA_BUCKET).remove([path]);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('Suppression image ignorée :', e);
  }
}
