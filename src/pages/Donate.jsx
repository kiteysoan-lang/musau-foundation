import { useState } from 'react';
import { Building2, Check, Copy, Handshake, Landmark, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';
import { Spinner } from '../components/Spinner';

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copiez cette valeur :', value);
    }
  };
  return (
    <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-mist" aria-label={`Copier ${label}`}>
      {copied ? <Check className="h-3.5 w-3.5 text-navy-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copié' : 'Copier'}
    </button>
  );
}

export default function Donate() {
  const { content: c, loading } = useSiteContent('donate');
  if (loading) return <Spinner className="min-h-[60vh]" />;

  const mobileMoney = [1, 2, 3]
    .map((n) => ({ operator: c[`mm${n}_operator`], number: c[`mm${n}_number`], holder: c[`mm${n}_holder`] }))
    .filter((m) => m.operator && m.number);

  const bankRows = [
    ['Bénéficiaire', c.bank_holder, false],
    ['Banque', c.bank_name, false],
    ['Numéro de compte', c.bank_account, true],
    ['Code SWIFT / BIC', c.bank_swift, true],
    ['Devise', c.bank_currency, false],
  ].filter(([, v]) => v);

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} editSection="donate" />

      <section className="py-14">
        <div className="container-page space-y-14">
          {mobileMoney.length > 0 && (
            <div>
              <h2 className="flex items-center gap-3 text-3xl font-extrabold text-navy-800">
                <Smartphone className="h-7 w-7 text-sun-600" aria-hidden="true" /> {c.mm_title}
              </h2>
              {c.mm_intro && <p className="mt-2 max-w-2xl text-slate-700">{c.mm_intro}</p>}
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {mobileMoney.map((m) => (
                  <div key={m.operator} className="rounded-2xl border border-slate-200 p-5">
                    <h3 className="text-lg font-bold text-navy-800">{m.operator}</h3>
                    <p className="mt-3 font-display text-xl font-bold">{m.number}</p>
                    {m.holder && <p className="mt-1 text-sm text-slate-500">{m.holder}</p>}
                    <div className="mt-4"><CopyButton value={m.number} label={`le numéro ${m.operator}`} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bankRows.length > 0 && (
            <div>
              <h2 className="flex items-center gap-3 text-3xl font-extrabold text-navy-800">
                <Landmark className="h-7 w-7 text-sun-600" aria-hidden="true" /> {c.bank_title}
              </h2>
              <dl className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
                {bankRows.map(([k, v, copyable]) => (
                  <div key={k} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                    <dt className="text-sm text-slate-500">{k}</dt>
                    <dd className="flex items-center gap-3 font-semibold text-ink">
                      {v}
                      {copyable && <CopyButton value={v} label={k} />}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-navy-50 p-7">
              <Handshake className="h-8 w-8 text-navy-700" aria-hidden="true" />
              <h2 className="mt-3 text-2xl font-extrabold text-navy-800">{c.partner_title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{c.partner_text}</p>
              <Link to="/contact" className="btn-primary mt-5">Proposer un partenariat</Link>
            </div>
            <div className="rounded-2xl bg-mist p-7">
              <Building2 className="h-8 w-8 text-navy-700" aria-hidden="true" />
              <h2 className="mt-3 text-2xl font-extrabold text-navy-800">{c.inkind_title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{c.inkind_text}</p>
              <Link to="/contact" className="btn-outline mt-5">Nous contacter</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
