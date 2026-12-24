# WMTsite — versie 2

Een klassieke blauw-grijze phpBB 2 / subSilver-geïnspireerde communitysite, met GitHub Pages als hosting en Supabase voor accounts en live onderwerpen/berichten.

## Wat is nieuw in v2?

- De merknaam en paginatitel zijn overal **WMTsite**.
- De bekende nicknames `tristov`, `bazz`, `Nappie`, `Jaxx`, `Markieke`, `crool` en `wiske` staan als herkenningslijst op de startpagina. Dit zijn geen automatisch aangemaakte of geclaimde accounts.
- Zes voorbeeldonderwerpen met nieuwe voorbeeldtekst zorgen dat de site niet leeg oogt. Ze zijn duidelijk gemarkeerd als voorbeeldinhoud en zijn niet afkomstig uit een teruggevonden historisch archief.
- Verbeterde foutmeldingen rond Supabase, waaronder een gerichtere melding voor `Failed to fetch`.
- Demo-onderwerpen zijn alleen-lezen. Nieuwe onderwerpen en reacties worden echt in Supabase opgeslagen zodra de verbinding goed werkt.

## Belangrijk: config.js op GitHub

Het meegeleverde `config.js` is ingevuld met de Project URL en de publieke Publishable key die al in je huidige GitHub-repository staan. Beide waarden mogen in browsercode staan:

Controleer bij twijfel de waarden via Supabase → Project Settings → API Keys. Gebruik nooit een `sb_secret_`-key of databasewachtwoord in GitHub.

## Diagnose bij `Failed to fetch`

1. Controleer of `config.js` in de GitHub-repository dezelfde project-URL en volledige publishable key bevat als Supabase.
2. Open `https://<projectref>.supabase.co` niet als website; controleer dat de waarde in `SUPABASE_URL` exact de Project URL uit Supabase is, zonder extra spaties.
3. Controleer in Supabase dat het project Healthy is, de Data API aan staat en Anonymous Sign-ins ingeschakeld zijn.
4. Open in Supabase **Authentication → URL Configuration** en voeg `https://lvhoek.github.io/WMTSite/` toe aan de toegestane redirect URLs als die lijst wordt gebruikt.
5. Als het nog niet werkt, open de WMTsite-pagina en druk op F12 → Console en Network. Kijk naar het mislukte verzoek naar `supabase.co` en deel alleen de foutmelding/endpoint; deel geen geheime sleutel.

Een `Failed to fetch` is een netwerkfout en kan niet betrouwbaar alleen uit de tekst worden herleid. De browserconsole geeft aan welk verzoek faalt.

## Database

De bestaande database blijft dezelfde. Voer het oorspronkelijke `supabase.sql` niet opnieuw uit als de tabellen al bestaan. Dit pakket verandert de lokale voorbeeldinhoud en frontend; er is geen database-reset nodig.

## Publiceren

Upload de bestanden uit deze map (niet de ZIP zelf) naar de root van de repository `LvHoek/WMTSite`, branch `main`. GitHub Pages moet ingesteld blijven op **Deploy from a branch → main → /(root)**.
