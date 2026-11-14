import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExternalLink, Loader2 } from 'lucide-react';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import { DEFAULT_CONTENT, SECTIONS } from '../../lib/defaultContent';
import { useAuth } from '../../context/AuthContext';
import ImageUploader from '../../components/ImageUploader';
import { ErrorBox, Spinner } from '../../components/Spinner';

const emptyForm = { title: '', subtitle: '', content: '', quote: '' };

export default function ManageContent() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const requested = params.get('section');
  const current = SECTIONS.some((s) => s.key === requested) ? requested : SECTIONS[0].key;
  const section = SECTIONS.find((s) => s.key === current);

  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('site_content').select('*');
      if (err) throw err;
      const map = {};
      (data || []).forEach((r) => {
        map[r.key] = r;
      });
      setRows(map);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les contenus. La migration 002_site_content.sql a-t-elle été exécutée ?'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Remplit le formulaire quand on change de section ou quand les données arrivent
  useEffect(() => {
    if (loading) return;
    const src = rows[current] || DEFAULT_CONTENT[current] || {};
    setForm({
      title: src.title || '',
      subtitle: src.subtitle || '',
      content: src.content || '',
      quote: src.quote || '',
    });
    setFile(null);
    setImageRemoved(false);
    setFormError('');
  }, [current, loading, rows]);

  const switchSection = (key) => {
    setNotice('');
    setParams({ section: key });
  };

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setNotice('');
    if (form.title.trim().length < 3) return setFormError('Le titre doit contenir au moins 3 caractères.');
    if (form.content.trim().length < 20) return setFormError('Le texte est trop court (20 caractères minimum).');

    setSaving(true);
    try {
      const oldUrl = rows[current]?.image_url || null;
      let image_url = oldUrl;
      if (file) image_url = await uploadImage(file, 'content');
      else if (imageRemoved) image_url = null;

      const payload = {
        key: current,
        title: form.title.trim(),
        subtitle: form.subtitle.trim() || null,
        content: form.content.trim(),
        quote: form.quote.trim() || null,
        image_url,
        updated_by: user?.id,
      };
      const { data, error: err } = await supabase.from('site_content').upsert(payload, { onConflict: 'key' }).select().single();
      if (err) throw err;
      if (oldUrl && oldUrl !== image_url) await deleteImageByUrl(oldUrl);
      setRows((r) => ({ ...r, [current]: data }));
      setNotice('Section enregistrée. Elle est déjà visible sur le site.');
    } catch (err) {
      setFormError(errorMessage(err, "La section n'a pas pu être enregistrée."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy-800">Contenus du site</h1>
      <p className="mt-1 text-sm text-slate-600">Modifiez les textes et les photos des rubriques éditoriales.</p>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Rubriques">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={current === s.key}
            onClick={() => switchSection(s.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${current === s.key ? 'bg-navy-700 text-white' : 'bg-white text-slate-700 hover:bg-navy-100'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
      </div>

      {!loading && (
        <form onSubmit={onSubmit} className="mt-2 space-y-5 rounded-2xl bg-white p-5 sm:p-7" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">Emplacement : <span className="font-semibold text-ink">{section.where}</span></p>
            <Link to={section.path} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:underline">
              Voir sur le site <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div>
            <label htmlFor="title" className="label">Titre</label>
            <input id="title" name="title" className="input" value={form.title} onChange={onChange} maxLength={160} required />
          </div>
          <div>
            <label htmlFor="subtitle" className="label">Sous-titre (facultatif)</label>
            <input id="subtitle" name="subtitle" className="input" value={form.subtitle} onChange={onChange} maxLength={200} />
          </div>
          <div>
            <label htmlFor="content" className="label">Texte</label>
            <textarea id="content" name="content" rows={12} className="input" value={form.content} onChange={onChange} required />
            <p className="mt-1 text-xs text-slate-500">Séparez les paragraphes par une ligne vide.</p>
          </div>
          <div>
            <label htmlFor="quote" className="label">Citation mise en avant (facultatif)</label>
            <textarea id="quote" name="quote" rows={2} className="input" value={form.quote} onChange={onChange} maxLength={300} />
          </div>
          <ImageUploader
            currentUrl={rows[current]?.image_url}
            file={file}
            onFileChange={setFile}
            removed={imageRemoved}
            onRemove={() => setImageRemoved(true)}
          />
          <p className="-mt-2 text-xs text-slate-500">Photo conseillée : format portrait (4:5).</p>

          {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{formError}</p>}
          {notice && <p className="rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {saving ? 'Enregistrement…' : 'Enregistrer la section'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
