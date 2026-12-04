import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export default function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [showHelp, setShowHelp] = useState(false);
  const isAppleMobile = /iPad|iPhone|iPod/.test(window.navigator.userAgent)
    || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setShowHelp(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installPrompt) {
      setShowHelp(true);
      return;
    }

    const prompt = installPrompt;
    setInstallPrompt(null);
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    else setShowHelp(true);
  };

  if (installed) return null;

  return (
    <>
      <button
        type="button"
        onClick={install}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-navy-200 px-3 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
        aria-label="Installer l’application Fondation Musau"
        title="Installer l’application"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Installer l’application</span>
      </button>

      {showHelp && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/60 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowHelp(false);
        }}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-help-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-700 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="install-help-title" className="text-xl font-bold text-navy-800">Installer l’application</h2>
                <p className="mt-3 text-sm leading-relaxed">
                  {isAppleMobile
                    ? 'Dans Safari, touchez le bouton Partager, puis « Sur l’écran d’accueil ».'
                    : 'Ouvrez le menu de votre navigateur, puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Cette option dépend du navigateur et de l’appareil.'}
                </p>
              </div>
              <button type="button" onClick={() => setShowHelp(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Fermer">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <button type="button" onClick={() => setShowHelp(false)} className="btn-primary mt-5">Compris</button>
          </section>
        </div>
      )}
    </>
  );
}
