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
const IMAGE_EXTENSIONS = /\.(avif|gif|jpe?g|png|webp)$/i;
let storedImagesCache = null;
let storedImagesRequest = null;

/**
 * Liste récursivement les images publiques du bucket médias.
 * Les images restent stockées une seule fois et peuvent être réutilisées.
 */
export async function listStoredImages() {
  if (storedImagesCache) return storedImagesCache;
  if (storedImagesRequest) return storedImagesRequest;

  storedImagesRequest = (async () => {
    const images = [];
    const listFolder = async (folder = '') => {
      const folders = [];
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase.storage.from(MEDIA_BUCKET).list(folder, {
          limit: 1000,
          offset,
          sortBy: { column: 'name', order: 'asc' },
        });
        if (error) throw error;

        for (const entry of data || []) {
          const path = folder ? `${folder}/${entry.name}` : entry.name;
          if (entry.id === null) {
            folders.push(path);
          } else if (entry.metadata?.mimetype?.startsWith('image/') || IMAGE_EXTENSIONS.test(entry.name)) {
            const { data: publicData } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
            images.push({ name: entry.name, path, url: publicData.publicUrl });
          }
        }

        hasMore = (data || []).length === 1000;
        offset += (data || []).length;
      }

      await Promise.all(folders.map((path) => listFolder(path)));
    };

    await listFolder();
    return images.sort((a, b) => a.path.localeCompare(b.path));
  })();
  try {
    storedImagesCache = await storedImagesRequest;
    return storedImagesCache;
  } finally {
    storedImagesRequest = null;
  }
}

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
  storedImagesCache = null;
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Supprime une image publique uniquement lorsqu'aucun contenu du site ne la référence. */
export async function deleteImageByUrl(url) {
  if (!url) return;
  try {
    const marker = `/object/public/${MEDIA_BUCKET}/`;
    const idx = url.indexOf(marker);
    if (idx === -1) return;
    const path = decodeURIComponent(url.slice(idx + marker.length));
    const [projects, posts, events, gallery, content] = await Promise.all([
      supabase.from('projects').select('id').eq('image_url', url).limit(1),
      supabase.from('posts').select('id').eq('image_url', url).limit(1),
      supabase.from('events').select('id').eq('image_url', url).limit(1),
      supabase.from('gallery_photos').select('id').eq('image_url', url).limit(1),
      supabase.from('site_content').select('image_url, data'),
    ]);
    const results = [projects, posts, events, gallery, content];
    const queryError = results.find((result) => result.error)?.error;
    if (queryError) throw queryError;

    const hasReference = [projects, posts, events, gallery].some((result) => result.data?.length)
      || (content.data || []).some((row) => (
        row.image_url === url || JSON.stringify(row.data || {}).includes(url)
      ));
    if (hasReference) return;

    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    if (error) throw error;
    storedImagesCache = null;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('Suppression image ignorée : impossible de vérifier ses références ou de la supprimer.', e);
  }
}
