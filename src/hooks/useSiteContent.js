import { useSiteStore } from '../context/SiteContentContext';

/** Retourne le contenu résolu d'une rubrique (valeurs de la base + valeurs par défaut). */
export function useSiteContent(key) {
  const { get, loading, error, reload } = useSiteStore();
  return { content: get(key), loading, error, reload };
}
