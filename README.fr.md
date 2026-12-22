# Assignée garçon — lecteur non officiel

<img src="assets/icon.png" width="96" alt="Icône du lecteur">

Lecteur gratuit et non officiel en React Native / Expo pour [Assignée garçon](https://assigneegarcon.tumblr.com/), la BD de **Sophie Labelle**. Découvre une planche aléatoire en un clic ou parcours les publications originales dans l'ordre.

[Read in English](README.md)

## Télécharger

**[Télécharger l'APK Android (ARM64)](https://github.com/AndreaBeyer/AssigneeGarcon/releases/latest)**

- Application Android autonome (arm64-v8a), Android 7.0 ou version ultérieure.
- BD et interface en français et en anglais, mise en page adaptée aux téléphones et tablettes.
- Connexion Internet nécessaire. Sans compte, publicité, collecte de statistiques ni achat intégré.

## Fonctionnalités

- Choix entre [Assignée garçon (FR)](https://assigneegarcon.tumblr.com/) et [Assigned Male (EN)](https://assignedmale.tumblr.com/).

- Gros bouton **Au hasard** en bas, sans répétition immédiate.
- Icône pour partager le lien de la planche affichée via le menu de partage Android.
- Flèches pour naviguer dans les publications originales.
- Mise en page adaptable et thème clair/sombre du système.
- Images originales en haute résolution chargées directement depuis Tumblr, avec attribution et lien vers la publication.
- Détection des limites de l'archive sans télécharger l'intégralité des planches.

## Développement

```sh
npm ci
npm test
npm run check
npm start
```

Avec le SDK Android et Java installés, `npm run build:apk:local` produit un APK ARM64 dans `dist/assignee-garcon-reader-arm64.apk`. La clé de signature dédiée est conservée hors du dépôt.

## Crédits et indépendance

Ce lecteur non commercial n'est affilié ni à Sophie Labelle ni à Tumblr. Les droits sur les planches et leur signature restent à leurs titulaires. Aucune image de BD, capture de planche ou copie d'archive n'est incluse dans le dépôt ou l'APK. L'application consulte à la demande les publications publiques d'origine et fournit un lien direct vers chacune. La disponibilité dépend du site original.
