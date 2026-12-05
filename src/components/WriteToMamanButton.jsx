import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../hooks/useSiteContent';

export default function WriteToMamanButton() {
  const { content } = useSiteContent('contact');
  const phone = (content.phone || '').replace(/\D/g, '');
  const hasWhatsAppNumber = phone.length >= 9 && !/^0+$/.test(phone) && !/^2430{8,}$/.test(phone);
  const message = encodeURIComponent('Bonjour Maman Nathalie, je vous écris depuis le site de la Fondation Musau.');
  const className = 'group fixed right-0 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center overflow-hidden rounded-l-2xl bg-[#168c58] text-white shadow-xl transition-[width,background-color] duration-300 hover:w-52 hover:bg-[#117747] focus-visible:w-52 max-sm:bottom-5 max-sm:top-auto max-sm:w-[166px] max-sm:translate-y-0 max-sm:rounded-full max-sm:px-1 sm:bottom-8 sm:right-5 sm:top-auto sm:h-12 sm:translate-y-0 sm:rounded-full sm:hover:w-52 sm:focus-visible:w-52';
  const contents = (
    <>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center sm:-ml-1">
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="whitespace-nowrap pr-5 text-sm font-bold opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:pr-3 max-sm:opacity-100">
        Écrire à Maman
      </span>
    </>
  );

  if (!hasWhatsAppNumber) {
    return (
      <Link to="/contact" className={className} aria-label="Écrire à Maman, ouvrir la page contact">
        {contents}
      </Link>
    );
  }

  return (
    <a
      href={`https://wa.me/${phone}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label="Écrire à Maman sur WhatsApp"
    >
      {contents}
    </a>
  );
}
