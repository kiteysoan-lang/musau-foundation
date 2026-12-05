import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, ChevronLeft, Loader2, Mail, MessageCircle, Send, User } from 'lucide-react';
import Modal from './Modal';
import { useSiteContent } from '../hooks/useSiteContent';
import { supabase } from '../lib/supabaseClient';
import { errorMessage, isValidEmail } from '../lib/utils';

const INITIAL_EMAIL_FORM = { name: '', email: '', message: '', website: '' };
const PRESIDENT_EMAIL = 'presidente@musau-foundation.org';

async function getFunctionError(error) {
  const response = error?.context;
  if (!response || typeof response.json !== 'function') return null;
  return response.json().catch(() => null);
}

export default function WriteToMamanButton() {
  const { content } = useSiteContent('write_to_maman');
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('choices');
  const [conversation, setConversation] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState('');
  const [emailForm, setEmailForm] = useState(INITIAL_EMAIL_FORM);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [emailResult, setEmailResult] = useState(null);
  const conversationEnd = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    conversationEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [conversation, chatBusy]);

  const openChoices = () => {
    setView('choices');
    setConversation([]);
    setChatInput('');
    setChatError('');
    setEmailForm(INITIAL_EMAIL_FORM);
    setEmailError('');
    setEmailResult(null);
    setOpen(true);
  };

  const startChat = () => {
    setConversation([{ role: 'assistant', content: content.assistant_greeting }]);
    setChatError('');
    setView('chat');
  };

  const submitChat = async (event) => {
    event.preventDefault();
    const message = chatInput.trim();
    if (!message || chatBusy) return;

    const nextConversation = [...conversation, { role: 'user', content: message }];
    setConversation(nextConversation);
    setChatInput('');
    setChatError('');
    setChatBusy(true);

    try {
      const { data, error } = await supabase.functions.invoke('ecrire-a-maman', {
        body: { action: 'chat', messages: nextConversation },
      });
      if (error) {
        const details = await getFunctionError(error);
        throw new Error(details?.error || error.message);
      }
      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error("L'assistant n'a pas renvoyé de réponse.");
      }
      setConversation((items) => [...items, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setChatError(errorMessage(error, "L'assistant est momentanément indisponible. Vous pouvez laisser un message à Maman."));
    } finally {
      setChatBusy(false);
    }
  };

  const onEmailChange = (event) => {
    setEmailForm((form) => ({ ...form, [event.target.name]: event.target.value }));
  };

  const submitEmail = async (event) => {
    event.preventDefault();
    setEmailError('');
    if (emailForm.name.trim().length < 2) return setEmailError('Veuillez indiquer votre nom.');
    if (!isValidEmail(emailForm.email.trim())) return setEmailError('Veuillez saisir une adresse email valide.');
    if (emailForm.message.trim().length < 5) return setEmailError('Votre message est trop court.');

    setEmailBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('ecrire-a-maman', {
        body: {
          action: 'email',
          name: emailForm.name.trim(),
          email: emailForm.email.trim(),
          message: emailForm.message.trim(),
          website: emailForm.website,
        },
      });
      if (error) {
        const details = await getFunctionError(error);
        if (details?.messageSaved) {
          setEmailResult({ warning: details.error || "Votre message est enregistré, mais l'email de notification n'a pas pu être envoyé." });
          return;
        }
        throw new Error(details?.error || error.message);
      }
      if (!data?.emailSent) throw new Error("L'envoi du message n'a pas été confirmé.");
      setEmailResult({ warning: '' });
      setEmailForm(INITIAL_EMAIL_FORM);
    } catch (error) {
      setEmailError(errorMessage(error, "Votre message n'a pas pu être envoyé. Veuillez réessayer."));
    } finally {
      setEmailBusy(false);
    }
  };

  const title = content.title || 'Écrire à Maman';
  const widgetLabel = content.widget_label || 'Écrire à Maman';

  return (
    <>
      <button
        type="button"
        onClick={openChoices}
        className="group fixed right-0 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center overflow-hidden rounded-l-2xl bg-[#168c58] text-white shadow-xl transition-[width,background-color] duration-300 hover:w-52 hover:bg-[#117747] focus-visible:w-52 max-sm:bottom-5 max-sm:top-auto max-sm:w-52 max-sm:translate-y-0 max-sm:rounded-full max-sm:px-1 sm:bottom-8 sm:right-5 sm:top-auto sm:translate-y-0 sm:rounded-full sm:hover:w-52 sm:focus-visible:w-52"
        aria-label={widgetLabel}
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center sm:-ml-1">
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="whitespace-nowrap pr-5 text-sm font-bold opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:pr-3 max-sm:opacity-100">
          {widgetLabel}
        </span>
      </button>

      <Modal open={open} title={title} onClose={close}>
        {view === 'choices' && (
          <div>
            <p className="text-sm leading-relaxed text-slate-600">{content.subtitle}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={startChat}
                className="rounded-xl border border-navy-200 p-4 text-left transition hover:border-navy-500 hover:bg-navy-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy-600"
              >
                <Bot className="h-6 w-6 text-navy-700" aria-hidden="true" />
                <span className="mt-3 block font-bold text-navy-900">{content.assistant_label}</span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-600">{content.assistant_description}</span>
              </button>
              <button
                type="button"
                onClick={() => setView('email')}
                className="rounded-xl border border-sun-200 p-4 text-left transition hover:border-sun-500 hover:bg-sun-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sun-600"
              >
                <Mail className="h-6 w-6 text-sun-700" aria-hidden="true" />
                <span className="mt-3 block font-bold text-navy-900">{content.email_label}</span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-600">{content.email_description}</span>
              </button>
            </div>
          </div>
        )}

        {view === 'chat' && (
          <div>
            <button type="button" onClick={() => setView('choices')} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:underline">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Choisir une autre option
            </button>
            <div className="max-h-[42vh] min-h-40 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3" role="log" aria-live="polite" aria-label="Conversation avec l’assistant">
              {conversation.map((entry, index) => (
                <div key={`${entry.role}-${index}`} className={`flex gap-2 ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {entry.role === 'assistant' && <Bot className="mt-1 h-5 w-5 shrink-0 text-navy-700" aria-hidden="true" />}
                  <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed ${entry.role === 'user' ? 'bg-navy-700 text-white' : 'bg-white text-slate-800 shadow-sm'}`}>
                    {entry.content}
                  </p>
                  {entry.role === 'user' && <User className="mt-1 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />}
                </div>
              ))}
              {chatBusy && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> L’assistant prépare une réponse…</p>}
              <div ref={conversationEnd} />
            </div>
            {chatError && (
              <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="alert">
                <p>{chatError}</p>
                <button type="button" onClick={() => setView('email')} className="mt-2 font-semibold underline">Laisser un message à Maman</button>
              </div>
            )}
            <form onSubmit={submitChat} className="mt-3 flex gap-2">
              <label className="sr-only" htmlFor="maman-chat-input">Votre question</label>
              <input
                id="maman-chat-input"
                className="input min-w-0 flex-1"
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder="Écrivez votre question…"
                maxLength={1200}
                disabled={chatBusy}
              />
              <button type="submit" className="btn-primary shrink-0 !px-3" aria-label="Envoyer la question" disabled={chatBusy || !chatInput.trim()}>
                {chatBusy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
              </button>
            </form>
            {content.assistant_guidance && <p className="mt-2 text-xs text-slate-500">Assistant Fondation Musau · Réponses basées sur les informations du site.</p>}
          </div>
        )}

        {view === 'email' && (
          <div>
            <button type="button" onClick={() => setView('choices')} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:underline">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Choisir une autre option
            </button>
            {emailResult ? (
              <div className="rounded-xl bg-navy-50 p-5 text-center" role="status">
                <Mail className="mx-auto h-10 w-10 text-navy-700" aria-hidden="true" />
                {emailResult.warning ? (
                  <>
                    <h3 className="mt-3 font-bold text-navy-900">Message enregistré</h3>
                    <p className="mt-2 text-sm text-slate-700">{emailResult.warning} La Fondation pourra aussi le consulter dans l’administration.</p>
                  </>
                ) : (
                  <>
                    <h3 className="mt-3 font-bold text-navy-900">Message transmis</h3>
                    <p className="mt-2 text-sm text-slate-700">Votre message a été envoyé à {PRESIDENT_EMAIL}. Merci de nous avoir écrit.</p>
                  </>
                )}
                <button type="button" onClick={() => { setEmailResult(null); setView('choices'); }} className="btn-outline mt-4">Fermer</button>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm leading-relaxed text-slate-600">{content.email_description} Destinataire : <span className="font-semibold">{PRESIDENT_EMAIL}</span>.</p>
                <form onSubmit={submitEmail} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="maman-email-name" className="label">Votre nom</label>
                    <input id="maman-email-name" name="name" className="input" value={emailForm.name} onChange={onEmailChange} autoComplete="name" maxLength={120} required />
                  </div>
                  <div>
                    <label htmlFor="maman-email-address" className="label">Votre adresse email</label>
                    <input id="maman-email-address" name="email" type="email" className="input" value={emailForm.email} onChange={onEmailChange} autoComplete="email" maxLength={200} required />
                  </div>
                  <div>
                    <label htmlFor="maman-email-message" className="label">Votre message</label>
                    <textarea id="maman-email-message" name="message" rows={5} className="input" value={emailForm.message} onChange={onEmailChange} maxLength={5000} required />
                  </div>
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="maman-email-website">Ne pas remplir</label>
                    <input id="maman-email-website" name="website" tabIndex={-1} autoComplete="off" value={emailForm.website} onChange={onEmailChange} />
                  </div>
                  {emailError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{emailError}</p>}
                  <button type="submit" className="btn-primary w-full" disabled={emailBusy}>
                    {emailBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {emailBusy ? 'Envoi en cours…' : 'Envoyer à Maman'}
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
