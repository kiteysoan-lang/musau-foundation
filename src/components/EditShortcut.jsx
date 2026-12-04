import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/** Raccourci visible uniquement par les administrateurs connectés. */
export default function EditShortcut({ section, className = '' }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return null;
  return (
    <Link
      to={section === 'hero_slides' ? '/admin/banniere' : section === 'home_axes' ? '/admin/axes' : `/admin/contenus?section=${section}`}
      className={`inline-flex items-center gap-1.5 rounded-full bg-sun-500 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-sun-400 ${className}`}
    >
      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Modifier cette section
    </Link>
  );
}
