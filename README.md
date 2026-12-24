# WMTsite – labelcorrectie

Deze update verwijdert alle zichtbare meldingen/labels met de tekst reconstructie uit de forumweergave. In het topic **75 bands** staat links onder `nappie` expliciet **Lid sinds 1998**. De voorbeeldtopicstructuur en de bestaande Supabase-configuratie blijven behouden.

## Uploaden
Upload `app.js` en `index.html` naar de hoofdmap van `LvHoek/WMTSite` op de branch `main` en vervang de bestaande bestanden. Laat `config.js`, `supabase.sql` en `style.css` ongemoeid. De gewijzigde querystring in `index.html` zorgt ervoor dat de browser de nieuwe JavaScript-versie ophaalt.
