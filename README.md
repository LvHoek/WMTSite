# WMTforum — eerste versie

Een werkende forum-startversie in de sfeer van phpBB 2 / subSilver (blauw-grijs, circa 2003–2006). De site is statisch en kan op GitHub Pages worden gehost. Supabase verzorgt de database en tijdelijke accounts.

## Wat zit erin?

- Klassieke blauw-grijze forumindex, categorieën, onderwerpen en berichten.
- Openbaar lezen zonder account.
- Tijdelijk posten met alleen een nickname; geen e-mailadres of wachtwoord.
- Tijdelijke accounts verlopen na 30 dagen en kunnen niet posten zodra ze verlopen zijn.
- Nieuwe, lege forumgeschiedenis met startcategorieën.
- Mobiel bruikbaar, maar bewust met de klassieke phpBB-uitstraling.

De bekende historische nicknames (tristov, bazz, Nappie, Jaxx en Markieke) zijn genoteerd als historische aanknopingspunten, maar niet automatisch als accounts aangemaakt. Omdat de geschiedenis op rebuild staat, kan iedereen zelf opnieuw een nickname kiezen. Reserveer historische namen alleen met toestemming van de betreffende mensen.

## 1. Maak het Supabase-project aan

1. Maak een project op https://supabase.com/.
2. Ga naar **Authentication → Sign In / Providers** en schakel **Anonymous Sign-Ins** in.
3. Ga naar **SQL Editor**, plak de volledige inhoud van `supabase.sql` en voer die uit.
4. Open **Project Settings → API** en kopieer de Project URL en de publieke `anon`/`publishable` key.
5. Vul die waarden in `config.js` in.

Gebruik nooit de `service_role`- of geheime `secret`-key in deze website. De browsercode is voor iedereen zichtbaar. De databasebescherming zit in de RLS-policies in `supabase.sql`.

## 2. Test lokaal

Omdat de site JavaScript gebruikt, open je hem bij voorkeur via een lokale webserver in plaats van `file://`.

Met Python 3:

```bash
python -m http.server 8000
```

Open daarna http://localhost:8000.

Controleer: categorieën verschijnen, kies **Doe mee**, vul een nickname in, maak een onderwerp en plaats een reactie.

## 3. Publiceer via GitHub Pages

1. Maak een GitHub-repository, bijvoorbeeld `wmtforum`.
2. Upload alle bestanden uit deze map naar de hoofdmap van de repository.
3. Ga naar **Settings → Pages**.
4. Kies bij Build and deployment voor **Deploy from a branch**, selecteer `main` en `/ (root)` en sla op.
5. GitHub publiceert de site op `https://<jouw-gebruikersnaam>.github.io/wmtforum/`.

Een eigen domein kun je later koppelen via de GitHub Pages-instellingen.

## Tijdelijke accounts: belangrijke beperking

Supabase anonymous users zijn gekoppeld aan de browser. Als iemand uitlogt, browsergegevens wist of een ander apparaat gebruikt, kan die persoon niet opnieuw bij hetzelfde anonieme account. De database blokkeert posten na 30 dagen, maar verwijdert het Auth-account niet automatisch. Stel later een geplande opruimtaak in als je oude anonieme accounts echt wilt verwijderen.

Voor een openbare website is misbruikpreventie belangrijk. Schakel in Supabase CAPTCHA/Turnstile-beveiliging voor anonieme aanmeldingen in voordat je de site breed deelt. Voeg voor een volgende versie ook moderatie, meldknoppen, spamlimieten en back-ups toe.

## Huidige grenzen van deze eerste versie

- Geen beheerderspaneel of moderatie-interface.
- Geen privéberichten, avatars, signatures of wachtwoordherstel.
- Geen edit/delete-functie voor berichten.
- Geen automatische accountopschoning.
- De `profiles`-tabel bevat nicknames en is openbaar leesbaar voor weergave bij berichten; gebruik daarom geen echte namen of privégegevens als nickname zonder toestemming.

Dit is een eerste werkende basis, niet iets dat je al zonder verdere controle breed moet openstellen. Test eerst met een paar bekenden en controleer de Supabase-instellingen.
