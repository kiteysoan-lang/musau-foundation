// Sections éditables depuis l'espace d'administration (table site_content).
// Ces valeurs servent de contenu de départ tant qu'aucune version n'a été enregistrée.

export const SECTIONS = [
  { key: 'founder', label: 'Maman Nathalie Musau', where: "Page d'accueil, juste après le hero", path: '/' },
  { key: 'prize', label: 'Prix Thérèse Ndelela', where: 'Page « Prix Thérèse Ndelela »', path: '/prix-therese-ndelela' },
];

export const DEFAULT_CONTENT = {
  founder: {
    key: 'founder',
    title: 'Maman Nathalie Musau',
    subtitle: 'Fondatrice de la Fondation Musau',
    content:
      "À l'âge de deux ans, Nathalie Musau perd l'usage de ses membres inférieurs à cause de la poliomyélite. Très tôt, elle apprend à vivre et à avancer autrement.\n\nDe cette épreuve est née une conviction : le handicap n'est pas une fin, et personne ne devrait y faire face seul. Soutenue par sa famille, elle a choisi de consacrer sa vie aux personnes en situation de handicap et à celles qui les accompagnent.\n\nAujourd'hui, à travers la Fondation Musau, elle tend la main à celles et ceux qui ont besoin qu'on croie en eux.",
    quote: '',
    image_url: null,
  },
  prize: {
    key: 'prize',
    title: 'Prix Thérèse Ndelela',
    subtitle: 'Honorer les mamans qui ne baissent jamais les bras',
    content:
      "Le Prix Thérèse Ndelela porte le nom de la mère de Maman Nathalie Musau. Lorsque la poliomyélite a privé sa fille de l'usage de ses jambes, Thérèse Ndelela n'a pas baissé les bras. Elle l'a soutenue, jour après jour, jusqu'à ce qu'elle devienne autonome.\n\nPar ce prix, Maman Nathalie Musau rend hommage à sa mère et, à travers elle, à toutes les mamans qui prennent en charge des enfants à mobilité réduite jusqu'à les rendre autonomes.\n\nLeur courage, souvent silencieux, mérite d'être vu, reconnu et célébré.",
    quote: '',
    image_url: null,
  },
};
