import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import EditShortcut from './EditShortcut';
import SiteLogo from './SiteLogo';

export default function HeroSlider({ slides }) {
  const activeSlides = slides.filter((slide) => slide.enabled !== false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [activeSlides.length]);

  useEffect(() => {
    if (paused || activeSlides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % activeSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeSlides.length, paused]);

  if (!activeSlides.length) return null;

  const slide = activeSlides[index] || activeSlides[0];
  const navigate = (direction) => {
    setIndex((current) => (current + direction + activeSlides.length) % activeSlides.length);
  };

  return (
    <section
      className="relative isolate w-full overflow-hidden bg-gradient-to-br from-[#08264c] via-[#114f88] to-[#087ca5] text-white"
      aria-label="À la une"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      {slide.image_url && (
        <img
          key={slide.image_url}
          src={slide.image_url}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
      )}
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#061b35]/95 via-[#08264c]/80 to-[#08264c]/40" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-32 -top-40 h-[30rem] w-[30rem] rounded-full border border-white/10 sm:-right-20" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -top-28 h-[25rem] w-[25rem] rounded-full border border-cyan-100/10" aria-hidden="true" />
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full opacity-40" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 65C220 150 415-10 680 65s455 100 760-18" fill="none" stroke="white" strokeOpacity=".22" strokeWidth="2" />
        <path d="M0 20C240 105 430-50 720 30s470 90 720-10" fill="none" stroke="#8be9f5" strokeOpacity=".3" strokeWidth="2" />
      </svg>
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-50" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 80c230-95 460 75 720 0s470-50 720 0v60H0Z" fill="#062646" fillOpacity=".42" />
        <path d="M0 80c230-95 460 75 720 0s470-50 720 0" fill="none" stroke="#a4f0f3" strokeOpacity=".35" strokeWidth="2" />
      </svg>

      <div className="container-page relative flex min-h-[620px] items-center py-12 sm:min-h-[590px] sm:py-16 lg:min-h-[640px] lg:py-20">
        <div className="relative z-10 max-w-3xl">
          <EditShortcut section="hero_slides" className="mb-4" />
          <div className="mb-8 inline-flex items-center gap-3 rounded-xl bg-white px-3 py-2 shadow-lg shadow-navy-950/10">
            <SiteLogo alt="Fondation Musau" className="h-11 w-auto max-w-[190px] object-contain sm:h-14" />
          </div>

          <div key={slide.id || index} className="animate-[hero-enter_.55s_ease-out_both]">
            {slide.badge && (
              <p className="mb-5 inline-flex rounded-md border border-sun-300/80 bg-sun-400 px-4 py-2 text-sm font-extrabold uppercase tracking-[.16em] text-navy-950 shadow-md sm:text-base">
                {slide.badge}
              </p>
            )}
            <h1 className="max-w-3xl text-3xl font-extrabold uppercase leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {slide.title}
            </h1>
            {slide.content && (
              <p className="mt-6 max-w-2xl border-l-2 border-cyan-200/70 pl-4 text-base leading-relaxed text-blue-50 sm:mt-8 sm:text-lg">
                {slide.content}
              </p>
            )}
          </div>

          {activeSlides.length > 1 && (
            <div className="mt-8 flex items-center gap-3" aria-label="Pagination des diapositives">
              {activeSlides.map((item, dotIndex) => (
                <button
                  key={item.id || dotIndex}
                  type="button"
                  aria-label={`Afficher la diapositive ${dotIndex + 1}`}
                  aria-current={index === dotIndex ? 'true' : undefined}
                  onClick={() => setIndex(dotIndex)}
                  className={`h-2.5 rounded-full transition-all ${index === dotIndex ? 'w-8 bg-sun-400' : 'w-2.5 bg-white/55 hover:bg-white'}`}
                />
              ))}
              <span className="ml-1 text-xs font-medium text-white/75" aria-live="polite">
                {index + 1} / {activeSlides.length}
              </span>
            </div>
          )}
        </div>

      </div>
      {activeSlides.length > 1 && (
        <div className="pointer-events-none absolute inset-x-2 top-1/2 z-20 flex -translate-y-1/2 justify-between sm:inset-x-5 lg:inset-x-8">
          <button
            type="button"
            aria-label="Diapositive précédente"
            onClick={() => navigate(-1)}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-navy-900 shadow-lg transition hover:scale-105 hover:bg-sun-400 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Diapositive suivante"
            onClick={() => navigate(1)}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-navy-900 shadow-lg transition hover:scale-105 hover:bg-sun-400 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
