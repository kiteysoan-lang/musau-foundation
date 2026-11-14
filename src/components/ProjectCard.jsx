import { MapPin } from 'lucide-react';
import { STATUS_LABELS } from '../lib/utils';

export default function ProjectCard({ project }) {
  const done = project.status === 'realise';
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative aspect-[16/10] bg-navy-50">
        {project.image_url ? (
          <img src={project.image_url} alt={project.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-navy-500">Photo à venir</div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
            done ? 'bg-navy-700 text-white' : 'bg-sun-400 text-navy-900'
          }`}
        >
          {STATUS_LABELS[project.status] || project.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold text-navy-800">{project.title}</h3>
        {project.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="h-4 w-4" aria-hidden="true" /> {project.location}
          </p>
        )}
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-700">{project.description}</p>
      </div>
    </article>
  );
}
