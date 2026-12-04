import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteStore } from '../../context/SiteContentContext';
import { getLegacyHomeAxes } from '../../lib/defaultContent';
import { supabase } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';

const AXES_KEY = 'home_axes';
const createAxis = () => ({
  id: globalThis.crypto?.randomUUID?.() || `axis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  title: '',
  text: '',
});

function getInitialAxes(homeAxes, pillars) {
  if (Array.isArray(homeAxes.axes)) {
    return homeAxes.axes.map((axis) => ({ ...axis }));
  }
  return getLegacyHomeAxes(pillars);
}

function getInitialTitle(homeAxes, pillars) {
  if (homeAxes.title) return homeAxes.title;
  if (pillars.title === 'Trois engagements pour que chacun avance') return 'Nos axes d’intervention';
  return pillars.title || 'Nos axes d’intervention';
}

export default function ManageAxes() {
  const { user } = useAuth();
  const { get, rows, loading, setRow } = useSiteStore();
  const [title, setTitle] = useState('');
  const [axes, setAxes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (loading) return;
    const homeAxes = get(AXES_KEY);
    const pillars = get('pillars');
    setTitle(getInitialTitle(homeAxes, pillars));
    setAxes(getInitialAxes(homeAxes, pillars));
  }, [get, loading, rows]);

  const updateAxis = (id, patch) => {
    setAxes((items) => items.map((axis) => (axis.id === id ? { ...axis, ...patch } : axis)));
    setNotice('');
  };

  const moveAxis = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= axes.length) return;
    setAxes((items) => {
      const reordered = [...items];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      return reordered;
    });
    setNotice('');
  };

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (title.trim().length < 3) {
      setError('Le titre de la rubrique doit contenir au moins 3 caractères.');
      return;
    }
    const invalidAxis = axes.find((axis) => axis.title.trim().length < 2 || axis.text.trim().length < 3);
    if (invalidAxis) {
      setError('Chaque axe doit avoir un titre et une description.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        key: AXES_KEY,
        title: title.trim(),
        data: {
          axes: axes.map((axis, order) => ({
            id: axis.id,
            title: axis.title.trim(),
            text: axis.text.trim(),
            order,
          })),
        },
        updated_by: user?.id,
      };
      const { data, error: saveError } = await supabase
        .from('site_content')
        .upsert(payload, { onConflict: 'key' })
        .select()
        .single();
      if (saveError) throw saveError;
      setRow(data);
      setNotice('Les axes ont été enregistrés et sont visibles sur la page d’accueil.');
    } catch (saveError) {
      setError(errorMessage(saveError, 'Les axes n’ont pas pu être enregistrés.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="rounded-lg bg-white p-5 text-sm text-slate-600">Chargement des axes…</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">Axes de la Fondation</h1>
          <p className="mt-1 text-sm text-slate-600">Ajoutez et organisez les axes présentés sur la page d’accueil.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setAxes((items) => [...items, createAxis()])}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter un axe
        </button>
      </div>

      <form onSubmit={save} className="mt-6 space-y-5" noValidate>
        <section className="rounded-2xl bg-white p-5 sm:p-7">
          <label htmlFor="axes-heading" className="label">Titre de la rubrique</label>
          <input
            id="axes-heading"
            className="input"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setNotice('');
            }}
            maxLength={160}
            required
          />
        </section>

        {axes.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Aucun axe pour le moment. Ajoutez-en un pour l’afficher sur la page d’accueil.
          </p>
        )}

        {axes.map((axis, index) => (
          <section key={axis.id} className="space-y-4 rounded-2xl bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-navy-800">Axe {index + 1}</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn-outline !px-3 !py-2"
                  onClick={() => moveAxis(index, -1)}
                  disabled={index === 0}
                  aria-label={`Monter l’axe ${index + 1}`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn-outline !px-3 !py-2"
                  onClick={() => moveAxis(index, 1)}
                  disabled={index === axes.length - 1}
                  aria-label={`Descendre l’axe ${index + 1}`}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  onClick={() => setAxes((items) => items.filter((item) => item.id !== axis.id))}
                  aria-label={`Supprimer l’axe ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Supprimer
                </button>
              </div>
            </div>
            <div>
              <label htmlFor={`axis-title-${axis.id}`} className="label">Titre de l’axe</label>
              <input
                id={`axis-title-${axis.id}`}
                className="input"
                value={axis.title}
                onChange={(event) => updateAxis(axis.id, { title: event.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div>
              <label htmlFor={`axis-text-${axis.id}`} className="label">Description</label>
              <textarea
                id={`axis-text-${axis.id}`}
                className="input"
                rows={3}
                value={axis.text}
                onChange={(event) => updateAxis(axis.id, { text: event.target.value })}
                maxLength={1000}
                required
              />
            </div>
          </section>
        ))}

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        {notice && <p className="rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? 'Enregistrement…' : 'Enregistrer les axes'}
          </button>
        </div>
      </form>
    </div>
  );
}
