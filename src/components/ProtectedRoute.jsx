import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FullScreenSpinner } from './Spinner';

/** Autorise l'accès uniquement aux utilisateurs connectés dont profiles.role = 'admin'. */
export default function ProtectedRoute({ children }) {
  const { user, profile, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  // Utilisateur connecté mais profil pas encore chargé
  if (!profile) return <FullScreenSpinner />;

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <ShieldAlert className="mx-auto h-12 w-12 text-red-600" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-extrabold text-navy-800">Accès refusé</h1>
          <p className="mt-2 text-sm text-slate-600">
            Votre compte ne dispose pas des droits d'administration nécessaires.
          </p>
          <button onClick={signOut} className="btn-primary mt-6">Se déconnecter</button>
        </div>
      </div>
    );
  }

  return children ?? <Outlet />;
}
