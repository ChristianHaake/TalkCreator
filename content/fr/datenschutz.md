# Informations sur la protection des données

**Projet de texte soumis à validation de l'exploitant. Les informations relatives à l'hébergement et à la conservation des données techniques de connexion doivent être confirmées avant la publication.**

En date du : 26 novembre 2026

Ce logiciel est un projet open source destiné au secteur de l'éducation.

TalkCreator traite tes saisies de projet localement dans ton navigateur. Lors de la consultation du site, des données techniques de connexion sont transmises au fournisseur d'hébergement. Les entrées de projet ne sont pas transmises.

## Responsable

Christian Haake  
Alte Ziegelei 7  
26197 Großenkneten  
Deutschland

E-mail : apps@haak3.de

## 1. Stockage local

Tous les contenus que tu saisis dans TalkCreator (titre du projet, questions, notes, listes de contrôle, sources) restent localement sur ton appareil. Il n'existe aucune base de données de contenus utilisateur, aucun compte utilisateur et aucun envoi de tes contenus à l'exploitant.

Le stockage s'effectue via les technologies de navigateur suivantes :

- **IndexedDB** (entrée `interview-creator-session`) : ton projet actuel, afin qu'il soit de nouveau disponible lors de ta prochaine visite.
- **LocalStorage** (entrée `interview-creator-locale`) : ta langue choisie. Les anciennes versions de projet stockées sous l'entrée `interview-creator-session` sont reprises au premier chargement.
- **Cache du service worker** : les fichiers techniques de l'application (HTML, CSS, JavaScript), afin que l'application fonctionne également hors ligne. Ce cache ne contient aucun contenu que tu as saisi.

## 2. Suppression de tes données

Tu peux supprimer toi-même tes données à tout moment :

- Le bouton **« Réinitialiser le projet »** dans l'éditeur supprime le projet actuel et le remplace par un projet d'exemple.
- Si tu effaces dans ton navigateur les données de site de cette page (cookies/données de site ou « Effacer les données du navigateur »), toutes les données enregistrées localement par TalkCreator sont entièrement supprimées.

## 3. Cookies et analyse

L'application elle-même ne dépose aucun cookie à des fins de profilage ou de publicité. Pour la mesure technique d'audience et de performance, ce site utilise Cloudflare Web Analytics. Le script intégré est chargé depuis `static.cloudflareinsights.com` et envoie des données de mesure sans cookies publicitaires ni de suivi vers `cloudflareinsights.com/cdn-cgi/rum`. Le chemin de la page, le référent ainsi que des données relatives au navigateur et aux performances peuvent être traités. Le fait que le fournisseur d'hébergement utilise éventuellement d'autres mécanismes techniques de sécurité doit être vérifié par l'exploitant au regard de la configuration Cloudflare active. Informations complémentaires : [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) et [politique de confidentialité de Cloudflare](https://www.cloudflare.com/privacypolicy/).

## 4. Fichiers de projet (enregistrer / charger / exporter)

Lors de l'enregistrement ou de l'export, l'application crée un fichier (JSON ou Markdown) directement dans ton navigateur et te le propose comme téléchargement. Lors du chargement, le fichier est lu uniquement localement dans ton navigateur. Dans les deux cas, aucune transmission à un serveur n'a lieu.

## 5. Hébergement web

Le site est distribué via Cloudflare Workers avec des fichiers statiques. Pour la distribution et la sécurité technique, Cloudflare traite des données de connexion telles que l'adresse IP et l'heure de la consultation. Quels protocoles sont actifs, qui peut y accéder et combien de temps les données sont conservées doivent être vérifiés par l'exploitant avant la publication de ce texte. Informations complémentaires : [politique de confidentialité de Cloudflare](https://www.cloudflare.com/privacypolicy/).

## 6. Page de soutien externe

La page de soutien contient un lien vers Buy Me a Coffee. Le simple fait d'afficher la page n'envoie aucune donnée de projet à ce fournisseur. Ce n'est que lorsque tu ouvres le lien externe que ton navigateur établit une connexion avec Buy Me a Coffee ; sa [politique de confidentialité](https://buymeacoffee.com/privacy-policy) s'y applique.

## 7. Tes droits

L'exploitant n'enregistre aucun contenu de projet que tu as saisi sur son propre serveur. Les données techniques de connexion liées à l'hébergement sont à distinguer de cela. Pour toute question sur le traitement des données et les droits des personnes concernées, tu peux t'adresser à l'adresse de contact mentionnée ci-dessus.
