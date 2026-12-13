import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';

export default function Privacy() {
  const { content: contact } = useSiteContent('contact');

  return (
    <>
      <PageHeader
        title="Politique de confidentialité"
        subtitle="Comment la Fondation Musau traite les informations lors de l’utilisation de ce site."
      />
      <article className="py-12 sm:py-16">
        <div className="container-page max-w-4xl space-y-8 text-slate-700">
          <section>
            <h2 className="text-2xl font-bold text-navy-800">Responsable et contact</h2>
            <p className="mt-3 leading-relaxed">
              La Fondation Musau ASBL est responsable des informations transmises par l’intermédiaire de ce site.
              Pour toute question ou demande relative à vos données, écrivez-nous à{' '}
              {contact.email
                ? <a className="font-semibold text-navy-700 underline" href={`mailto:${contact.email}`}>{contact.email}</a>
                : <a className="font-semibold text-navy-700 underline" href="/contact">notre formulaire de contact</a>}.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy-800">Informations recueillies</h2>
            <p className="mt-3 leading-relaxed">
              Lorsque vous utilisez le formulaire de contact, nous recueillons votre nom, votre adresse email et le
              contenu de votre message. Le sujet est facultatif. Ces informations servent à recevoir votre demande,
              vous répondre et assurer le suivi de l’échange.
            </p>
            <p className="mt-3 leading-relaxed">
              Si vous vous connectez à l’espace d’administration, le service d’authentification traite les informations
              nécessaires à la connexion et au maintien de la session.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy-800">Assistant et messages à Maman</h2>
            <p className="mt-3 leading-relaxed">
              Si vous choisissez l’assistant dans « Écrire à Maman », le texte de vos questions et les réponses
              précédentes de la conversation sont transmis à DeepSeek afin de générer une réponse fondée sur les
              informations publiques du site. L’historique de cette conversation n’est pas enregistré dans la base
              de la Fondation. Évitez d’y saisir des informations sensibles ou confidentielles. Le traitement par
              DeepSeek est soumis à la politique de confidentialité de ce fournisseur. Une empreinte hachée de
              l’adresse réseau est utilisée pour limiter les appels abusifs; les compteurs expirés sont nettoyés
              lors des requêtes ultérieures.
            </p>
            <p className="mt-3 leading-relaxed">
              Si vous choisissez de laisser un message, votre nom, votre adresse email et le contenu du message sont
              enregistrés dans l’administration de la Fondation et transmis par Resend à
              {' '}presidente@musau-foundation.org. Les données sont utilisées pour répondre à votre demande et en
              assurer le suivi. L’envoi et l’acheminement du message impliquent ces prestataires techniques.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy-800">Hébergement et partage</h2>
            <p className="mt-3 leading-relaxed">
              Les messages et les contenus du site sont hébergés au moyen des services Supabase utilisés par la
              Fondation. Ils ne sont pas vendus. Ils sont accessibles aux personnes autorisées à administrer le site
              et peuvent être traités par les prestataires techniques nécessaires à son fonctionnement.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy-800">Cookies et stockage sur l’appareil</h2>
            <p className="mt-3 leading-relaxed">
              Le site utilise le stockage technique du navigateur pour maintenir les sessions de l’espace
              d’administration et un service worker pour fournir les fonctions de l’application installable et mettre
              en cache certaines ressources publiques. Les polices peuvent être chargées depuis Google Fonts. Les
              miniatures et vidéos Musau TV sont fournies par YouTube lorsqu’elles sont consultées. L’assistant
              conversationnel utilise DeepSeek et l’envoi des messages à Maman utilise Resend.
            </p>
            <p className="mt-3 leading-relaxed">
              Aucun outil publicitaire ni outil de mesure d’audience n’est configuré dans le site. Les services tiers
              mentionnés ci-dessus peuvent appliquer leurs propres politiques lorsque votre navigateur les contacte.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy-800">Notifications de l’application</h2>
            <p className="mt-3 leading-relaxed">
              Si vous installez l’application et activez les notifications, le navigateur enregistre un identifiant
              technique d’abonnement et les clés nécessaires à l’envoi sécurisé des notifications. Ces informations
              sont stockées dans Supabase et utilisées uniquement pour envoyer les actualités et événements publiés.
              Le titre et un court résumé publics sont transmis au service de notifications du navigateur et peuvent
              apparaître sur l’écran verrouillé. L’activation est facultative et nécessite votre autorisation.
              Vous pouvez désactiver les notifications depuis le même bouton dans l’application ; les abonnements
              expirés sont supprimés lors des tentatives d’envoi.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy-800">Conservation et demandes</h2>
            <p className="mt-3 leading-relaxed">
              Les messages sont conservés dans l’outil d’administration le temps nécessaire à leur traitement et à
              leur suivi, puis peuvent être supprimés par l’équipe autorisée. Vous pouvez nous contacter pour demander
              l’accès à vos informations, leur correction ou leur suppression, sous réserve des obligations applicables.
            </p>
          </section>

          <p className="border-t border-slate-200 pt-5 text-sm text-slate-500">
            Cette politique concerne les traitements liés à ce site. Elle peut être mise à jour si ses fonctionnalités
            ou ses services évoluent.
          </p>
        </div>
      </article>
    </>
  );
}
