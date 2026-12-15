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
   Si la base existait déjà, exécutez dans l'ordre `supabase/002_site_content.sql`, `supabase/003_site_content_data.sql`, `supabase/004_events_videos.sql`, `supabase/005_gallery.sql`, `supabase/006_maman_assistant.sql` et `supabase/007_push_notifications.sql`.
3. **Authentication > Users > Add user** : créez le compte administrateur.
4. Promouvez-le :
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@fondationmusau.org';
   ```
5. Copiez `Project URL` et `anon public key` (Settings > API) dans `.env`.

## Accès administration

`/admin/login` — réservé aux profils dont `role = 'admin'`.

Le guide d’utilisation du panneau d’administration est disponible dans [GUIDE_ADMINISTRATEUR.md](./GUIDE_ADMINISTRATEUR.md).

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
page À propos, pages Prix Nathalie Musau et Prix Thérèse Ndelela, page Don (Mobile Money, banque), coordonnées / réseaux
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

Dans les champs photo de l'administration, les administrateurs peuvent choisir un visuel déjà présent dans le bucket `media`, saisir une URL directe publique (par exemple une URL d’image Facebook) ou téléverser une nouvelle image. La sélection d’une image existante ou d’une URL ne copie pas le fichier dans Storage. Les liens de publication Facebook ne sont pas des liens directs d’image et les URL de photos peuvent expirer.

Le logo affiché dans l’en-tête, le pied de page et les emplacements de marque du portail se modifie dans **Pages → Logo du portail** (`/admin/logo`). Le réglage est stocké dans `site_content` (clé `site_settings`) et n’exige aucune migration SQL. Les icônes de l’application installée et l’icône d’onglet restent des fichiers statiques à remplacer dans `public/icons/`.

Les photos de contenu sont affichées en entier dans leurs cadres, sans recadrage. Sur l'accueil,
la rubrique « Nos dernières actions » présente les trois projets réalisés les plus récents pour lesquels
une photo a été renseignée. Le bouton « Installer l'application » est proposé dans la barre de navigation
et déclenche l'invite d'installation PWA lorsque le navigateur la prend en charge.

La page publique `/confidentialite` décrit les données du formulaire de contact, les services techniques
utilisés et les moyens de nous contacter pour une demande relative aux données personnelles.
Un message de la Présidente s'affiche à la première ouverture de l'accueil dans chaque onglet ; sa fermeture
est mémorisée pour la session de cet onglet.

Les Prix Nathalie Musau et Thérèse Ndelela sont mis en avant sur l'accueil. Le menu « Nos Prix » permet
d’accéder à chacune de leurs pages. Leurs titres, descriptions et visuels se règlent dans Pages > Prix Nathalie Musau
et Pages > Prix Thérèse Ndelela.
La présentation d’accueil de Maman Nathalie est réduite à son premier paragraphe ; le lien « Voir plus »
ouvre `/maman-nathalie`, son portrait détaillé éditable dans Pages > Accueil : Maman Nathalie Musau.
Dans l'administration, les réglages des pages publiques sont regroupés sous « Pages » dans le menu latéral.
La page « Équipe » est accessible sous le menu « À propos » et se gère dans `/admin/equipe` : titre,
introduction, profils des membres, photos, fonctions, liens sociaux et ordre d’affichage. Les profils sont
enregistrés dans `site_content` (clé `team`) et les photos dans le bucket `media`, sans migration supplémentaire.
Le bouton « Écrire à Maman » propose un assistant IA ou un formulaire de message. Son libellé, les textes des
deux choix, le message d’accueil et les consignes complémentaires de l’assistant se modifient dans
`/admin/contenus?section=write_to_maman`.
Les messages sont enregistrés dans l’administration et envoyés à `presidente@musau-foundation.org`.
Les métadonnées Open Graph et Twitter de la page d'accueil permettent aux réseaux sociaux de générer un aperçu du portail lors du partage.

### Déployer l’assistant et l’envoi de messages

L’assistant utilise DeepSeek et les emails sont envoyés avec Resend. Pour un projet existant, exécutez
`supabase/006_maman_assistant.sql` dans le SQL Editor. Ensuite, créez une clé API DeepSeek, vérifiez le domaine
d’envoi dans Resend et configurez les secrets côté Supabase (ne jamais mettre ces clés dans le frontend) :

```bash
supabase login
supabase link --project-ref VOTRE_REF
supabase secrets set DEEPSEEK_API_KEY=VOTRE_CLE_DEEPSEEK
supabase secrets set RESEND_API_KEY=VOTRE_CLE_RESEND
supabase secrets set MUSAU_EMAIL_FROM="Fondation Musau <contact@musau-foundation.org>"
supabase secrets set RATE_LIMIT_SECRET=UNE_CLE_ALEATOIRE_LONGUE
supabase functions deploy ecrire-a-maman --no-verify-jwt
```

`MUSAU_EMAIL_FROM` doit être une adresse autorisée par le domaine vérifié dans Resend. `SUPABASE_URL`,
`SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` sont fournis à la fonction par Supabase. L’endpoint public
applique une limite de requêtes par adresse réseau hachée; gardez les clés API uniquement dans les secrets
Supabase. L’assistant s’appuie sur les rubriques publiques enregistrées dans le site et ne conserve pas
l’historique de la conversation dans la base.

### Notifications sur l’application installée

Les personnes qui ont installé l’application peuvent activer les notifications depuis le bouton en forme de cloche. Le navigateur demande leur autorisation ; aucune notification n’est envoyée avant leur accord. La publication d’une nouvelle actualité ou d’un événement (y compris le passage d’un brouillon à publié) déclenche une notification.

Pour activer l’envoi :

1. Sur une base existante, exécutez `supabase/007_push_notifications.sql` dans le SQL Editor. Le schéma complet `supabase/schema.sql` inclut également cette table.
2. Générez une paire de clés VAPID avec `npx web-push generate-vapid-keys`. Ajoutez la clé publique dans `VITE_VAPID_PUBLIC_KEY` du `.env` local et des variables d’environnement de l’hébergeur web.
3. Configurez les secrets et déployez la fonction côté serveur :

   ```bash
   supabase secrets set VAPID_PUBLIC_KEY=VOTRE_CLE_PUBLIQUE
   supabase secrets set VAPID_PRIVATE_KEY=VOTRE_CLE_PRIVEE
   supabase secrets set VAPID_SUBJECT=mailto:contact@musau-foundation.org
   supabase functions deploy push-notifications
   ```

   La clé publique VAPID utilisée par le site et la fonction doit être la même. Ne mettez jamais la clé privée dans le frontend. `RATE_LIMIT_SECRET` doit aussi être configuré pour limiter les demandes d’abonnement.
4. Recompilez et redéployez le site, puis ouvrez l’application installée, touchez la cloche et autorisez les notifications. Le bouton n’apparaît que dans l’application installée et sur les appareils compatibles.

Les utilisateurs peuvent désactiver les notifications avec le même bouton. La suppression d’un abonnement expiré est automatique. Si l’envoi push échoue après la publication, l’article ou l’événement reste publié et l’administration affiche le problème.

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

Affichée juste sous le texte de la page. Gestion dans `/admin/galerie` : réutilisation des images du bucket
`media`, URL directe, envoi de plusieurs photos à la fois, légendes, réordonnancement (flèches), suppression
de l’entrée de galerie (le fichier source reste disponible). Sur le site : grille type « masonry » et visionneuse plein
écran (flèches clavier, balayage tactile, Échap). Le titre et l'introduction se modifient dans
Contenus du site > Page « Prix Thérèse Ndelela ».
