# PDF Scanner

Numérisez et exportez un PDF sans métadonnées intégrées au document ou aux images. PDF Scanner traite les pages sur votre appareil et les télécharge dans un seul PDF.

**Documentation**

[English](../README.md) · [Español](README.es.md) · [Русский](README.ru.md) · [简体中文](README.zh-Hans.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt-BR.md)

## À quoi sert cet outil ?

- Transformez des photos de reçus, de notes, de formulaires ou de documents papier en PDF multipage.
- Supprimez les métadonnées intégrées aux photos, comme les informations de caméra et les coordonnées GPS, lors de la création du PDF.
- Recadrez, faites pivoter, réorganisez ou supprimez des pages avant le téléchargement. L’application fonctionne localement sans compte ni base de données de documents.

## Démarrage rapide

Installez [Node.js](https://nodejs.org/) 22.14 ou une version ultérieure, qui inclut npm. Git est nécessaire pour cloner le dépôt.

```sh
git clone https://github.com/srllamadev/camscanner-pdf-nometa.git
cd camscanner-pdf-nometa
npm ci
npm run dev
```

Sous Windows, après avoir cloné ou extrait le dépôt, double-cliquez sur **Start-Scanner.bat**. Il installe les dépendances au premier lancement et ouvre le scanner dans le navigateur. Gardez la fenêtre ouverte pendant l’utilisation. Appuyez sur `Ctrl+C` pour arrêter le serveur.

Ouvrez dans le navigateur l’adresse locale affichée par Vite. Pour la caméra en direct, utilisez `localhost` sur le même appareil ou servez l’application en HTTPS. Vous pouvez aussi importer des images.

## Utiliser le scanner

1. Ouvrez l’application. Choisissez la langue dans la barre supérieure si nécessaire.
2. Sélectionnez **Ouvrir l’appareil photo** pour capturer une page ou **Importer des images** pour choisir des fichiers JPG, PNG ou WebP.
3. Faites glisser les quatre coins pour recadrer, faites pivoter si nécessaire, puis choisissez **Ajouter cette page**.
4. Modifiez, réorganisez ou supprimez les pages dans le panneau **Pages**. Sélectionnez **Télécharger le PDF** lorsque vous avez terminé.

### Captures d’écran

**1. Commencez dans la zone de numérisation**

![Commencez dans la zone de numérisation](../assets/img/1_Panel.png)

**2. Sélectionnez une image à importer**

![Sélectionnez une image à importer](../assets/img/2-Import-Image.png)

**3. Ajustez le recadrage et ajoutez la page**

![Ajustez le recadrage et ajoutez la page](../assets/img/3-Add-Page.png)

**4. Vérifiez les pages et téléchargez le PDF**

![Vérifiez les pages et téléchargez le PDF](../assets/img/4-export.png)

## Confidentialité et limites

Les images sont décodées, recadrées et réencodées dans le navigateur. L’application supprime les blocs de métadonnées JPEG facultatifs et crée un PDF avec les métadonnées automatiques désactivées. Elle n’envoie pas de documents et ne conserve aucun historique. La session est effacée au début du téléchargement.

La limite est de 12 pages, 24 Mio par image importée et 32 Mio d’images traitées par session. Les textes et marques visibles restent dans les pixels. Le navigateur gère l’emplacement de sauvegarde et peut utiliser un stockage temporaire interne.

## Compilation et vérification

```sh
npm test
npm run build
npm run preview
```

Les tests vérifient la suppression des métadonnées JPEG et la structure du PDF généré. Hébergez `dist/` sur un serveur statique HTTPS.

## Structure du projet

- `assets/img/` — Captures de la documentation.
- `docs/` — README traduits.
- `src/main.ts` — Caméra, éditeur et session.
- `src/scan-image.ts` — Décodage, recadrage et encodage.
- `src/jpeg.ts` — Filtrage des métadonnées JPEG.
- `src/pdf.ts` — Génération du PDF.
- `src/i18n.ts` — Textes et sélection de langue.
- `src/locales/` — Traductions supplémentaires.
- `tests/` — Tests des métadonnées.
- `AGENTS.md` — Instructions pour les agents de code.
