import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';

const STORAGE_KEY = 'musau-president-message-seen';

function hasBeenSeen() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function PresidentialMessageModal() {
  const [open, setOpen] = useState(() => !hasBeenSeen());
  const closeButton = useRef(null);
  const dialog = useRef(null);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // La fenêtre reste fermée pour cette visite même si le stockage est indisponible.
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        dismiss();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = dialog.current?.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/75 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <section
        role="dialog"
        ref={dialog}
        aria-modal="true"
        aria-labelledby="president-message-title"
        aria-describedby="president-message-intro"
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/15 bg-gradient-to-r from-navy-900 via-navy-700 to-cyan-800 px-5 py-5 text-white sm:px-8 sm:py-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-sun-300">MUSAU FOUNDATION · 25 ANS</p>
            <h2 id="president-message-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Le message de la Présidente
            </h2>
            <p id="president-message-intro" className="mt-2 text-sm leading-relaxed text-blue-100">
              Découvrez la vision de Madame Nathalie Musau Kabunda pour une société plus inclusive.
            </p>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={dismiss}
            className="shrink-0 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
            aria-label="Fermer le message"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-5 py-6 text-[15px] leading-7 text-slate-700 sm:px-8 sm:py-8 sm:text-base">
          <p>
            Depuis la création de la MUSAU FOUNDATION en 2001, notre engagement repose sur une conviction profonde :
            aucune personne ne doit être privée de sa dignité, de ses droits ou de ses possibilités de réussite à cause
            de son handicap.
          </p>
          <p>
            Pendant 25 années, nous avons poursuivi un combat humain et social pour faire entendre la voix des personnes
            vivant avec handicap. Notre ambition n’est pas seulement d’apporter une assistance ponctuelle, mais de
            contribuer à construire un environnement dans lequel chaque personne handicapée peut apprendre, travailler,
            entreprendre, participer à la vie communautaire et vivre dignement.
          </p>
          <p>
            Aujourd’hui, nous voulons aller plus loin. Nous souhaitons développer des infrastructures adaptées,
            renforcer nos programmes de formation, améliorer l’accès aux équipements de mobilité et offrir davantage de
            possibilités d’autonomisation à nos bénéficiaires.
          </p>
          <p>
            Nous lançons un appel aux autorités, aux organisations internationales, aux entreprises, aux fondations et
            aux personnes de bonne volonté afin qu’ils deviennent des partenaires de cette vision. Ensemble, nous
            pouvons transformer des vies et construire une société dans laquelle le handicap ne constitue plus une
            barrière à l’avenir.
          </p>

          <div className="border-t border-slate-200 pt-5">
            <p className="font-bold text-navy-800">Madame Nathalie Musau Kabunda</p>
            <p className="text-sm text-slate-500">Fondatrice et présidente</p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={dismiss} className="btn-outline">Continuer la visite</button>
            <Link to="/a-propos" onClick={dismiss} className="btn-primary">
              Découvrir la Fondation <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
