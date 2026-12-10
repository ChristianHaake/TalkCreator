# Privacyverklaring

**Redactioneel concept ter beoordelingsreview. Gegevens over hosting en het bewaren van technische verbindingsgegevens moeten vóór vrijgave worden bevestigd.**

Stand: 26 november 2026

Deze software is een opensourceproject voor gebruik in het onderwijs.

TalkCreator verwerkt je projectinvoer lokaal in de browser. Bij het ophalen van de website worden technische verbindingsgegevens doorgegeven aan de hostingprovider. Projectgegevens worden daarbij niet meegestuurd.

## Verantwoordelijke

Christian Haake  
Alte Ziegelei 7  
26197 Großenkneten  
Deutschland

E-mail: apps@haak3.de

## 1. Lokale opslag

Alle inhoud die je in TalkCreator invoert (projecttitels, vragen, notities, checklists, bronnen) blijft lokaal op je apparaat. Er is geen database met gebruikersinhoud, geen gebruikersaccount en je inhoud wordt niet geüpload naar de beheerder.

De opslag gebeurt via de volgende browsertechnologieën:

- **IndexedDB** (item `interview-creator-session`): je huidige project, zodat het bij je volgende bezoek weer beschikbaar is.
- **LocalStorage** (item `interview-creator-locale`): de taal die je hebt gekozen. Oudere projectversies onder het item `interview-creator-session` worden bij het eerste laden overgenomen.
- **Service worker-cache**: technische bestanden van de app (HTML, CSS, JavaScript), zodat de app ook offline werkt. Deze cache bevat geen inhoud die je zelf hebt ingevoerd.

## 2. Verwijderen van je gegevens

Je kunt je gegevens te allen tijde zelf verwijderen:

- Via de knop **"Project opnieuw instellen"** in de editor wordt het huidige project verwijderd en vervangen door een voorbeeldproject.
- Als je in je browser de websitegegevens van deze pagina wist (cookies/websitegegevens, of "Browsergegevens wissen"), worden alle lokaal opgeslagen gegevens van TalkCreator volledig verwijderd.

## 3. Cookies en analyse

De applicatie zelf plaatst geen cookies voor gebruikersprofielen of reclame. Voor technische bereik- en prestatiemeting gebruikt deze website Cloudflare Web Analytics. Het opgenomen script wordt geladen vanaf `static.cloudflareinsights.com` en stuurt meetgegevens zonder advertentie- of trackingcookies naar `cloudflareinsights.com/cdn-cgi/rum`. Het paginapad, de verwijzende pagina en browser- en prestatiegegevens kunnen worden verwerkt. Of de hostingprovider in individuele gevallen aanvullende technische beveiligingsmechanismen inzet, moet de beheerder controleren aan de hand van de actieve Cloudflare-configuratie. Meer informatie: [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) en [Privacyverklaring van Cloudflare](https://www.cloudflare.com/privacypolicy/).

## 4. Projectbestanden (opslaan / laden / exporteren)

Bij opslaan of exporteren maakt de app een bestand (JSON of Markdown) rechtstreeks in je browser en biedt dit aan als download. Bij laden wordt het bestand uitsluitend lokaal in je browser gelezen. In beide gevallen vindt er geen overdracht naar een server plaats.

## 5. Webhosting

De website wordt via Cloudflare Workers geleverd met statische bestanden. Voor de levering en de technische beveiliging verwerkt Cloudflare verbindingsgegevens zoals het IP-adres en het tijdstip van het ophalen. Welke protocollen actief zijn, wie er toegang toe heeft en hoe lang de gegevens worden bewaard, moet de beheerder controleren vóór vrijgave van deze tekst. Meer informatie: [Privacyverklaring van Cloudflare](https://www.cloudflare.com/privacypolicy/).

## 6. Externe ondersteuningspagina

De ondersteuningspagina bevat een link naar Buy Me a Coffee. Bij het enkel tonen van de pagina stuurt TalkCreator geen projectgegevens naar deze aanbieder. Pas wanneer je de externe link opent, maakt je browser een verbinding met Buy Me a Coffee; daar gelden diens [privacyvoorwaarden](https://buymeacoffee.com/privacy-policy).

## 7. Jouw rechten

De beheerder bewaart geen door jou ingevoerde projectinhouwd op een eigen server. Technische verbindingsgegevens bij het hosting moeten daarvan worden onderscheiden. Vragen over verwerking en betrokkene-rechten kun je richten aan het hierboven genoemde contactadres.
