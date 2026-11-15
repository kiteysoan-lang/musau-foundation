import { Accessibility, Hand, Heart, HeartHandshake } from 'lucide-react';

const ITEMS = [
  { Icon: Accessibility, cls: '-left-6 -top-6 h-44 w-44 -rotate-12' },
  { Icon: HeartHandshake, cls: '-bottom-10 right-6 h-52 w-52 rotate-[10deg]' },
  { Icon: Hand, cls: 'left-1/3 top-1/2 hidden h-32 w-32 rotate-[18deg] sm:block' },
  { Icon: Heart, cls: 'right-1/4 -top-5 h-24 w-24 -rotate-[8deg]' },
];

/**
 * Filigrane décoratif (grandes icônes très pâles + motif de points).
 * À placer comme premier enfant d'un conteneur "relative overflow-hidden".
 * tone="light" pour un fond foncé, tone="dark" pour un fond clair.
 */
export default function Watermark({ tone = 'light', dots = true }) {
  const color = tone === 'light' ? 'text-white' : 'text-navy-700';
  const dot = tone === 'light' ? '#ffffff' : '#1B4F72';
  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden="true">
      {dots && (
        <div
          className="absolute inset-0 opacity-[0.09]"
          style={{ backgroundImage: `radial-gradient(${dot} 1.2px, transparent 1.2px)`, backgroundSize: '22px 22px' }}
        />
      )}
      {ITEMS.map(({ Icon, cls }, i) => (
        <Icon key={i} strokeWidth={1.25} className={`absolute ${color} opacity-[0.08] ${cls}`} />
      ))}
    </div>
  );
}
