# WMTsite — één voorbeeldtopic

WMTsite is een blauw-grijze communitysite in de stijl van phpBB 2 / subSilver. GitHub Pages verzorgt de website; Supabase verzorgt tijdelijke accounts en nieuwe onderwerpen en reacties.

## Wat is in deze versie aangepast?

- De bestaande WMTsite als geheel blijft intact: homepage, vormgeving, navigatie, aanmelden en Supabase-functies.
- Er staat precies één fictief voorbeeldtopic: **Stappen**, onder **Uitgaan**.
- Het voorbeeldtopic bevat drie nieuw geschreven reconstructieberichten van `jaxx`, `nappie` en `markieke`.
- Alle drie de berichtdatums vallen in 2000.
- De bekende nicknames op de homepage zijn overal in kleine letters geschreven: `tristov`, `bazz`, `nappie`, `jaxx`, `markieke`, `crool` en `wiske`.
- De carnavalsnaam wordt in de frontend en in het meegeleverde nieuwe-database-script geschreven als **LLLB**. De bestaande database hoeft hiervoor niet opnieuw te worden opgebouwd.
- De voorbeeldthread is alleen-lezen. Nieuwe onderwerpen en reacties van ingelogde tijdelijke leden worden nog steeds echt opgeslagen in Supabase.

## Historische nauwkeurigheid

De drie berichten in **Stappen** zijn fictieve voorbeeldteksten die zijn geschreven om de oude forumstijl te demonstreren. Ze zijn geen teruggevonden of letterlijk geciteerde historische berichten. De datums in 2000 zijn reconstructiedata.

## Configuratie en veiligheid

`config.js` is meegenomen zoals aangeleverd. De browserconfiguratie hoort alleen de publieke Supabase Project URL en Publishable key te bevatten. Gebruik nooit een `sb_secret_`-key of databasewachtwoord in GitHub.

## Database

De bestaande database blijft behouden. Voer `supabase.sql` niet opnieuw uit als de tabellen al bestaan. Deze update vereist geen database-reset of nieuwe tabellen.

## Publiceren op GitHub Pages

1. Pak `WMTsite-complete.zip` uit.
2. Upload **alle bestanden uit deze map** naar de hoofdmap van repository `LvHoek/WMTSite`, branch `main`.
3. Vervang de bestaande `index.html`, `app.js`, `style.css`, `config.js`, `supabase.sql` en `README.md`.
4. Commit de wijzigingen. GitHub Pages blijft ingesteld op `main` en `/(root)`.
5. Open `https://lvhoek.github.io/WMTSite/` en vernieuw de pagina volledig.

De bestaande Supabase-configuratie en databasegegevens worden in deze update niet opnieuw ingesteld.


## Tijdmachine: de WMT-kalender

- De zichtbare WMTsite-kalender start op **vrijdag 24 december 1999**.
- De datum schuift één dag vooruit bij iedere nieuwe kalenderdag in de tijdzone Europe/Amsterdam. Morgen (25 december 2026 in de echte kalender) toont de site dus 25 december 1999.
- De klok gebruikt voor alle bezoekers dezelfde tijdzone, zodat iedereen dezelfde WMTsite-datum ziet.
- Datums van nieuwe berichten uit Supabase worden in de interface omgerekend naar de WMTsite-kalender. De database bewaart de echte timestamps; sortering en opslag blijven intact.
- De vaste voorbeeldberichten van **Stappen** behouden hun opgegeven reconstructiedatums uit 2000.
- Je hoeft hiervoor geen SQL uit te voeren en geen Supabase-instellingen te wijzigen.

Voor een nieuwe startdatum moet later alleen `REAL_START_DAY` en `VIRTUAL_START_DAY` bovenaan `app.js` worden aangepast.

## Historische forumvoorbeelden (update)
- Het voorbeeldtopic **Stappen** en de drie voorbeeldreacties zijn verplaatst naar november 1999.
- In **Algemeen** staat nu een reconstructie van een post van `nappie` uit oktober 1999 over een afbeelding met verborgen bandnamen.
- De gekozen voorbeeld-datum is 17 oktober 1999; pas deze aan als de exacte dag later bekend wordt.
- Let op: de opgegeven Coast-link is een huidige vindplaats. De artikelpagina vermeldt publicatie op 11 april 2021, dus de URL zelf kan niet de link zijn geweest die in 1999 gedeeld werd. De thread maakt dat onderscheid zichtbaar.


## Afbeelding in het topic van nappie

Het onderwerp in Algemeen toont nu de 75-bands-puzzel als afbeelding in het bericht zelf. Er staat geen link naar het Coast-artikel meer. De afbeelding wordt vanaf een externe afbeeldingshost geladen; als die host de afbeelding verwijdert of hotlinking blokkeert, kan het plaatje later verdwijnen.
