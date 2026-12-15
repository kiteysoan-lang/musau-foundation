import { Facebook, Instagram, Linkedin, MessageCircle, Users } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';
import { Spinner } from '../components/Spinner';

const socialLinks = [
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle },
];

function safeExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

export default function Team() {
  const { content, loading } = useSiteContent('team');
  if (loading) return <Spinner className="min-h-[60vh]" />;

  const members = (Array.isArray(content.members) ? content.members : [])
    .filter((member) => member && member.name && member.role && member.image_url)
    .slice()
    .sort((left, right) => (left.order ?? 0) - (right.order ?? 0));
  const paragraphs = (content.content || '').split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <PageHeader title={content.title} subtitle={content.subtitle} />

      <section className="bg-mist py-12 sm:py-16">
        <div className="container-page">
          {paragraphs.length > 0 && (
            <div className="mx-auto mb-10 max-w-3xl space-y-3 text-center leading-relaxed text-slate-700">
              {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          )}

          {members.length === 0 ? (
            <div className="mx-auto max-w-xl bg-white px-6 py-12 text-center shadow-sm">
              <Users className="mx-auto h-10 w-10 text-navy-600" aria-hidden="true" />
              <p className="mt-4 text-slate-600">La présentation de notre équipe sera bientôt disponible.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member) => (
                <article key={member.id || member.name} className="overflow-hidden bg-white shadow-sm transition-shadow hover:shadow-lg">
                  <div className="flex justify-center bg-slate-100 py-6">
                    <img
                      src={member.image_url}
                      alt={`Portrait de ${member.name}`}
                      loading="lazy"
                      className="team-member-photo h-36 w-36 rounded-full object-cover sm:h-40 sm:w-40"
                    />
                  </div>
                  <div className="p-5 text-center">
                    <h2 className="text-xl font-extrabold text-navy-800">{member.name}</h2>
                    <p className="mt-1 font-medium text-sun-700">{member.role}</p>
                    <div className="mt-4 flex justify-center gap-2">
                      {socialLinks.map(({ key, label, Icon }) => {
                        const href = safeExternalUrl(member.socials?.[key]);
                        if (!href) return null;
                        return (
                          <a
                            key={key}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${label} de ${member.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-50 text-navy-700 transition hover:bg-navy-700 hover:text-white"
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
