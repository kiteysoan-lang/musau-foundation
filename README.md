# Fondation Musau ASBL — Portail web & CMS

React 18 + Vite + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage) + PWA.

## Installation

```bash
npm install
cp .env.example .env     # puis renseigner l'URL et la clé anon Supabase
npm run dev
```

## Configuration Supabase

1. Créez un projet sur https://supabase.com
2. Ouvrez **SQL Editor** et exécutez tout le fichier `supabase/schema.sql`
   (tables, triggers, RLS, bucket Storage `media`, contenus éditables).
   Si la base existait déjà, exécutez dans l'ordre `supabase/002_site_content.sql` puis `supabase/003_site_content_data.sql` puis `supabase/004_events_videos.sql` puis `supabase/005_gallery.sql`.
3. **Authentication > Users > Add user** : créez le compte administrateur.
4. Promouvez-le :
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@fondationmusau.org';
   ```
5. Copiez `Project URL` et `anon public key` (Settings > API) dans `.env`.

## Accès administration

`/admin/login` — réservé aux profils dont `role = 'admin'`.

## À personnaliser avant la mise en ligne

- `src/pages/Donate.jsx` : numéros Mobile Money et coordonnées bancaires (valeurs fictives).
- `src/components/Footer.jsx` et `src/pages/Contact.jsx` : téléphone, email, adresse.
- `src/pages/About.jsx` : textes d'histoire et de présentation de la fondatrice.
- `public/icons/` : remplacez les icônes PWA par le logo officiel (192x192 et 512x512).

## Build & déploiement

```bash
npm run build     # génère dist/ avec service worker et manifest
npm run preview
```

Sur Netlify/Vercel/Cloudflare Pages, ajoutez une règle de réécriture SPA vers `/index.html`
et définissez les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.

## Contenus éditables

Dans `/admin/contenus`, toutes les rubriques se modifient (textes et photos) :
Maman Nathalie Musau, trois engagements, titres et appel au don de l'accueil,
page À propos, page Prix Thérèse Ndelela, page Don (Mobile Money, banque), coordonnées / réseaux
sociaux / pied de page, en-têtes des pages Actions et Actualités. Les projets, articles et messages
ont leurs propres écrans. Les administrateurs connectés voient aussi un bouton « Modifier cette
section » sur le site public. Les champs de chaque rubrique sont déclarés dans
`src/lib/defaultContent.js` : pour ajouter un champ, ajoutez-le simplement à la liste.

La bannière d'accueil se gère séparément dans `/admin/banniere` : ajout, modification, suppression,
activation, ordre, image, titre, badge/date et texte. Les diapositives utilisent la table existante
`site_content` (clé `hero_slides`) et le bucket Storage `media` ; aucune migration SQL supplémentaire
n'est nécessaire. Si aucune diapositive n'a encore été enregistrée, le contenu de l'ancienne bannière
est repris comme première diapositive.

Les axes affichés sur la page d'accueil se gèrent dans `/admin/axes` : l'administrateur peut ajouter,
modifier, supprimer et réordonner les axes. Les trois engagements existants sont repris automatiquement
comme contenu initial ; les axes sont enregistrés dans `site_content` (clé `home_axes`), sans migration.

Les photos de contenu sont affichées en entier dans leurs cadres, sans recadrage. Sur l'accueil,
la rubrique « Nos dernières actions » présente les trois projets réalisés les plus récents pour lesquels
une photo a été renseignée. Le bouton « Installer l'application » est proposé dans la barre de navigation
et déclenche l'invite d'installation PWA lorsque le navigateur la prend en charge.

La page publique `/confidentialite` décrit les données du formulaire de contact, les services techniques
utilisés et les moyens de nous contacter pour une demande relative aux données personnelles.
Un message de la Présidente s'affiche à la première ouverture de l'accueil dans chaque onglet ; sa fermeture
est mémorisée pour la session de cet onglet.

Le Prix Thérèse Ndelela est aussi mis en avant sur l'accueil, avec son visuel et un lien vers sa page.
Dans l'administration, les réglages des pages publiques sont regroupés sous « Pages » dans le menu latéral.
Le bouton flottant « Écrire à Maman » ouvre WhatsApp avec le téléphone configuré dans Contact, ou renvoie vers
le formulaire de contact si aucun numéro utilisable n'est renseigné. Les métadonnées Open Graph et Twitter de
la page d'accueil permettent aux réseaux sociaux de générer un aperçu du portail lors du partage.

## Charte graphique

Palette tirée du logo : `navy` (bleu du texte), `sun` (orange du t-shirt), `earth` (brun des mains)
dans `tailwind.config.js`. Logo : `public/logo.jpeg`.

## Événements et Musau TV

- **Événements** : `/admin/evenements` (date, lieu, lien, image, brouillon/publié). Les prochains événements
  apparaissent sur l'accueil et sur `/evenements` ; les passés sont rangés dans « Événements passés ».
- **Musau TV** (`/musau-tv`, style Netflix) : `/admin/videos`.
  - *Ajout manuel* : collez un lien YouTube, indiquez titre et rangée (catégorie).
  - *Synchronisation automatique* : renseignez l'identifiant de la chaîne (UC…) dans
    Contenus du site > Page Musau TV, déployez la fonction, puis cliquez sur « Synchroniser la chaîne » :
    ```bash
    supabase login
    supabase link --project-ref VOTRE_REF
    supabase functions deploy sync-youtube
    ```
    La fonction lit le flux RSS public de la chaîne (les ~15 dernières vidéos, sans clé API), est réservée
    aux administrateurs et n'écrase jamais une vidéo déjà importée. Étoile = vidéo à la une.

## Tableau de bord d'administration

Interface inspirée de WordPress / Joomla : barre d'administration (menu « + Nouveau », messages non lus,
compte), menu latéral repliable avec badge de messages, widgets (indicateurs, messages sur 30 jours,
messages récents, prochains événements, liste « À finaliser », brouillon rapide, derniers articles).

## Galerie photos (page Prix Thérèse Ndelela)

Affichée juste sous le texte de la page. Gestion dans `/admin/galerie` : envoi de plusieurs photos à la fois,
légendes, réordonnancement (flèches), suppression. Sur le site : grille type « masonry » et visionneuse plein
écran (flèches clavier, balayage tactile, Échap). Le titre et l'introduction se modifient dans
Contenus du site > Page « Prix Thérèse Ndelela ».
