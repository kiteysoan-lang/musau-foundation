import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSiteStore } from '../../context/SiteContentContext';
import ImageUploader from '../../components/ImageUploader';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import { ErrorBox, Spinner } from '../../components/Spinner';

const TEAM_KEY = 'team';
const SOCIAL_FIELDS = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'whatsapp', label: 'WhatsApp' },
];

function createMember() {
  return {
    id: globalThis.crypto?.randomUUID?.() || `member-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: '',
    role: '',
    image_url: null,
    socials: { facebook: '', instagram: '', linkedin: '', whatsapp: '' },
    _file: null,
    _url: null,
    _removed: false,
  };
}

function isValidSocialUrl(value) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function ManageTeam() {
  const { user } = useAuth();
  const { get, rows, loading, error: contentError, reload, setRow } = useSiteStore();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [members, setMembers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const savedUrls = useRef(new Set());

  useEffect(() => {
    if (loading || contentError) return;
    const team = get(TEAM_KEY);
    const initialMembers = Array.isArray(team.members) ? team.members : [];
    savedUrls.current = new Set(initialMembers.map((member) => member.image_url).filter(Boolean));
    setTitle(team.title || '');
    setSubtitle(team.subtitle || '');
    setIntroduction(team.content || '');
    setMembers(initialMembers.map((member) => ({
      ...member,
      socials: { facebook: '', instagram: '', linkedin: '', whatsapp: '', ...member.socials },
      _file: null,
      _url: null,
      _removed: false,
    })));
    setError('');
    setNotice('');
  }, [get, loading, contentError, rows]);

  const updateMember = (id, patch) => {
    setMembers((items) => items.map((member) => (member.id === id ? { ...member, ...patch } : member)));
    setNotice('');
  };

  const updateSocial = (id, network, value) => {
    setMembers((items) => items.map((member) => (
      member.id === id
        ? { ...member, socials: { ...member.socials, [network]: value } }
        : member
    )));
    setNotice('');
  };

  const moveMember = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= members.length) return;
    setMembers((items) => {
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
      setError('Le titre de la page doit contenir au moins 3 caractères.');
      return;
    }
    const incomplete = members.find((member) => (
      member.name.trim().length < 2
      || member.role.trim().length < 2
      || (!member._file && !member._url && (member._removed || !member.image_url))
    ));
    if (incomplete) {
      setError('Chaque membre doit avoir un nom, une fonction et une photo.');
      return;
    }
    const invalidSocial = members.some((member) => (
      SOCIAL_FIELDS.some(({ key }) => !isValidSocialUrl(member.socials?.[key] || ''))
    ));
    if (invalidSocial) {
      setError('Chaque lien social doit être une adresse web commençant par http:// ou https://.');
      return;
    }

    setSaving(true);
    const uploadedUrls = [];
    try {
      const savedMembers = [];
      for (const [order, member] of members.entries()) {
        let imageUrl = member._removed ? null : member.image_url;
        if (member._file) {
          imageUrl = await uploadImage(member._file, 'team');
          uploadedUrls.push(imageUrl);
        } else if (member._url) imageUrl = member._url;
        savedMembers.push({
          id: member.id,
          name: member.name.trim(),
          role: member.role.trim(),
          image_url: imageUrl,
          socials: Object.fromEntries(SOCIAL_FIELDS.map(({ key }) => [key, (member.socials?.[key] || '').trim()])),
          order,
        });
      }

      const { data, error: saveError } = await supabase.from('site_content').upsert({
        key: TEAM_KEY,
        title: title.trim(),
        subtitle: subtitle.trim(),
        content: introduction.trim(),
        data: { members: savedMembers },
        updated_by: user?.id,
      }, { onConflict: 'key' }).select().single();
      if (saveError) throw saveError;

      setRow(data);
      const retainedUrls = new Set(savedMembers.map((member) => member.image_url).filter(Boolean));
      const removedUrls = [...savedUrls.current].filter((url) => !retainedUrls.has(url));
      savedUrls.current = retainedUrls;
      await Promise.all(removedUrls.map((url) => deleteImageByUrl(url)));
      setMembers(savedMembers.map((member) => ({ ...member, _file: null, _url: null, _removed: false })));
      setNotice('La page Équipe a été enregistrée et les changements sont visibles sur le site.');
    } catch (saveError) {
      await Promise.all(uploadedUrls.map((url) => deleteImageByUrl(url)));
      setError(errorMessage(saveError, 'La page Équipe n’a pas pu être enregistrée.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (contentError) return <ErrorBox message={contentError} onRetry={reload} />;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">Page Équipe</h1>
          <p className="mt-1 text-sm text-slate-600">Présentez les membres, leurs fonctions, leurs photos et leurs liens sociaux.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/equipe" target="_blank" className="btn-outline !py-2">
            Voir la page <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button type="button" className="btn-primary" onClick={() => { setMembers((items) => [...items, createMember()]); setNotice(''); }}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter un membre
          </button>
        </div>
      </div>

      <form onSubmit={save} className="mt-6 space-y-5" noValidate>
        <section className="space-y-4 rounded-2xl bg-white p-5 sm:p-7">
          <div>
            <label htmlFor="team-title" className="label">Titre de la page</label>
            <input id="team-title" className="input" value={title} onChange={(event) => { setTitle(event.target.value); setNotice(''); }} maxLength={160} required />
          </div>
          <div>
            <label htmlFor="team-subtitle" className="label">Sous-titre</label>
            <input id="team-subtitle" className="input" value={subtitle} onChange={(event) => { setSubtitle(event.target.value); setNotice(''); }} maxLength={300} />
          </div>
          <div>
            <label htmlFor="team-introduction" className="label">Texte d’introduction</label>
            <textarea id="team-introduction" className="input" rows={3} value={introduction} onChange={(event) => { setIntroduction(event.target.value); setNotice(''); }} maxLength={1000} />
          </div>
        </section>

        {members.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Aucun membre pour le moment. Ajoutez un profil pour le présenter sur la page.
          </p>
        )}

        {members.map((member, index) => (
          <section key={member.id} className="space-y-4 rounded-2xl bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-navy-800">Membre {index + 1}</h2>
              <div className="flex items-center gap-2">
                <button type="button" className="btn-outline !px-3 !py-2" onClick={() => moveMember(index, -1)} disabled={index === 0} aria-label={`Monter le membre ${index + 1}`}>
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="btn-outline !px-3 !py-2" onClick={() => moveMember(index, 1)} disabled={index === members.length - 1} aria-label={`Descendre le membre ${index + 1}`}>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="inline-flex items-center gap-1.5 rounded px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50" onClick={() => { setMembers((items) => items.filter((item) => item.id !== member.id)); setNotice(''); }} aria-label={`Retirer le membre ${index + 1}`}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Retirer
                </button>
              </div>
            </div>

            <div>
              <label htmlFor={`team-name-${member.id}`} className="label">Nom complet *</label>
              <input id={`team-name-${member.id}`} className="input" value={member.name} onChange={(event) => updateMember(member.id, { name: event.target.value })} maxLength={120} required />
            </div>
            <div>
              <label htmlFor={`team-role-${member.id}`} className="label">Fonction *</label>
              <input id={`team-role-${member.id}`} className="input" value={member.role} onChange={(event) => updateMember(member.id, { role: event.target.value })} maxLength={160} required />
            </div>
            <ImageUploader
              label="Photo du membre *"
              currentUrl={member.image_url}
              selectedUrl={member._url}
              file={member._file}
              onFileChange={(file) => updateMember(member.id, { _file: file, _url: null, _removed: false })}
              onUrlChange={(url) => updateMember(member.id, { _url: url })}
              onKeep={() => updateMember(member.id, { _removed: false })}
              removed={member._removed}
              onRemove={() => updateMember(member.id, { _file: null, _url: null, _removed: true })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {SOCIAL_FIELDS.map(({ key, label }) => (
                <div key={key}>
                  <label htmlFor={`team-${key}-${member.id}`} className="label">{label} (facultatif)</label>
                  <input
                    id={`team-${key}-${member.id}`}
                    type="url"
                    className="input"
                    value={member.socials?.[key] || ''}
                    onChange={(event) => updateSocial(member.id, key, event.target.value)}
                    maxLength={300}
                    placeholder={`Lien ${label} complet (https://…)`}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        {notice && <p className="rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? 'Enregistrement…' : 'Enregistrer la page Équipe'}
          </button>
        </div>
      </form>
    </div>
  );
}
