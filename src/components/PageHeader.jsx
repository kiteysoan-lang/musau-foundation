import EditShortcut from './EditShortcut';

export default function PageHeader({ title, subtitle, editSection }) {
  return (
    <section className="bg-navy-800 text-white">
      <div className="container-page py-14 sm:py-20">
        {editSection && <EditShortcut section={editSection} className="mb-4" />}
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-navy-100">{subtitle}</p>}
      </div>
    </section>
  );
}
