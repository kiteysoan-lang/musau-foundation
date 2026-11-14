import { useState } from 'react';
import { Building2, Check, Copy, Handshake, Landmark, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

/* ⚠️ À REMPLACER par les vraies coordonnées de la fondation avant la mise en ligne. */
const MOBILE_MONEY = [
  { operator: 'M-Pesa', number: '+243 000 000 001', holder: 'Fondation Musau ASBL' },
  { operator: 'Airtel Money', number: '+243 000 000 002', holder: 'Fondation Musau ASBL' },
  { operator: 'Orange Money', number: '+243 000 000 003', holder: 'Fondation Musau ASBL' },
];

const BANK = {
  holder: 'Fondation Musau ASBL',
  bank: 'Nom de la banque',
  account: '0000 0000 0000 0000',
  swift: 'XXXXCDKI',
  currency: 'USD / CDF',
};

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
  return (
    <>
      <PageHeader title="Soutenir la Fondation Musau" subtitle="Chaque contribution, quelle que soit sa taille, finance des actions concrètes auprès des familles que nous accompagnons." />

      <section className="py-14">
        <div className="container-page space-y-14">
          <div>
            <h2 className="flex items-center gap-3 text-3xl font-extrabold text-navy-800">
              <Smartphone className="h-7 w-7 text-sun-600" aria-hidden="true" /> Don par Mobile Money
            </h2>
            <p className="mt-2 max-w-2xl text-slate-700">Envoyez votre don depuis votre téléphone vers l'un des numéros ci-dessous, en indiquant « Don Fondation Musau » en référence.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {MOBILE_MONEY.map((m) => (
                <div key={m.operator} className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="text-lg font-bold text-navy-800">{m.operator}</h3>
                  <p className="mt-3 font-display text-xl font-bold">{m.number}</p>
                  <p className="mt-1 text-sm text-slate-500">{m.holder}</p>
                  <div className="mt-4"><CopyButton value={m.number} label={`le numéro ${m.operator}`} /></div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="flex items-center gap-3 text-3xl font-extrabold text-navy-800">
              <Landmark className="h-7 w-7 text-sun-600" aria-hidden="true" /> Virement bancaire
            </h2>
            <dl className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {[
                ['Bénéficiaire', BANK.holder],
                ['Banque', BANK.bank],
                ['Numéro de compte', BANK.account],
                ['Code SWIFT / BIC', BANK.swift],
                ['Devise', BANK.currency],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                  <dt className="text-sm text-slate-500">{k}</dt>
                  <dd className="flex items-center gap-3 font-semibold text-ink">
                    {v}
                    {(k === 'Numéro de compte' || k === 'Code SWIFT / BIC') && <CopyButton value={v} label={k} />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-navy-50 p-7">
              <Handshake className="h-8 w-8 text-navy-700" aria-hidden="true" />
              <h2 className="mt-3 text-2xl font-extrabold text-navy-800">Devenir partenaire</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Entreprises, ONG, institutions : construisons ensemble des projets durables (éducation, santé, insertion économique).
                Nous co-construisons des partenariats avec suivi et rapports d'impact.
              </p>
              <Link to="/contact" className="btn-primary mt-5">Proposer un partenariat</Link>
            </div>
            <div className="rounded-2xl bg-mist p-7">
              <Building2 className="h-8 w-8 text-navy-700" aria-hidden="true" />
              <h2 className="mt-3 text-2xl font-extrabold text-navy-800">Dons en nature et bénévolat</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Vivres, vêtements, fournitures scolaires, compétences : vous pouvez aussi contribuer autrement.
                Écrivez-nous pour organiser votre appui.
              </p>
              <Link to="/contact" className="btn-outline mt-5">Nous contacter</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
