import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="py-24">
      <div className="container-page text-center">
        <p className="font-display text-8xl font-extrabold text-navy-700">404</p>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-800">Page introuvable</h1>
        <p className="mt-2 text-slate-600">L'adresse saisie n'existe pas ou a été déplacée.</p>
        <Link to="/" className="btn-primary mt-8">Retour à l'accueil</Link>
      </div>
    </section>
  );
}
