import { Clock, ExternalLink, MapPin } from 'lucide-react';
import { formatTime, isHttpUrl } from '../lib/utils';

export default function EventCard({ event, past = false }) {
  const d = new Date(event.starts_at);
  const day = d.toLocaleDateString('fr-FR', { day: '2-digit' });
  const month = d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
  const year = d.getFullYear();

  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl bg-white ${past ? 'opacity-80' : ''}`}>
      {event.image_url && (
        <img src={event.image_url} alt="" loading="lazy" className="aspect-[16/9] w-full bg-navy-50 object-contain" />
      )}
      <div className="flex flex-1 gap-4 p-5">
        <div className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-white ${past ? 'bg-slate-500' : 'bg-navy-700'}`}>
          <span className="font-display text-2xl font-extrabold leading-none">{day}</span>
          <span className="mt-0.5 text-xs uppercase">{month}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold leading-snug text-navy-800">{event.title}</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-sun-600" aria-hidden="true" />
              {formatTime(event.starts_at)} · {year}
            </li>
            {event.location && (
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-sun-600" aria-hidden="true" /> {event.location}
              </li>
            )}
          </ul>
          {event.description && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-700">{event.description}</p>}
          {isHttpUrl(event.link_url) && (
            <a
              href={event.link_url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:underline"
            >
              En savoir plus <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
