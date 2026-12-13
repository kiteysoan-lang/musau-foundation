// =====================================================================
// Rubriques éditables du site (table site_content).
// Chaque rubrique décrit ses champs : l'espace d'administration construit
// son formulaire à partir de cette liste. Les valeurs "default" servent de
// contenu de départ tant qu'aucune version n'a été enregistrée.
// Colonnes de base : title, subtitle, content, quote, image_url.
// Tous les autres champs sont stockés dans la colonne JSON "data".
// =====================================================================

export const BASE_COLUMNS = ['title', 'subtitle', 'content', 'quote'];

const text = (name, label, def = '', extra = {}) => ({ type: 'text', name, label, default: def, ...extra });
const area = (name, label, def = '', rows = 4, extra = {}) => ({ type: 'textarea', name, label, default: def, rows, ...extra });
const image = (label, hint) => ({ type: 'image', name: 'image_url', label, hint });
const heading = (label) => ({ type: 'heading', label });

export const SECTIONS = [
  {
    key: 'hero',
    label: 'Accueil : bannière (hero)',
    where: "Tout en haut de la page d'accueil",
    path: '/',
    fields: [
      text('title', 'Titre principal', 'Des mains qui soutiennent, des vies qui avancent.', { required: true, max: 160 }),
      area('content', "Texte d'introduction", "La Fondation Musau accompagne les personnes en situation de handicap et les familles qui les soutiennent, pour que chacun puisse avancer vers l'autonomie.", 4),
      text('primary_label', 'Bouton principal (vers la page Don)', 'Soutenir la fondation', { max: 40 }),
      text('secondary_label', 'Bouton secondaire (vers les actions)', 'Découvrir nos actions', { max: 40 }),
      image('Photo du hero', "Photo en format portrait de préférence. Sans photo, le logo est affiché."),
    ],
  },
  {
    key: 'founder',
    label: 'Accueil : Maman Nathalie Musau',
    where: 'Introduction sur l’accueil et récit complet sur la page Maman Nathalie',
    path: '/maman-nathalie',
    fields: [
      text('title', 'Titre', 'Maman Nathalie Musau', { required: true, max: 160 }),
      text('subtitle', 'Sous-titre', 'Fondatrice de la Fondation Musau', { max: 200 }),
      area('content', 'Introduction et histoire complète', "À l'âge de deux ans, Nathalie Musau perd l'usage de ses membres inférieurs à cause de la poliomyélite. Très tôt, elle apprend à vivre et à avancer autrement.\n\nDe cette épreuve est née une conviction : le handicap n'est pas une fin, et personne ne devrait y faire face seul. Soutenue par sa famille, elle a choisi de consacrer sa vie aux personnes en situation de handicap et à celles qui les accompagnent.\n\nAujourd'hui, à travers la Fondation Musau, elle tend la main à celles et ceux qui ont besoin qu'on croie en eux.", 10, { required: true, hint: 'Le premier paragraphe est affiché en introduction sur l’accueil. L’histoire complète est publiée sur la page Maman Nathalie.' }),
      area('quote', 'Citation mise en avant (facultatif)', '', 2, { max: 300 }),
      image('Photo de Maman Nathalie', 'Format portrait (4:5) conseillé.'),
    ],
  },
  {
    key: 'pillars',
    label: 'Accueil : trois engagements',
    where: "Bloc de trois colonnes sur la page d'accueil",
    path: '/',
    fields: [
      text('title', 'Titre de la rubrique', 'Trois engagements pour que chacun avance', { required: true, max: 160 }),
      heading('Engagement 1'),
      text('p1_title', 'Titre', 'Accompagner', { max: 60 }),
      area('p1_text', 'Texte', 'Soutenir les personnes en situation de handicap et leurs familles dans leur quotidien.', 3),
      heading('Engagement 2'),
      text('p2_title', 'Titre', 'Reconnaître', { max: 60 }),
      area('p2_text', 'Texte', "Honorer le courage des mamans et des proches qui accompagnent les enfants à mobilité réduite.", 3),
      heading('Engagement 3'),
      text('p3_title', 'Titre', 'Rendre autonome', { max: 60 }),
      area('p3_text', 'Texte', "Favoriser l'autonomie pour que chacun puisse construire sa vie avec dignité.", 3),
    ],
  },
  {
    key: 'home_extra',
    label: 'Accueil : titres et appel au don',
    where: "Titres des blocs « actions » et « actualités », bandeau orange du bas",
    path: '/',
    fields: [
      text('actions_title', 'Titre du bloc actions', 'Nos dernières actions', { max: 120 }),
      text('events_title', 'Titre du bloc événements', 'Événements à venir', { max: 120 }),
      text('news_title', 'Titre du bloc actualités', 'À la une', { max: 120 }),
      heading("Bandeau d'appel au don"),
      text('cta_title', 'Titre', 'Votre don devient une action concrète', { max: 160 }),
      area('cta_text', 'Texte', 'Particuliers, entreprises ou institutions : chaque contribution finance directement nos actions sur le terrain.', 3),
      text('cta_label', 'Texte du bouton', 'Je fais un don', { max: 40 }),
    ],
  },
  {
    key: 'write_to_maman',
    label: 'Bouton « Écrire à Maman »',
    where: 'Bouton flottant affiché sur toutes les pages publiques',
    path: '/',
    fields: [
      text('widget_label', 'Texte du bouton flottant', 'Écrire à Maman', { max: 25 }),
      text('title', 'Titre de la fenêtre', 'Écrire à Maman', { max: 100 }),
      area('subtitle', 'Texte d’introduction', 'Vous souhaitez échanger avec Maman Nathalie ? Choisissez comment nous contacter.', 3, { max: 500 }),
      heading('Assistant IA'),
      text('assistant_label', 'Titre du choix IA', 'Discuter avec l’assistant', { max: 100 }),
      area('assistant_description', 'Description du choix IA', 'Obtenez une réponse immédiate sur la Fondation et ses actions.', 2, { max: 300 }),
      area('assistant_greeting', 'Message d’accueil de l’assistant', 'Bonjour ! Je suis l’assistant de la Fondation Musau. Comment puis-je vous renseigner ?', 3, { max: 500 }),
      area('assistant_guidance', 'Consignes complémentaires pour l’assistant', '', 4, { max: 1000, hint: 'L’assistant répond en français à partir des informations publiques du site. Ne saisissez pas de données confidentielles.' }),
      heading('Message à Maman'),
      text('email_label', 'Titre du choix message', 'Laisser un message à Maman', { max: 100 }),
      area('email_description', 'Description du choix message', 'Votre message sera transmis à Maman Nathalie par email.', 2, { max: 300 }),
    ],
  },
  {
    key: 'about',
    label: 'Page « À propos »',
    where: 'Page À propos (histoire, mission, vision, valeurs)',
    path: '/a-propos',
    fields: [
      text('title', 'Titre de la page', "Une fondation née du parcours et de l'engagement d'une femme", { required: true, max: 200 }),
      text('subtitle', 'Sous-titre', "La Fondation Musau ASBL agit en République démocratique du Congo auprès des personnes en situation de handicap et de leurs familles.", { max: 300 }),
      text('history_title', "Titre de l'histoire", 'Notre histoire', { max: 120 }),
      area('content', "Texte de l'histoire", "La Fondation Musau est née d'un parcours personnel. Atteinte de poliomyélite à l'âge de deux ans, Nathalie Musau a perdu l'usage de ses membres inférieurs. Grâce au soutien constant de sa mère, Thérèse Ndelela, elle a appris à avancer autrement et à conquérir son autonomie.\n\nDe cette expérience est née une conviction : aucune personne en situation de handicap ne devrait avancer seule, et aucune famille ne devrait porter ce combat sans soutien.\n\nConstituée en association sans but lucratif, la fondation accompagne les personnes à mobilité réduite et les familles qui les soutiennent, fidèle à sa devise : « Handicap's Helping Hands ».", 10, { required: true }),
      heading('Fondatrice (encadré)'),
      text('founder_name', 'Nom', 'Maman Nathalie Musau', { max: 120 }),
      text('founder_role', 'Fonction', 'Fondatrice', { max: 120 }),
      area('founder_text', 'Présentation', "Atteinte de poliomyélite dès l'âge de deux ans, Maman Nathalie Musau a fait de son parcours une force au service des personnes en situation de handicap et de leurs familles.", 4),
      image('Photo de la fondatrice (facultatif)', 'Affichée dans l’encadré de la fondatrice.'),
      heading('Mission et vision'),
      area('mission', 'Notre mission', "Accompagner les personnes en situation de handicap et les familles qui les soutiennent, pour favoriser leur autonomie, leur dignité et leur place dans la société.", 3),
      area('vision', 'Notre vision', "Une société où chaque personne en situation de handicap est reconnue, soutenue et en mesure de construire sa propre autonomie.", 3),
      heading('Valeurs'),
      text('values_title', 'Titre de la rubrique', 'Les valeurs qui nous guident', { max: 120 }),
      text('v1_title', 'Valeur 1 : titre', 'Compassion', { max: 60 }),
      area('v1_text', 'Valeur 1 : texte', "Écouter d'abord, agir ensuite, avec respect pour chaque personne accompagnée.", 2),
      text('v2_title', 'Valeur 2 : titre', 'Dignité', { max: 60 }),
      area('v2_text', 'Valeur 2 : texte', 'Reconnaître la valeur de chaque personne, au-delà de son handicap.', 2),
      text('v3_title', 'Valeur 3 : titre', 'Persévérance', { max: 60 }),
      area('v3_text', 'Valeur 3 : texte', "S'inspirer de celles et ceux qui ne baissent jamais les bras, comme Thérèse Ndelela.", 2),
    ],
  },
  {
    key: 'team',
    label: 'Page « Équipe »',
    where: 'Page de présentation de l’équipe',
    path: '/equipe',
    fields: [
      text('title', 'Titre de la page', 'Notre équipe', { max: 160 }),
      text('subtitle', 'Sous-titre', 'Découvrez les personnes engagées au service de la Fondation Musau.', { max: 300 }),
      area('content', 'Texte d’introduction', 'Une équipe engagée pour accompagner les personnes en situation de handicap et leurs familles.', 3, { max: 1000 }),
    ],
  },
  {
    key: 'prize',
    label: 'Page « Prix Thérèse Ndelela »',
    where: 'Page dédiée au Prix Thérèse Ndelela',
    path: '/prix-therese-ndelela',
    fields: [
      text('title', 'Titre', 'Prix Thérèse Ndelela', { required: true, max: 160 }),
      text('subtitle', 'Sous-titre', 'Honorer les mamans qui ne baissent jamais les bras', { max: 200 }),
      area('content', 'Texte', "Le Prix Thérèse Ndelela porte le nom de la mère de Maman Nathalie Musau. Lorsque la poliomyélite a privé sa fille de l'usage de ses jambes, Thérèse Ndelela n'a pas baissé les bras. Elle l'a soutenue, jour après jour, jusqu'à ce qu'elle devienne autonome.\n\nPar ce prix, Maman Nathalie Musau rend hommage à sa mère et, à travers elle, à toutes les mamans qui prennent en charge des enfants à mobilité réduite jusqu'à les rendre autonomes.\n\nLeur courage, souvent silencieux, mérite d'être vu, reconnu et célébré.", 12, { required: true }),
      area('quote', 'Citation mise en avant (facultatif)', '', 2, { max: 300 }),
      image('Photo de Thérèse Ndelela', 'Format portrait (4:5) conseillé.'),
      heading('Galerie photos (les photos se gèrent dans « Galerie photos »)'),
      text('gallery_title', 'Titre de la galerie', 'Galerie photos', { max: 120 }),
      area('gallery_text', 'Texte d\'introduction (facultatif)', 'Quelques images pour rendre hommage à ces mamans qui ne baissent jamais les bras.', 2),
      heading('Bandeau du bas'),
      text('cta_title', 'Titre', "Une maman près de vous mérite d'être honorée ?", { max: 160 }),
      text('cta_text', 'Texte', "Racontez-nous son histoire : nous serons heureux de vous écouter.", { max: 300 }),
      text('cta_label', 'Texte du bouton (vers Contact)', 'Nous écrire', { max: 40 }),
    ],
  },
  {
    key: 'prize_nathalie',
    label: 'Page « Prix Nathalie Musau »',
    where: 'Page dédiée au Prix Nathalie Musau',
    path: '/prix-nathalie-musau',
    fields: [
      text('title', 'Titre', 'Prix Nathalie Musau', { required: true, max: 160 }),
      text('subtitle', 'Sous-titre', 'Célébrer l’engagement en faveur de l’inclusion et de l’autonomie', { max: 200 }),
      area('content', 'Texte de présentation', 'Le Prix Nathalie Musau met à l’honneur les engagements qui contribuent à la dignité, à l’inclusion et à l’autonomie des personnes en situation de handicap.\n\nLa Fondation Musau présente ici les objectifs, les critères et les modalités de ce Prix. Ces informations peuvent être précisées par l’administration.', 12, { required: true }),
      area('quote', 'Citation mise en avant (facultatif)', '', 2, { max: 300 }),
      image('Visuel du Prix Nathalie Musau', 'Format portrait (4:5) conseillé.'),
      heading('Bandeau du bas'),
      text('cta_title', 'Titre', 'En savoir plus sur le Prix Nathalie Musau', { max: 160 }),
      text('cta_text', 'Texte', 'Contactez la Fondation pour obtenir des informations sur ce Prix.', { max: 300 }),
      text('cta_label', 'Texte du bouton (vers Contact)', 'Nous contacter', { max: 40 }),
    ],
  },
  {
    key: 'donate',
    label: 'Page « Don »',
    where: 'Page Faire un don (Mobile Money, banque, partenariats)',
    path: '/don',
    fields: [
      text('title', 'Titre de la page', 'Soutenir la Fondation Musau', { required: true, max: 160 }),
      text('subtitle', 'Sous-titre', 'Chaque contribution, quelle que soit sa taille, finance des actions concrètes auprès des personnes que nous accompagnons.', { max: 300 }),
      heading('Mobile Money'),
      text('mm_title', 'Titre', 'Don par Mobile Money', { max: 120 }),
      area('mm_intro', 'Introduction', "Envoyez votre don depuis votre téléphone vers l'un des numéros ci-dessous, en indiquant « Don Fondation Musau » en référence.", 2),
      text('mm1_operator', 'Opérateur 1', 'M-Pesa', { max: 40 }),
      text('mm1_number', 'Numéro 1', '+243 000 000 001', { max: 40 }),
      text('mm1_holder', 'Titulaire 1', 'Fondation Musau ASBL', { max: 80 }),
      text('mm2_operator', 'Opérateur 2', 'Airtel Money', { max: 40 }),
      text('mm2_number', 'Numéro 2', '+243 000 000 002', { max: 40 }),
      text('mm2_holder', 'Titulaire 2', 'Fondation Musau ASBL', { max: 80 }),
      text('mm3_operator', 'Opérateur 3', 'Orange Money', { max: 40 }),
      text('mm3_number', 'Numéro 3', '+243 000 000 003', { max: 40 }),
      text('mm3_holder', 'Titulaire 3', 'Fondation Musau ASBL', { max: 80 }),
      heading('Virement bancaire'),
      text('bank_title', 'Titre', 'Virement bancaire', { max: 120 }),
      text('bank_holder', 'Bénéficiaire', 'Fondation Musau ASBL', { max: 120 }),
      text('bank_name', 'Banque', 'Nom de la banque', { max: 120 }),
      text('bank_account', 'Numéro de compte', '0000 0000 0000 0000', { max: 60 }),
      text('bank_swift', 'Code SWIFT / BIC', 'XXXXCDKI', { max: 30 }),
      text('bank_currency', 'Devise', 'USD / CDF', { max: 40 }),
      heading('Autres façons de soutenir'),
      text('partner_title', 'Partenariat : titre', 'Devenir partenaire', { max: 120 }),
      area('partner_text', 'Partenariat : texte', "Entreprises, ONG, institutions : construisons ensemble des projets durables en faveur des personnes en situation de handicap et de leurs familles.", 3),
      text('inkind_title', 'Dons en nature : titre', 'Dons en nature et bénévolat', { max: 120 }),
      area('inkind_text', 'Dons en nature : texte', "Fauteuils, aides techniques, vivres, vêtements, compétences : vous pouvez aussi contribuer autrement. Écrivez-nous pour organiser votre appui.", 3),
    ],
  },
  {
    key: 'contact',
    label: 'Coordonnées, contact et pied de page',
    where: 'Page Contact et pied de page de toutes les pages',
    path: '/contact',
    fields: [
      text('title', 'Titre de la page Contact', 'Écrivez-nous', { required: true, max: 160 }),
      text('subtitle', 'Sous-titre', "Une question, une proposition de partenariat, une envie de rejoindre l'aventure ? Notre équipe vous répond.", { max: 300 }),
      heading('Coordonnées'),
      text('address', 'Adresse', 'Kinshasa, République démocratique du Congo', { max: 200 }),
      text('phone', 'Téléphone', '+243 000 000 000', { max: 40 }),
      text('email', 'Email', 'contact@fondationmusau.org', { max: 120 }),
      heading('Réseaux sociaux (adresse complète en https://…, laisser vide pour masquer)'),
      text('facebook', 'Facebook', '', { max: 300 }),
      text('instagram', 'Instagram', '', { max: 300 }),
      text('linkedin', 'LinkedIn', '', { max: 300 }),
      heading('Pied de page'),
      area('footer_text', 'Texte de présentation', "Association sans but lucratif engagée auprès des personnes en situation de handicap et de leurs familles en République démocratique du Congo.", 3),
    ],
  },
  {
    key: 'tv',
    label: 'Page Musau TV',
    where: 'Page Musau TV (vidéos YouTube)',
    path: '/musau-tv',
    fields: [
      text('title', 'Titre', 'Musau TV', { required: true, max: 80 }),
      text('subtitle', 'Sous-titre', 'Les vidéos de la Fondation Musau : témoignages, actions et rendez-vous.', { max: 300 }),
      text('channel_url', 'Adresse de la chaîne YouTube (https://…)', '', { max: 300, hint: "Affichée sur le bouton « S'abonner »." }),
      text('channel_id', 'Identifiant de la chaîne (commence par UC…)', '', { max: 40, hint: "Sert à la synchronisation automatique des vidéos. Il se trouve dans YouTube Studio > Paramètres > Chaîne > Paramètres avancés." }),
    ],
  },
  {
    key: 'headers',
    label: 'En-têtes des pages Actions et Actualités',
    where: 'Titres en haut des pages Actions et Actualités',
    path: '/actions',
    fields: [
      text('projects_title', 'Page Actions : titre', 'Nos actions sur le terrain', { max: 160 }),
      text('projects_subtitle', 'Page Actions : sous-titre', 'Découvrez les projets que nous menons et ceux que nous avons menés à terme grâce à nos soutiens.', { max: 300 }),
      text('news_title', 'Page Actualités : titre', 'Actualités', { max: 160 }),
      text('news_subtitle', 'Page Actualités : sous-titre', 'Suivez la vie de la fondation, nos réalisations et les témoignages de celles et ceux que nous accompagnons.', { max: 300 }),
      text('events_title', 'Page Événements : titre', 'Événements à venir', { max: 160 }),
      text('events_subtitle', 'Page Événements : sous-titre', 'Retrouvez les prochains rendez-vous de la fondation.', { max: 300 }),
    ],
  },
];

export const DEFAULT_CONTENT = Object.fromEntries(
  SECTIONS.map((s) => [
    s.key,
    Object.fromEntries(s.fields.filter((f) => f.type !== 'image' && f.type !== 'heading').map((f) => [f.name, f.default ?? ''])),
  ])
);

/**
 * Fusionne la ligne de la base avec les valeurs par défaut.
 * null / undefined => valeur par défaut ; chaîne vide => champ volontairement vidé.
 */
export function resolveSection(key, row) {
  const merged = { ...(DEFAULT_CONTENT[key] || {}), image_url: null };
  if (!row) return merged;
  const pick = (obj) => {
    Object.entries(obj || {}).forEach(([k, v]) => {
      if (v !== null && v !== undefined) merged[k] = v;
    });
  };
  pick({ title: row.title, subtitle: row.subtitle, content: row.content, quote: row.quote });
  pick(row.data);
  merged.image_url = row.image_url ?? null;
  return merged;
}

export function getLegacyHomeAxes(pillars) {
  return Array.from({ length: 8 }, (_, index) => {
    const number = index + 1;
    return {
      id: `legacy-axis-${number}`,
      title: pillars[`p${number}_title`] || '',
      text: pillars[`p${number}_text`] || '',
    };
  }).filter((axis) => axis.title || axis.text);
}
