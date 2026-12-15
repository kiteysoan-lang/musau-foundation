import { useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteStore } from '../../context/SiteContentContext';
import ImageUploader from '../../components/ImageUploader';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import { ErrorBox, Spinner } from '../../components/Spinner';

const SETTINGS_KEY = 'site_settings';

export default function ManageLogo() {
  const { user } = useAuth();
  const { rows, loading, error, reload, setRow } = useSiteStore();
  const [file, setFile] = useState(null);
  const [selectedUrl, setSelectedUrl] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const currentUrl = rows[SETTINGS_KEY]?.data?.logo_url || null;

  const save = async (event) => {
    event.preventDefault();
    setFormError('');
    setNotice('');
    setSaving(true);
    try {
      const oldUrl = currentUrl;
      let logoUrl = oldUrl;
      if (file) logoUrl = await uploadImage(file, 'branding');
      else if (selectedUrl) logoUrl = selectedUrl;
      else if (removed) logoUrl = null;

      const { data, error: saveError } = await supabase.from('site_content').upsert({
        key: SETTINGS_KEY,
        data: { ...(rows[SETTINGS_KEY]?.data || {}), logo_url: logoUrl },
        updated_by: user?.id,
      }, { onConflict: 'key' }).select().single();
      if (saveError) throw saveError;

      setRow(data);
      if (oldUrl && oldUrl !== logoUrl) await deleteImageByUrl(oldUrl);
      setFile(null);
      setSelectedUrl(null);
      setRemoved(false);
      setNotice('Logo enregistré et appliqué sur le portail.');
    } catch (saveError) {
      setFormError(errorMessage(saveError, 'Le logo n’a pas pu être enregistré.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">Logo du portail</h1>
          <p className="mt-1 text-sm text-slate-600">Changez le logo affiché dans l’en-tête, le pied de page et les pages du site.</p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn-outline !py-2">
          Voir le portail <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <form onSubmit={save} className="mt-6 max-w-3xl space-y-5 bg-white p-5 sm:p-7">
        <ImageUploader
          label="Logo principal"
          currentUrl={currentUrl}
          selectedUrl={selectedUrl}
          file={file}
          onFileChange={(nextFile) => { setFile(nextFile); setSelectedUrl(null); setRemoved(false); }}
          onUrlChange={setSelectedUrl}
          onKeep={() => setRemoved(false)}
          removed={removed}
          onRemove={() => { setFile(null); setSelectedUrl(null); setRemoved(true); }}
        />
        <p className="text-sm text-slate-600">
          Choisissez un logo déjà stocké, fournissez une URL directe ou téléversez-en un nouveau. Retirer le logo rétablit le fichier par défaut du site. L’icône d’installation de l’application reste inchangée.
        </p>
        {formError && <p className="bg-red-50 p-3 text-sm text-red-800" role="alert">{formError}</p>}
        {notice && <p className="bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? 'Enregistrement…' : 'Enregistrer le logo'}
          </button>
        </div>
      </form>
    </div>
  );
}
