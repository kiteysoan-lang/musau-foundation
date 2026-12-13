import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExternalLink, Loader2 } from 'lucide-react';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import { BASE_COLUMNS, SECTIONS } from '../../lib/defaultContent';
import { useAuth } from '../../context/AuthContext';
import { useSiteStore } from '../../context/SiteContentContext';
import ImageUploader from '../../components/ImageUploader';
import { ErrorBox, Spinner } from '../../components/Spinner';

const CONTENT_SECTIONS = SECTIONS.filter((item) => !['hero', 'pillars', 'team'].includes(item.key));

export default function ManageContent() {
  const { user } = useAuth();
  const { rows, get, loading, error, reload, setRow } = useSiteStore();
  const [params, setParams] = useSearchParams();
  const requested = params.get('section');
  const current = CONTENT_SECTIONS.some((s) => s.key === requested) ? requested : CONTENT_SECTIONS[0].key;
  const section = CONTENT_SECTIONS.find((s) => s.key === current);

  const [values, setValues] = useState({});
  const [file, setFile] = useState(null);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  // Remplit le formulaire avec le contenu actuellement affiché sur le site
  useEffect(() => {
    if (loading) return;
    const resolved = get(current);
    const next = {};
    section.fields.forEach((f) => {
      if (f.type === 'heading' || f.type === 'image') return;
      next[f.name] = resolved[f.name] ?? '';
    });
    setValues(next);
    setFile(null);
    setSelectedImageUrl(null);
    setImageRemoved(false);
    setFormError('');
  }, [current, loading, rows, get, section]);

  const switchSection = (key) => {
    setNotice('');
    setParams({ section: key });
  };

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setNotice('');

    for (const f of section.fields) {
      if (f.required && (values[f.name] || '').trim().length < 3) {
        setFormError(`Le champ « ${f.label} » est obligatoire.`);
        return;
      }
    }

    setSaving(true);
    try {
      const oldUrl = rows[current]?.image_url || null;
      let image_url = oldUrl;
      if (file) image_url = await uploadImage(file, 'content');
      else if (selectedImageUrl) image_url = selectedImageUrl;
      else if (imageRemoved) image_url = null;

      const payload = { key: current, image_url, data: {}, updated_by: user?.id };
      section.fields.forEach((f) => {
        if (f.type === 'heading' || f.type === 'image') return;
        const v = (values[f.name] ?? '').trim();
        if (BASE_COLUMNS.includes(f.name)) payload[f.name] = v;
        else payload.data[f.name] = v;
      });

      const { data, error: err } = await supabase.from('site_content').upsert(payload, { onConflict: 'key' }).select().single();
      if (err) throw err;
      if (oldUrl && oldUrl !== image_url) await deleteImageByUrl(oldUrl);
      setRow(data);
      setNotice('Rubrique enregistrée. Elle est déjà visible sur le site.');
    } catch (err) {
      setFormError(errorMessage(err, "La rubrique n'a pas pu être enregistrée. La migration SQL a-t-elle été exécutée ?"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy-800">Contenus du site</h1>
      <p className="mt-1 text-sm text-slate-600">Choisissez une rubrique, modifiez ses textes et sa photo, puis enregistrez.</p>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Rubriques">
        {CONTENT_SECTIONS.map((s) => (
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
        {!loading && error && <ErrorBox message={error} onRetry={reload} />}
      </div>

      {!loading && (
        <form onSubmit={onSubmit} className="mt-2 space-y-5 rounded-2xl bg-white p-5 sm:p-7" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">Emplacement : <span className="font-semibold text-ink">{section.where}</span></p>
            <Link to={section.path} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:underline">
              Voir sur le site <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {section.fields.map((f, i) => {
            if (f.type === 'heading') {
              return <h2 key={`h-${i}`} className="border-t border-slate-200 pt-5 text-lg font-bold text-navy-800">{f.label}</h2>;
            }
            if (f.type === 'image') {
              return (
                <div key="image">
                  <ImageUploader
                    label={f.label}
                    currentUrl={rows[current]?.image_url}
                    selectedUrl={selectedImageUrl}
                    file={file}
                    onFileChange={setFile}
                    onUrlChange={setSelectedImageUrl}
                    onKeep={() => setImageRemoved(false)}
                    removed={imageRemoved}
                    onRemove={() => setImageRemoved(true)}
                  />
                  {f.hint && <p className="mt-2 text-xs text-slate-500">{f.hint}</p>}
                </div>
              );
            }
            const id = `f-${current}-${f.name}`;
            return (
              <div key={f.name}>
                <label htmlFor={id} className="label">{f.label}{f.required ? ' *' : ''}</label>
                {f.type === 'textarea' ? (
                  <textarea id={id} name={f.name} rows={f.rows || 4} className="input" value={values[f.name] ?? ''} onChange={onChange} maxLength={f.max || 5000} />
                ) : (
                  <input id={id} name={f.name} className="input" value={values[f.name] ?? ''} onChange={onChange} maxLength={f.max || 300} />
                )}
                {f.type === 'textarea' && f.rows >= 8 && <p className="mt-1 text-xs text-slate-500">Séparez les paragraphes par une ligne vide.</p>}
                {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
              </div>
            );
          })}

          {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{formError}</p>}
          {notice && <p className="rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {saving ? 'Enregistrement…' : 'Enregistrer la rubrique'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
