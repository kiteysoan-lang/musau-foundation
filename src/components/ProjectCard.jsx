import { Image as ImageIcon, MapPin } from 'lucide-react';
import { STATUS_LABELS } from '../lib/utils';

export default function ProjectCard({ project }) {
  const done = project.status === 'realise';
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-navy-200 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-navy-50 via-white to-sun-100/70">
        <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full border border-navy-200/50" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-sun-400/10" aria-hidden="true" />
        {project.image_url ? (
          <img src={project.image_url} alt={project.title} loading="lazy" className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain" />
        ) : (
          <div className="relative flex h-full flex-col items-center justify-center gap-2 text-sm font-medium text-navy-500">
            <ImageIcon className="h-9 w-9 opacity-60" aria-hidden="true" />
            <span>Photo à venir</span>
          </div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md ring-1 ring-white/70 ${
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
