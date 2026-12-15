import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import SiteLogo from '../../components/SiteLogo';
import { useAuth } from '../../context/AuthContext';
import { errorMessage, isValidEmail } from '../../lib/utils';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

export default function Login() {
  const { user, isAdmin, profile, loading, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Connexion administrateur - Fondation Musau';
  }, []);

  if (!loading && user && isAdmin) return <Navigate to={redirectTo} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email.trim())) return setError('Saisissez une adresse email valide.');
    if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.');

    setSubmitting(true);
    try {
      const p = await signIn(email.trim(), password);
      if (!p || p.role !== 'admin') {
        await signOut();
        setError("Ce compte n'a pas les droits d'administration.");
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Connexion impossible.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <SiteLogo alt="Fondation Musau" className="mx-auto h-24 w-auto" />
        <h1 className="mt-4 text-3xl font-extrabold text-navy-800">Espace administration</h1>
        <p className="mt-1 text-sm text-slate-600">Connectez-vous pour gérer le contenu du site.</p>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="alert">
            Supabase n'est pas configuré : renseignez le fichier .env.
          </p>
        )}
        {user && profile && !isAdmin && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="alert">
            Vous êtes connecté sans droits administrateur.{' '}
            <button onClick={signOut} className="font-semibold underline">Se déconnecter</button>
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </div>
          <div>
            <label htmlFor="password" className="label">Mot de passe</label>
            <div className="relative">
              <input
                id="password"
                type={showPwd ? 'text' : 'password'}
                className="input pr-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-navy-700"
                aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPwd ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={submitting || !isSupabaseConfigured}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
        <Link to="/" className="mt-6 block text-center text-sm text-slate-600 hover:text-navy-700 hover:underline">Retour au site</Link>
      </div>
    </div>
  );
}
