# WMTsite - installatie zonder extra gebruikersprofielen

De bestaande `profiles`-tabel blijft uitsluitend nodig om een tijdelijk account aan de gekozen nickname te koppelen. Deze versie maakt geen nep-profielen, lid-sinds-gegevens, rangen of extra profielvelden aan. Er worden geen gebruikers of berichten gewist.

## Inhoud
- Forumonderwerpen 2002-2006: Op stap, Optreden, SRL, Stappen, 75 bands, Carnaval 1999 en de overige topics.
- Reageren op historische voorbeeldtopics via `demo_replies`.
- Bijlagen voor echte topics en reacties via Supabase Storage.
- In berichten wordt alleen de nickname getoond.
- `config.js` wordt niet meegeleverd en blijft op GitHub ongewijzigd.

## Supabase SQL - eenmalig uitvoeren
1. `wmt-attachments-only-migration.sql` voor bijlagen. Deze wijzigt geen profielvelden.
2. `demo-replies-no-profile-migration.sql` om reacties op historische voorbeeldtopics op te slaan.

Deze migraties verwijderen of wijzigen geen accounts, nicknames, topics of berichten. De bestaande `profiles`-tabel uit de oorspronkelijke installatie blijft nodig voor tijdelijke nickname-authenticatie.

## GitHub Pages
Upload `index.html`, `app.js`, `style.css` en `carnaval-1999.webp` naar de root van `LvHoek/WMTSite`, branch `main`, en vervang de bestaande versies. Laat `config.js` en het oorspronkelijke `supabase.sql` ongemoeid.
