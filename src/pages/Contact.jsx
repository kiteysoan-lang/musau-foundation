import { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage, isValidEmail } from '../lib/utils';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';

const initial = { name: '', email: '', subject: '', message: '', website: '' };

export default function Contact() {
  const { content: c } = useSiteContent('contact');
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Champ piège anti-spam : un humain ne le remplit pas
    if (form.website) {
      setSent(true);
      return;
    }
    if (form.name.trim().length < 2) return setError('Veuillez indiquer votre nom.');
    if (!isValidEmail(form.email.trim())) return setError('Veuillez saisir une adresse email valide.');
    if (form.message.trim().length < 5) return setError('Votre message est trop court.');

    setSubmitting(true);
    try {
      const { error: err } = await supabase.from('messages').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || null,
        message: form.message.trim(),
      });
      if (err) throw err;
      setSent(true);
      setForm(initial);
    } catch (e2) {
      setError(errorMessage(e2, "Votre message n'a pas pu être envoyé."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} editSection="contact" />
      <section className="py-14">
        <div className="container-page grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-3">
            {sent ? (
              <div className="rounded-2xl bg-navy-50 p-8 text-center" role="status">
                <CheckCircle2 className="mx-auto h-14 w-14 text-navy-600" aria-hidden="true" />
                <h2 className="mt-4 text-2xl font-extrabold text-navy-800">Message envoyé</h2>
                <p className="mt-2 text-slate-700">Merci pour votre message. Nous vous répondrons dans les meilleurs délais.</p>
                <button onClick={() => setSent(false)} className="btn-primary mt-6">Envoyer un autre message</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="label">Nom complet</label>
                    <input id="name" name="name" className="input" value={form.name} onChange={onChange} autoComplete="name" required maxLength={120} />
                  </div>
                  <div>
                    <label htmlFor="email" className="label">Email</label>
                    <input id="email" name="email" type="email" className="input" value={form.email} onChange={onChange} autoComplete="email" required maxLength={200} />
                  </div>
                </div>
                <div>
                  <label htmlFor="subject" className="label">Sujet (facultatif)</label>
                  <input id="subject" name="subject" className="input" value={form.subject} onChange={onChange} maxLength={200} />
                </div>
                <div>
                  <label htmlFor="message" className="label">Message</label>
                  <textarea id="message" name="message" rows={6} className="input" value={form.message} onChange={onChange} required maxLength={5000} />
                </div>
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Ne pas remplir</label>
                  <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
                </div>
                {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
                <button type="submit" className="btn-primary w-full sm:w-auto" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {submitting ? 'Envoi en cours…' : 'Envoyer le message'}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl bg-mist p-6">
              <h2 className="text-xl font-bold text-navy-800">Nos coordonnées</h2>
              <ul className="mt-4 space-y-4 text-sm text-slate-700">
                {c.address && <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-navy-600" aria-hidden="true" /> {c.address}</li>}
                {c.phone && <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-navy-600" aria-hidden="true" /> {c.phone}</li>}
                {c.email && <li className="flex gap-3"><Mail className="h-5 w-5 shrink-0 text-navy-600" aria-hidden="true" /> {c.email}</li>}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
