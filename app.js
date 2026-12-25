(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.WMT_CONFIG || {};
  const supabaseUrl = String(cfg.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const supabaseKey = String(cfg.SUPABASE_ANON_KEY || '').trim();
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl) &&
    /^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9._-]+)$/.test(supabaseKey);
  let db = null, currentUser = null, currentProfile = null, currentCategory = null, currentTopic = null;
  const demoCategories = [{"name":"Algemeen","slug":"algemeen","description":"Algemene gesprekken"},{"name":"Op stap","slug":"uitgaan","description":"Waar gaan we vanavond stappen?"},{"name":"Optreden","slug":"muziek","description":"Optredens, concerten en wie er meegaat"},{"name":"Foto's","slug":"fotos","description":"Foto's en herinneringen"},{"name":"Carnaval","slug":"carnaval","description":"Carnaval en LLLB"},{"name":"Onzin & slap geouwehoer","slug":"onzin","description":"Voor alles en niets"}];
  const demoTopics = [{"id":"demo-bands-illusion","slug":"algemeen","title":"75 bands","author":"nappie","created_at":"2002-10-17T18:00:00+02:00","posts":[{"author":"nappie","created_at":"2002-10-17T18:00:00+02:00","body":"Ik kwam een plaatje tegen waar allemaal bandnamen in verstopt zitten. Hoeveel kunnen jullie er vinden?","imageUrl":"https://www.teafortwo.ru/myimages/picquest/75bands.jpg","imageFallbacks":["https://i207.photobucket.com/albums/bb234/vurdlak8/illusions/75bands.jpg?height=525&mode=max&width=701","https://classic.dryang.org/flash/files/75_Bands_upscale_2300x1344.jpg"],"imageAlt":"Puzzel met 75 verborgen bandnamen"},{"author":"jaxx","created_at":"2002-10-17T18:24:00+02:00","body":"Ik zie er een paar, maar 75 ga ik nooit halen. Volgens mij zit er ook eentje verstopt die bijna niet te lezen is."},{"author":"markieke","created_at":"2002-10-17T19:02:00+02:00","body":"Haha, hier kun je dus de hele avond mee bezig zijn. Ik ga morgen nog eens kijken."},{"author":"crool","created_at":"2002-10-18T09:16:00+02:00","body":"Ik heb er gisteren veel te lang naar zitten staren. Sommige zijn echt flauw verstopt."},{"author":"nappie","created_at":"2002-10-18T12:41:00+02:00","body":"Nieuwe poging gedaan. Ik zit nog lang niet aan de 75!"}]},{"id":"demo-algemeen-foto","slug":"algemeen","title":"Wie heeft die foto nog?","author":"wiske","created_at":"2003-03-02T16:20:00+01:00","posts":[{"author":"wiske","created_at":"2003-03-02T16:20:00+01:00","body":"Volgens mij had iemand nog foto’s van die avond. Wie heeft ze ook alweer op de computer gezet?"},{"author":"lieke","created_at":"2003-03-02T16:44:00+01:00","body":"Ik heb er thuis nog een paar liggen. Moet ze alleen nog inscannen."},{"author":"rr","created_at":"2003-03-02T17:10:00+01:00","body":"Niet alles online zetten hè ;-)"},{"author":"nappie","created_at":"2003-03-03T08:12:00+01:00","body":"Gewoon alles sturen. Dan kunnen we de leukste eruit zoeken."}]},{"id":"demo-algemeen-wmt","slug":"algemeen","title":"WMT-site weer eens bijgewerkt","author":"tristov","created_at":"2004-01-12T20:33:00+01:00","posts":[{"author":"tristov","created_at":"2004-01-12T20:33:00+01:00","body":"Er staat weer wat nieuws op de site. Volgens mij moeten we de foto’s ook maar eens bijwerken."},{"author":"bazz","created_at":"2004-01-12T21:01:00+01:00","body":"Eerst zorgen dat iedereen de goede foto’s doorstuurt."},{"author":"markieke","created_at":"2004-01-13T10:08:00+01:00","body":"Ik heb nog een mapje gevonden. Neem ik binnenkort wel mee."},{"author":"jonno","created_at":"2004-01-13T17:42:00+01:00","body":"Als er maar geen foto van mij op de voorpagina komt."}]},{"id":"demo-algemeen-pc","slug":"algemeen","title":"Wie is er nog online?","author":"crool","created_at":"2005-08-03T23:11:00+02:00","posts":[{"author":"crool","created_at":"2005-08-03T23:11:00+02:00","body":"Is er nog iemand wakker of ben ik de enige die weer veel te laat achter de computer zit?"},{"author":"jaxx","created_at":"2005-08-03T23:18:00+02:00","body":"Blijkbaar niet dus."},{"author":"wiske","created_at":"2005-08-03T23:26:00+02:00","body":"Ik moest nog even kijken of er plannen waren voor het weekend."},{"author":"bazz","created_at":"2005-08-04T00:02:00+02:00","body":"Ga slapen joh, morgen weer vroeg eruit."}]},{"id":"demo-algemeen-kerst","slug":"algemeen","title":"Fijne kerstdagen allemaal","author":"markieke","created_at":"2006-12-24T11:26:00+01:00","posts":[{"author":"markieke","created_at":"2006-12-24T11:26:00+01:00","body":"Voor iedereen fijne kerstdagen! Maak er wat gezelligs van en tot snel."},{"author":"nappie","created_at":"2006-12-24T12:03:00+01:00","body":"Jullie ook! En niet te veel eten hè."},{"author":"tristov","created_at":"2006-12-24T13:17:00+01:00","body":"Fijne dagen! Na kerst maar weer eens afspreken."},{"author":"crool","created_at":"2006-12-24T15:05:00+01:00","body":"Fijne kerst allemaal!"}]},{"id":"demo-stappen","slug":"uitgaan","title":"Stappen","author":"jaxx","created_at":"2002-11-30T16:14:00+01:00","posts":[{"author":"jaxx","created_at":"2002-11-30T16:14:00+01:00","body":"Waar gaan we vanavond stappen? Ik heb wel zin om de deur uit te gaan."},{"author":"femke","created_at":"2002-11-30T16:28:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2002-11-30T16:41:00+01:00","body":"Of de speeltuin? Is ook alweer een tijdje geleden."},{"author":"tristov","created_at":"2002-11-30T17:02:00+01:00","body":"Ik stem voor Eindhoven. Daar is tenminste wat te beleven."},{"author":"bazz","created_at":"2002-11-30T17:09:00+01:00","body":"Eindhoven klinkt goed. Wie rijdt?"},{"author":"nappie","created_at":"2002-11-30T17:22:00+01:00","body":"Ik kijk even hoe laat ik klaar ben, maar heb wel zin."}]},{"id":"demo-stap-2003-jan","slug":"uitgaan","title":"Waar gaan we vanavond stappen?","author":"lieke","created_at":"2003-01-18T15:40:00+01:00","posts":[{"author":"lieke","created_at":"2003-01-18T15:40:00+01:00","body":"Waar gaan we vanavond stappen? Ik ben er wel aan toe."},{"author":"femke","created_at":"2003-01-18T15:52:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2003-01-18T16:05:00+01:00","body":"Speeltuin dan?"},{"author":"rr","created_at":"2003-01-18T16:20:00+01:00","body":"Als we maar niet eerst een uur staan te overleggen."},{"author":"crool","created_at":"2003-01-18T17:01:00+01:00","body":"Ik ben erbij. Laat maar weten waar verzamelen."}]},{"id":"demo-stap-bert-terug","slug":"uitgaan","title":"Bert is weer terug!","author":"bert","created_at":"2003-09-06T13:22:00+02:00","posts":[{"author":"bert","created_at":"2003-09-06T13:22:00+02:00","body":"Ik ben weer terug van mijn St. Vincent exchange! Vanavond wil ik eigenlijk gewoon in Gilze gaan stappen. Wie heeft zin?"},{"author":"femke","created_at":"2003-09-06T13:39:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2003-09-06T13:47:00+02:00","body":"Gilze is goed. Anders de speeltuin?"},{"author":"bazz","created_at":"2003-09-06T14:02:00+02:00","body":"Welkom terug! Ik ben erbij."},{"author":"wiske","created_at":"2003-09-06T14:18:00+02:00","body":"Eindelijk weer terug. Eerst verhalen vertellen en dan stappen!"},{"author":"nappie","created_at":"2003-09-06T15:01:00+02:00","body":"Bert trakteert zeker op een rondje?"}]},{"id":"demo-stap-2003-nov","slug":"uitgaan","title":"Zaterdagavond: plannen?","author":"bazz","created_at":"2003-11-22T16:10:00+01:00","posts":[{"author":"bazz","created_at":"2003-11-22T16:10:00+01:00","body":"Waar gaan we vanavond stappen? Eindhoven of houden we het dichter bij huis?"},{"author":"femke","created_at":"2003-11-22T16:19:00+01:00","body":"Bij de Tip?"},{"author":"tristov","created_at":"2003-11-22T16:33:00+01:00","body":"Eindhoven! Ik wil wel weer eens die kant op."},{"author":"jaap","created_at":"2003-11-22T16:48:00+01:00","body":"013 is ook nog een optie."},{"author":"jonno","created_at":"2003-11-22T17:05:00+01:00","body":"Ik wacht nog even af waar de rest heen gaat."}]},{"id":"demo-stap-2004-feb","slug":"uitgaan","title":"Wie heeft er plannen voor vanavond?","author":"markieke","created_at":"2004-02-14T14:55:00+01:00","posts":[{"author":"markieke","created_at":"2004-02-14T14:55:00+01:00","body":"Wie gaan er vanavond mee? Ik heb nog geen plannen."},{"author":"femke","created_at":"2004-02-14T15:03:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-02-14T15:21:00+01:00","body":"Ik zeg speeltuin. Lekker makkelijk."},{"author":"tristov","created_at":"2004-02-14T15:44:00+01:00","body":"Ik wil eigenlijk naar Eindhoven."},{"author":"bazz","created_at":"2004-02-14T15:50:00+01:00","body":"Dan gaan we toch naar Eindhoven?"},{"author":"markieke","created_at":"2004-02-14T16:06:00+01:00","body":"Ik zou wel willen, maar ik moet vanavond werken bij Amarant. Ga maar zonder mij, volgende keer ben ik er weer bij."}]},{"id":"demo-stap-2004-apr","slug":"uitgaan","title":"Vanavond weer op pad?","author":"crool","created_at":"2004-04-03T16:31:00+02:00","posts":[{"author":"crool","created_at":"2004-04-03T16:31:00+02:00","body":"Waar gaan we vanavond stappen? Ik ben in voor iets leuks."},{"author":"femke","created_at":"2004-04-03T16:43:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-04-03T16:57:00+02:00","body":"013 misschien?"},{"author":"rr","created_at":"2004-04-03T17:06:00+02:00","body":"013 vind ik prima."},{"author":"wiske","created_at":"2004-04-03T17:20:00+02:00","body":"Ik ben nog niet overtuigd. Nijmegen is ook leuk."}]},{"id":"demo-stap-2004-sep","slug":"uitgaan","title":"Waar gaan we vanavond stappen?","author":"jaxx","created_at":"2004-09-11T15:19:00+02:00","posts":[{"author":"jaxx","created_at":"2004-09-11T15:19:00+02:00","body":"Zaterdag! Waar gaan we heen vanavond?"},{"author":"femke","created_at":"2004-09-11T15:31:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-09-11T15:43:00+02:00","body":"Speeltuin!"},{"author":"tristov","created_at":"2004-09-11T16:00:00+02:00","body":"Eindhoven, mensen. Eindhoven."},{"author":"bazz","created_at":"2004-09-11T16:08:00+02:00","body":"Ik sluit me bij Tristan aan."},{"author":"lieke","created_at":"2004-09-11T16:35:00+02:00","body":"Ik wacht op een definitief plan."}]},{"id":"demo-stap-2005-feb","slug":"uitgaan","title":"Vanavond Eindhoven?","author":"marie","created_at":"2005-02-12T14:03:00+01:00","posts":[{"author":"marie","created_at":"2005-02-12T14:03:00+01:00","body":"Ik zit nu voor een half jaar op kamers in Eindhoven. Jullie moeten hier echt eens komen stappen!"},{"author":"femke","created_at":"2005-02-12T14:15:00+01:00","body":"Bij de Tip?"},{"author":"tristov","created_at":"2005-02-12T14:28:00+01:00","body":"Eindhoven lijkt me wel wat. Ik ben erbij."},{"author":"bazz","created_at":"2005-02-12T14:34:00+01:00","body":"Ja, doen. Marie mag de route uitleggen."},{"author":"jaxx","created_at":"2005-02-12T15:02:00+01:00","body":"Als we maar een plek afspreken waar iedereen het kan vinden."},{"author":"marc","created_at":"2005-02-12T15:18:00+01:00","body":"Ik kan ook wel mee. Ben nog niet zo bekend met alle plekken hier, dus ik sluit gewoon aan waar jullie heen gaan."}]},{"id":"demo-stap-2005-apr","slug":"uitgaan","title":"Nijmegen vanavond?","author":"wiske","created_at":"2005-04-09T15:26:00+02:00","posts":[{"author":"wiske","created_at":"2005-04-09T15:26:00+02:00","body":"Ik heb zin om in Nijmegen te gaan stappen. Wie gaat mee?"},{"author":"bazzin","created_at":"2005-04-09T15:39:00+02:00","body":"Nijmegen! Ik ben voor."},{"author":"femke","created_at":"2005-04-09T15:45:00+02:00","body":"Bij de Tip?"},{"author":"tristov","created_at":"2005-04-09T16:01:00+02:00","body":"Waarom niet Eindhoven?"},{"author":"bazz","created_at":"2005-04-09T16:09:00+02:00","body":"Eindhoven is voor mij makkelijker, maar Nijmegen kan ook."},{"author":"crool","created_at":"2005-04-09T16:31:00+02:00","body":"Jullie maken het weer moeilijk. Ik ga waar de meeste mensen heen gaan."}]},{"id":"demo-stap-2005-jun","slug":"uitgaan","title":"Marie kent Eindhoven inmiddels","author":"marie","created_at":"2005-06-18T13:49:00+02:00","posts":[{"author":"marie","created_at":"2005-06-18T13:49:00+02:00","body":"Ik woon nu alweer een paar maanden op kamers in Eindhoven. Als jullie komen stappen, kan ik de boel hier wel laten zien."},{"author":"tristov","created_at":"2005-06-18T14:01:00+02:00","body":"Kijk, dat is handig. Eindhoven dus!"},{"author":"bazz","created_at":"2005-06-18T14:10:00+02:00","body":"Ik stem ook voor Eindhoven."},{"author":"femke","created_at":"2005-06-18T14:18:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2005-06-18T14:32:00+02:00","body":"Of 013. Ik blijf het proberen."},{"author":"lieke","created_at":"2005-06-18T15:02:00+02:00","body":"Marie, jij mag de route en het verzamelpunt bepalen."}]},{"id":"demo-stap-2005-okt","slug":"uitgaan","title":"Waar gaan we zaterdag heen?","author":"jonno","created_at":"2005-10-22T16:12:00+02:00","posts":[{"author":"jonno","created_at":"2005-10-22T16:12:00+02:00","body":"Waar gaan we vanavond stappen? Ik heb vervoer als we een beetje op tijd beslissen."},{"author":"femke","created_at":"2005-10-22T16:20:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2005-10-22T16:35:00+02:00","body":"Speeltuin, laatste aanbod."},{"author":"wiske","created_at":"2005-10-22T16:44:00+02:00","body":"Nijmegen dan?"},{"author":"bazzin","created_at":"2005-10-22T17:02:00+02:00","body":"Ik ga mee naar Nijmegen."},{"author":"bazz","created_at":"2005-10-22T17:13:00+02:00","body":"Ik probeer Tristan nog voor Eindhoven te porren."},{"author":"markieke","created_at":"2005-10-22T17:26:00+02:00","body":"Ik sla deze zaterdag over, ik heb dienst bij Amarant. Veel plezier en niet te laat maken hè."}]},{"id":"demo-stap-2006-jan","slug":"uitgaan","title":"Eerste weekend van het jaar","author":"markieke","created_at":"2006-01-07T14:38:00+01:00","posts":[{"author":"markieke","created_at":"2006-01-07T14:38:00+01:00","body":"Nieuw jaar, nieuwe plannen. Waar gaan we vanavond stappen?"},{"author":"femke","created_at":"2006-01-07T14:45:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-01-07T15:02:00+01:00","body":"013!"},{"author":"tristov","created_at":"2006-01-07T15:14:00+01:00","body":"Eindhoven blijft mijn voorkeur."},{"author":"bazz","created_at":"2006-01-07T15:20:00+01:00","body":"Eindhoven voor mij ook."},{"author":"rr","created_at":"2006-01-07T15:48:00+01:00","body":"Ik ga mee als er vanavond nog een besluit valt."}]},{"id":"demo-stap-2006-mar","slug":"uitgaan","title":"Vanavond weer?","author":"crool","created_at":"2006-03-18T15:33:00+01:00","posts":[{"author":"crool","created_at":"2006-03-18T15:33:00+01:00","body":"Waar gaan we vanavond stappen? Het is alweer veel te lang geleden."},{"author":"femke","created_at":"2006-03-18T15:45:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-03-18T15:58:00+01:00","body":"Speeltuin of 013, ik ben flexibel."},{"author":"nappie","created_at":"2006-03-18T16:06:00+01:00","body":"Ik ben erbij, waar het ook wordt."},{"author":"lieke","created_at":"2006-03-18T16:30:00+01:00","body":"Laat even weten hoe laat."}]},{"id":"demo-stap-2006-jul","slug":"uitgaan","title":"Zomeravond: Nijmegen of Eindhoven?","author":"wiske","created_at":"2006-07-15T16:08:00+02:00","posts":[{"author":"wiske","created_at":"2006-07-15T16:08:00+02:00","body":"Ik zou graag weer eens naar Nijmegen gaan."},{"author":"bazzin","created_at":"2006-07-15T16:19:00+02:00","body":"Ja, Nijmegen! Vorige keer was gezellig."},{"author":"tristov","created_at":"2006-07-15T16:31:00+02:00","body":"Eindhoven is ook een optie hoor."},{"author":"bazz","created_at":"2006-07-15T16:42:00+02:00","body":"Ik zeg Eindhoven."},{"author":"femke","created_at":"2006-07-15T16:55:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-07-15T17:07:00+02:00","body":"013 dan maar?"}]},{"id":"demo-stap-2006-dec","slug":"uitgaan","title":"Laatste zaterdag voor kerst","author":"jaxx","created_at":"2006-12-23T15:55:00+01:00","posts":[{"author":"jaxx","created_at":"2006-12-23T15:55:00+01:00","body":"Waar gaan we vanavond stappen? Nog even een goede afsluiter voor kerst."},{"author":"femke","created_at":"2006-12-23T16:02:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-12-23T16:15:00+01:00","body":"013 is ook open neem ik aan."},{"author":"tristov","created_at":"2006-12-23T16:28:00+01:00","body":"Eindhoven!"},{"author":"bazz","created_at":"2006-12-23T16:34:00+01:00","body":"Ik ga met Tristan mee."},{"author":"nappie","created_at":"2006-12-23T17:01:00+01:00","body":"Eerst even eten met familie, daarna kijk ik waar jullie zijn."}]},{"id":"demo-carnaval-foto","slug":"carnaval","title":"Carnaval 1999","author":"bazz","created_at":"2003-02-22T14:40:00+01:00","posts":[{"author":"bazz","created_at":"2003-02-22T14:40:00+01:00","body":"Kwam deze foto nog tegen van carnaval. Wat een club bij elkaar! Wie weet nog precies waar dit was?","imageUrl":"carnaval-1999.webp","imageAlt":"Groepsfoto tijdens carnaval 1999 met blauwe en gele ballonnen"},{"author":"crool","created_at":"2003-02-22T14:52:00+01:00","body":"Haha, wat een foto. Je moet wel even zoeken voordat je iedereen gevonden hebt!"},{"author":"wiske","created_at":"2003-02-22T15:08:00+01:00","body":"Die kleuren zijn niet te missen. Deze moeten we bewaren."},{"author":"jaxx","created_at":"2003-02-22T15:21:00+01:00","body":"Volgend jaar weer zo’n club bij elkaar? Ik zeg doen!"},{"author":"markieke","created_at":"2003-02-22T16:03:00+01:00","body":"Ik wil de originele foto ook wel hebben."}]},{"id":"demo-lllb-2003","slug":"carnaval","title":"LLLB: plannen voor carnaval","author":"nappie","created_at":"2003-01-18T18:02:00+01:00","posts":[{"author":"bazz","created_at":"2003-01-18T18:02:00+01:00","body":"Gaan we dit jaar met LLLB nog iets doen met carnaval? We moeten niet op het laatste moment beginnen."},{"author":"tristov","created_at":"2003-01-18T18:20:00+01:00","body":"Ik ben ervoor. Even met z’n vieren bij elkaar zitten en iets bedenken."},{"author":"bart","created_at":"2003-01-18T18:41:00+01:00","body":"Prima, maar dan wel iets waar we niet drie weken aan hoeven te knutselen."},{"author":"bas","created_at":"2003-01-18T19:05:00+01:00","body":"Ik doe mee. Ik kijk wel even wanneer we kunnen repeteren."},{"author":"bazz","created_at":"2003-01-18T19:24:00+01:00","body":"Mooi. LLLB is dus weer compleet: tristov, bazz, bart en bas."}]},{"id":"demo-lllb-2004","slug":"carnaval","title":"Wie heeft nog een LLLB-idee?","author":"jaxx","created_at":"2004-02-07T11:14:00+01:00","posts":[{"author":"bart","created_at":"2004-02-07T11:14:00+01:00","body":"We moeten voor carnaval nog iets leuks verzinnen. Iemand een idee voor LLLB?"},{"author":"bas","created_at":"2004-02-07T11:29:00+01:00","body":"Ik heb wel wat, maar dat klinkt beter met een biertje erbij dan hier op het forum."},{"author":"bazz","created_at":"2004-02-07T11:47:00+01:00","body":"Dat klinkt verdacht. Is het weer zo’n plan waar we zelf de spullen voor moeten bouwen?"},{"author":"tristov","created_at":"2004-02-07T12:03:00+01:00","body":"Zolang we het met z’n vieren kunnen doen, komt het goed."},{"author":"bart","created_at":"2004-02-07T12:28:00+01:00","body":"Afgesproken. Repetitie prikken en dan zien we wel hoe gek het wordt."}]},{"id":"demo-lllb-2005","slug":"carnaval","title":"LLLB: wie doet er mee?","author":"bazz","created_at":"2005-01-29T13:09:00+01:00","posts":[{"author":"bas","created_at":"2005-01-29T13:09:00+01:00","body":"Even inventariseren: we doen dit jaar toch weer iets met LLLB?"},{"author":"bazz","created_at":"2005-01-29T13:21:00+01:00","body":"Uiteraard. Ik ben erbij."},{"author":"tristov","created_at":"2005-01-29T13:40:00+01:00","body":"Ik ook. Zeg maar wanneer we gaan oefenen."},{"author":"bart","created_at":"2005-01-29T14:02:00+01:00","body":"Zet mij er ook maar bij. Maar niet weer tot midden in de nacht doorgaan."},{"author":"bas","created_at":"2005-01-29T14:19:00+01:00","body":"Mooi, dan zijn we met z’n vieren compleet."}]},{"id":"demo-lllb-2006","slug":"carnaval","title":"Carnaval komt eraan!","author":"crool","created_at":"2006-02-11T12:42:00+01:00","posts":[{"author":"crool","created_at":"2006-02-11T12:42:00+01:00","body":"Is iedereen klaar voor carnaval? Ik heb er zin in. Hopelijk ben ik dit weekend niet weer aan het werk."},{"author":"jaxx","created_at":"2006-02-11T12:55:00+01:00","body":"Bijna. Ik moet alleen nog iets regelen. We komen natuurlijk ook even kijken bij LLLB."},{"author":"femke","created_at":"2006-02-11T13:08:00+01:00","body":"Bij de Tip? Eerst verzamelen en dan zien we wel waar we eindigen."},{"author":"jaap","created_at":"2006-02-11T13:19:00+01:00","body":"Ik ben erbij. Eerst even kijken wat de heren van LLLB ervan gemaakt hebben."},{"author":"bazz","created_at":"2006-02-11T13:36:00+01:00","body":"Wij zijn bezig. De rest mag komen kijken en commentaar leveren, dat kunnen jullie toch goed."}]},{"id":"demo-onzin-2002","slug":"onzin","title":"Het grote onzin-topic","author":"crool","created_at":"2002-12-09T22:03:00+01:00","posts":[{"author":"crool","created_at":"2002-12-09T22:03:00+01:00","body":"Omdat er altijd wel iets is waar geen apart topic voor nodig is. Gooi het hier maar neer."},{"author":"jaxx","created_at":"2002-12-09T22:18:00+01:00","body":"Eerste onzin: wie heeft mijn oplader gezien?"},{"author":"nappie","created_at":"2002-12-09T22:29:00+01:00","body":"Ligt waarschijnlijk op de plek waar je hem gisteren hebt laten liggen."},{"author":"rr","created_at":"2002-12-09T22:44:00+01:00","body":"Sterke bijdrage dit."}]},{"id":"demo-onzin-2004","slug":"onzin","title":"De slechtste mop wint","author":"jonno","created_at":"2004-06-02T20:01:00+02:00","posts":[{"author":"jonno","created_at":"2004-06-02T20:01:00+02:00","body":"Wie weet er nog een mop die zo slecht is dat hij weer goed wordt?"},{"author":"bazz","created_at":"2004-06-02T20:13:00+02:00","body":"Ik ken er eentje, maar dan wordt dit topic direct gesloten."},{"author":"wiske","created_at":"2004-06-02T20:28:00+02:00","body":"Nu moet je hem ook vertellen."},{"author":"markieke","created_at":"2004-06-02T20:46:00+02:00","body":"Ik neem de juryrol wel op me."}]},{"id":"demo-onzin-2006","slug":"onzin","title":"Wat een weer…","author":"lieke","created_at":"2006-11-12T10:12:00+01:00","posts":[{"author":"lieke","created_at":"2006-11-12T10:12:00+01:00","body":"Het regent alweer. Perfect weer om de hele dag binnen te blijven."},{"author":"tristov","created_at":"2006-11-12T10:30:00+01:00","body":"Of om alvast plannen voor vanavond te maken."},{"author":"femke","created_at":"2006-11-12T10:44:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-11-12T10:57:00+01:00","body":"013, ik blijf het zeggen."}]},{"id":"demo-fotos-2003","slug":"fotos","title":"Foto’s van afgelopen weekend","author":"markieke","created_at":"2003-06-02T18:34:00+02:00","posts":[{"author":"markieke","created_at":"2003-06-02T18:34:00+02:00","body":"Heeft iemand de foto’s van afgelopen weekend al ontwikkeld? Ik wil ze graag zien."},{"author":"wiske","created_at":"2003-06-02T18:52:00+02:00","body":"Ik heb ze gisteren weggebracht. Zodra ze klaar zijn laat ik het weten."},{"author":"crool","created_at":"2003-06-02T19:08:00+02:00","body":"Niet vergeten de mislukte foto’s ook mee te nemen."},{"author":"nappie","created_at":"2003-06-02T19:22:00+02:00","body":"Juist die zijn meestal het leukst."}]},{"id":"demo-fotos-2005","slug":"fotos","title":"Wie heeft de digitale foto’s?","author":"rr","created_at":"2005-07-03T17:19:00+02:00","posts":[{"author":"rr","created_at":"2005-07-03T17:19:00+02:00","body":"Wie heeft de digitale foto’s van gisteren? Kunnen we ze ergens verzamelen?"},{"author":"jonno","created_at":"2005-07-03T17:31:00+02:00","body":"Ik heb er een stuk of twintig. Zal ze op cd zetten."},{"author":"lieke","created_at":"2005-07-03T17:43:00+02:00","body":"Stuur ze ook even naar mij."},{"author":"bazz","created_at":"2005-07-03T18:04:00+02:00","body":"Ik maak wel een mapje voor iedereen."}]},{"id":"demo-algemeen-bijpraten-2004","slug":"algemeen","title":"Wanneer spreken we weer eens af?","author":"wiske","created_at":"2004-08-19T19:12:00+02:00","posts":[{"author":"wiske","created_at":"2004-08-19T19:12:00+02:00","body":"Het is alweer even geleden dat we met z’n allen bij elkaar waren. Wanneer spreken we weer eens af?"},{"author":"markieke","created_at":"2004-08-19T19:28:00+02:00","body":"Binnenkort lijkt me leuk. Misschien gewoon bij iemand thuis beginnen."},{"author":"bazz","created_at":"2004-08-19T19:45:00+02:00","body":"Als het maar niet weer een datumprikker van drie weken wordt."},{"author":"jaxx","created_at":"2004-08-19T20:03:00+02:00","body":"Zet maar een datum neer, dan zien we wel wie kan."}]},{"id":"demo-algemeen-examen-2006","slug":"algemeen","title":"Nog even doorbijten","author":"lieke","created_at":"2006-05-25T18:16:00+02:00","posts":[{"author":"lieke","created_at":"2006-05-25T18:16:00+02:00","body":"Nog een paar dingen afronden en dan is het eindelijk tijd voor vakantie."},{"author":"crool","created_at":"2006-05-25T18:30:00+02:00","body":"Succes! Daarna moeten we weer eens met z’n allen afspreken."},{"author":"tristov","created_at":"2006-05-25T18:46:00+02:00","body":"En stappen natuurlijk."},{"author":"femke","created_at":"2006-05-25T18:57:00+02:00","body":"Bij de Tip?"}]},{"id":"demo-stap-2003-jun","slug":"uitgaan","title":"Wie gaat er mee naar Tilburg?","author":"rr","created_at":"2003-06-14T16:05:00+02:00","posts":[{"author":"rr","created_at":"2003-06-14T16:05:00+02:00","body":"Waar gaan we vanavond stappen? Tilburg lijkt me wel gezellig."},{"author":"femke","created_at":"2003-06-14T16:16:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2003-06-14T16:29:00+02:00","body":"013 dan?"},{"author":"bazz","created_at":"2003-06-14T16:42:00+02:00","body":"Ik zou liever naar Eindhoven gaan."},{"author":"tristov","created_at":"2003-06-14T16:50:00+02:00","body":"Eens. Eindhoven!"}]},{"id":"demo-stap-2004-dec","slug":"uitgaan","title":"Nog één keer stappen voor kerst","author":"nappie","created_at":"2004-12-18T15:18:00+01:00","posts":[{"author":"nappie","created_at":"2004-12-18T15:18:00+01:00","body":"Gaan we voor kerst nog een avondje stappen?"},{"author":"femke","created_at":"2004-12-18T15:30:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-12-18T15:43:00+01:00","body":"Speeltuin is mijn voorstel."},{"author":"wiske","created_at":"2004-12-18T15:59:00+01:00","body":"Ik zou ook wel naar Nijmegen willen."},{"author":"bazzin","created_at":"2004-12-18T16:07:00+01:00","body":"Nijmegen klinkt goed!"}]},{"id":"demo-stap-2006-oct","slug":"uitgaan","title":"Zin om vanavond weg te gaan?","author":"lieke","created_at":"2006-10-28T15:14:00+02:00","posts":[{"author":"lieke","created_at":"2006-10-28T15:14:00+02:00","body":"Zin om vanavond weg te gaan. Waar spreken we af?"},{"author":"femke","created_at":"2006-10-28T15:26:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-10-28T15:39:00+02:00","body":"013!"},{"author":"tristov","created_at":"2006-10-28T15:52:00+02:00","body":"Eindhoven blijft het beste plan."},{"author":"bazz","created_at":"2006-10-28T16:01:00+02:00","body":"Ik ga met Tristan mee."},{"author":"crool","created_at":"2006-10-28T16:19:00+02:00","body":"Ik kijk even hoe laat ik klaar ben."},{"author":"crool","created_at":"2006-10-28T17:11:00+02:00","body":"Ik heb late dienst bij Amarant, dus ik sluit niet aan. Volgende keer beter."}]},{"id":"demo-srl","slug":"algemeen","title":"SRL","author":"","created_at":"2006-09-16T18:00:00+02:00","locked":true,"posts":[]},{"id":"demo-optreden-terugblik-2000","slug":"muziek","title":"Weet iemand die optredens uit 2000 nog?","author":"bazz","created_at":"2002-10-05T16:18:00+02:00","posts":[{"author":"bazz","created_at":"2002-10-05T16:18:00+02:00","body":"Ik zat oude lijstjes door te kijken. In 2000 stonden Schakelkelder in Gilze, RSW in Alphen en de Culturele Dag in Gilze erop. Wie weet nog welke optredens dat precies waren?"},{"author":"rr","created_at":"2002-10-05T16:42:00+02:00","body":"Schakelkelder weet ik nog. Dat was nog uit de tijd dat ik de zang deed. De microfoon is later naar tristov gegaan."},{"author":"tristov","created_at":"2002-10-05T17:03:00+02:00","body":"Klopt, ik heb de zang daarna overgenomen. We stonden toen met bazz, bart, bas en jaxx op het podium. Mooi om die oude optredens weer eens terug te halen."},{"author":"bart","created_at":"2002-10-05T17:26:00+02:00","body":"Die Schakelkelder weet ik ook nog. Volgens mij was het geluid daar harder dan de ruimte aankon."},{"author":"bas","created_at":"2002-10-05T18:01:00+02:00","body":"En toch stonden we er gewoon weer. Heeft iemand nog een flyer of foto van die avond?"},{"author":"jaxx","created_at":"2002-10-05T18:19:00+02:00","body":"Ik heb misschien nog wat liggen. Ik ga thuis eens zoeken, maar beloof niks. Mijn oude schoenendoos is een ramp."}]},{"id":"demo-optreden-2004-rijens-vat","slug":"muziek","title":"Rijens Vat – Rijen (2004)","author":"tristov","created_at":"2004-10-09T14:12:00+02:00","posts":[{"author":"tristov","created_at":"2004-10-09T14:12:00+02:00","body":"Er staat een optreden van WMT in het Rijens Vat in Rijen op de lijst voor dit jaar. Ik doe inmiddels de zang. Wie komt er kijken?"},{"author":"bazz","created_at":"2004-10-09T14:29:00+02:00","body":"Ik ben erbij. Bart en Bas zijn er ook, dus de basis staat. Rijen is tenminste dichtbij."},{"author":"bart","created_at":"2004-10-09T14:44:00+02:00","body":"Ja, ik ben er. Setlist nog even doornemen of doen we alsof we alles uit ons hoofd kennen?"},{"author":"bas","created_at":"2004-10-09T15:02:00+02:00","body":"Ik kom ook. Als iemand de kabels meeneemt, zorg ik dat de rest mee is."},{"author":"jaxx","created_at":"2004-10-09T15:18:00+02:00","body":"Zet mij er ook bij. WMT compleet dus. Wie regelt het vervoer?"},{"author":"nappie","created_at":"2004-10-09T15:36:00+02:00","body":"Ik kom kijken. En ik wil achteraf geen smoes horen over de geluidsinstallatie hè."},{"author":"crool","created_at":"2004-10-09T15:49:00+02:00","body":"Ik red het niet, ik moet die avond werken bij Amarant. Volgende keer ben ik er weer bij."}]},{"id":"demo-optreden-2005-nieuwjaarsrock","slug":"muziek","title":"Nieuwjaarsrock – Gilze (2005)","author":"jonno","created_at":"2005-01-08T12:06:00+01:00","posts":[{"author":"jonno","created_at":"2005-01-08T12:06:00+01:00","body":"Nieuwjaarsrock in Gilze staat op de planning. Wie komt er kijken?"},{"author":"jaxx","created_at":"2005-01-08T12:21:00+01:00","body":"Ja, gezellig. Na alle feestdagen kan er nog wel een avondje muziek bij."},{"author":"wiske","created_at":"2005-01-08T12:39:00+01:00","body":"Ik wil wel mee. Hoe laat spreken we af?"},{"author":"crool","created_at":"2005-01-08T13:04:00+01:00","body":"Als er een groepje gaat, sluit ik aan."},{"author":"bazz","created_at":"2005-01-08T13:26:00+01:00","body":"Ik ben erbij. Ik zie jullie daar."}]},{"id":"demo-optreden-2005-huisfeest","slug":"muziek","title":"Huisfeest – D’Bosch (2005)","author":"markieke","created_at":"2005-03-19T15:17:00+01:00","posts":[{"author":"markieke","created_at":"2005-03-19T15:17:00+01:00","body":"Wie gaat er mee naar het huisfeest in D’Bosch? Lijkt me leuk om er met een club naartoe te gaan."},{"author":"nappie","created_at":"2005-03-19T15:34:00+01:00","body":"Ik heb wel zin. Is er al iets bekend over hoe laat we vertrekken?"},{"author":"rr","created_at":"2005-03-19T15:51:00+01:00","body":"Ik kijk even of ik kan. Laat de tijden hier maar weten."},{"author":"bazzin","created_at":"2005-03-19T16:12:00+01:00","body":"Nijmegen is dichterbij voor mij 😉 Maar D’Bosch kan ook."},{"author":"lieke","created_at":"2005-03-19T16:35:00+01:00","body":"Ik ga mee als er nog plek is!"}]},{"id":"demo-optreden-2005-ovum-novum","slug":"muziek","title":"Ovum-Novum – Nijmegen (2005)","author":"wiske","created_at":"2005-04-23T13:10:00+02:00","posts":[{"author":"wiske","created_at":"2005-04-23T13:10:00+02:00","body":"Ovum-Novum in Nijmegen staat ook op de optredenslijst. Wie heeft zin om mee te gaan?"},{"author":"bazzin","created_at":"2005-04-23T13:25:00+02:00","body":"Nijmegen! Daar ben ik wel voor te porren."},{"author":"bazz","created_at":"2005-04-23T13:44:00+02:00","body":"Ik ga mee. Kunnen we misschien met een paar auto’s?"},{"author":"femke","created_at":"2005-04-23T14:02:00+02:00","body":"Bij de Tip? Eerst verzamelen en dan door?"},{"author":"crool","created_at":"2005-04-23T14:21:00+02:00","body":"Goed plan, ik hoor wel waar en hoe laat."}]},{"id":"demo-optreden-2005-gilzer-gebeuren","slug":"muziek","title":"Gilzer Gebeuren – Gilze (2005)","author":"bazz","created_at":"2005-06-11T11:24:00+02:00","posts":[{"author":"bazz","created_at":"2005-06-11T11:24:00+02:00","body":"Wie komt er kijken bij het Gilzer Gebeuren in Gilze? Lekker dichtbij, dus geen excuus."},{"author":"jaap","created_at":"2005-06-11T11:42:00+02:00","body":"Ik ben erbij. Daarna kunnen we nog wel ergens heen."},{"author":"markieke","created_at":"2005-06-11T12:03:00+02:00","body":"Ik kom ook even kijken."},{"author":"jonno","created_at":"2005-06-11T12:20:00+02:00","body":"Zal ik mijn camera meenemen?"},{"author":"nappie","created_at":"2005-06-11T12:38:00+02:00","body":"Ja, graag. Er moeten weer foto’s op de site!"}]},{"id":"demo-optreden-2005-scout-in","slug":"muziek","title":"Scout-In – Liempde (2005)","author":"crool","created_at":"2005-09-17T10:52:00+02:00","posts":[{"author":"crool","created_at":"2005-09-17T10:52:00+02:00","body":"Scout-In in Liempde staat op het lijstje. Wie gaat er mee?"},{"author":"tristov","created_at":"2005-09-17T11:09:00+02:00","body":"Ik wil wel. Is er al bekend hoe laat we daar moeten zijn?"},{"author":"wiske","created_at":"2005-09-17T11:25:00+02:00","body":"Lijkt me gezellig. Ik moet alleen even kijken hoe ik er kom."},{"author":"rr","created_at":"2005-09-17T11:41:00+02:00","body":"Misschien kunnen we met z’n allen rijden."},{"author":"femke","created_at":"2005-09-17T12:00:00+02:00","body":"Laat maar weten waar we verzamelen."},{"author":"marc","created_at":"2005-09-17T12:14:00+02:00","body":"Ik ga ook mee. Dan zie ik jullie daar weer!"}]},{"id":"demo-optreden-2006-veldslag","slug":"muziek","title":"Veldslag – HW-Dinther (2006)","author":"nappie","created_at":"2006-03-18T13:15:00+01:00","posts":[{"author":"nappie","created_at":"2006-03-18T13:15:00+01:00","body":"Wie gaat er mee naar Veldslag in HW-Dinther? Dat is weer eens een andere plek."},{"author":"bazz","created_at":"2006-03-18T13:32:00+01:00","body":"Ik ben wel benieuwd. Wie kan rijden?"},{"author":"jaxx","created_at":"2006-03-18T13:51:00+01:00","body":"Als we op tijd vertrekken, ben ik erbij."},{"author":"lieke","created_at":"2006-03-18T14:08:00+01:00","body":"Ik ga mee!"},{"author":"jonno","created_at":"2006-03-18T14:26:00+01:00","body":"Zal ik even rondvragen wie nog meer meegaat?"}]},{"id":"demo-optreden-2006-bakkerstraat","slug":"muziek","title":"Bakkerstraat – Eindhoven (2006)","author":"tristov","created_at":"2006-05-20T14:06:00+02:00","posts":[{"author":"tristov","created_at":"2006-05-20T14:06:00+02:00","body":"Bakkerstraat in Eindhoven staat op de lijst voor 2006. Wie gaat er mee?"},{"author":"bazz","created_at":"2006-05-20T14:22:00+02:00","body":"Eindhoven? Daar ben ik natuurlijk bij."},{"author":"marie","created_at":"2006-05-20T14:40:00+02:00","body":"Ik weet de weg inmiddels aardig. Laat maar weten hoe laat jullie komen."},{"author":"femke","created_at":"2006-05-20T14:56:00+02:00","body":"Bij de Tip? Dan kunnen we samen vertrekken."},{"author":"rr","created_at":"2006-05-20T15:15:00+02:00","body":"Ik sluit aan als er nog een plekje in de auto is."}]},{"id":"demo-optreden-2006-de-kronen","slug":"muziek","title":"De Kronen – Gilze (2006)","author":"markieke","created_at":"2006-09-30T12:18:00+02:00","posts":[{"author":"markieke","created_at":"2006-09-30T12:18:00+02:00","body":"Wie komt er mee naar De Kronen in Gilze? We moeten er met een flinke groep naartoe."},{"author":"nappie","created_at":"2006-09-30T12:34:00+02:00","body":"Ik ben erbij. Is het weer gewoon verzamelen in het dorp?"},{"author":"bazz","created_at":"2006-09-30T12:51:00+02:00","body":"Gilze is makkelijk. Ik neem nog iemand mee."},{"author":"crool","created_at":"2006-09-30T13:07:00+02:00","body":"Ik kom ook. Wordt vast gezellig."},{"author":"wiske","created_at":"2006-09-30T13:29:00+02:00","body":"Zet mij er maar bij!"},{"author":"marc","created_at":"2006-09-30T13:44:00+02:00","body":"Ik kom ook even kijken. Hoe laat spreken jullie af?"},{"author":"markieke","created_at":"2006-09-30T14:02:00+02:00","body":"Ik had graag meegegaan, maar ik moet werken bij Amarant. Maak er iets gezelligs van!"}]},{"id":"traditie-kerstpakket-2004","slug":"algemeen","title":"Kerstpakketavond op De Spie","author":"nappie","created_at":"2004-12-24T17:42:00+01:00","posts":[{"author":"nappie","created_at":"2004-12-24T17:42:00+01:00","body":"Wie komt er vanavond naar De Spie? We kunnen mooi de kerstpakketten van het werk openmaken en kijken wie wat heeft gekregen."},{"author":"jaxx","created_at":"2004-12-24T17:55:00+01:00","body":"Ik kom straks wel even langs. Ben benieuwd wat iedereen dit jaar heeft gekregen."},{"author":"markieke","created_at":"2004-12-24T18:07:00+01:00","body":"Ik neem mijn pakket mee. Er zit vooral veel lekkers in, dus dat komt wel op."},{"author":"bazz","created_at":"2004-12-24T18:19:00+01:00","body":"Bij ons zat er een enorme doos met glazen en hapjes in. Neem ik mee naar De Spie."},{"author":"wiske","created_at":"2004-12-24T18:34:00+01:00","body":"Gezellig! Ik ben er na het eten. Bewaar wel wat lekkers voor mij 😉"},{"author":"crool","created_at":"2004-12-24T19:02:00+01:00","body":"Ik kom ook. Volgens mij gaat iedereen met meer spullen naar huis dan waarmee-ie kwam."}]},{"id":"traditie-kerstpakket-2005","slug":"algemeen","title":"Kerstpakketavond op De Spie","author":"hein","created_at":"2005-12-24T16:58:00+01:00","posts":[{"author":"hein","created_at":"2005-12-24T16:58:00+01:00","body":"Vanavond weer kerstpakketavond op De Spie. Ik regel dit jaar een biertap, dus neem je pakket mee en kom gezellig langs!"},{"author":"nappie","created_at":"2005-12-24T17:12:00+01:00","body":"Een biertap? Dat klinkt alsof we vorig jaar een vervolg gaan geven. Ik ben erbij."},{"author":"bazz","created_at":"2005-12-24T17:26:00+01:00","body":"Hein, jij snapt het. Ik neem mijn kerstpakket mee. Eens kijken of er dit jaar iets bruikbaars in zit."},{"author":"femke","created_at":"2005-12-24T17:41:00+01:00","body":"Ik kom na het eten. Moet ik nog glazen of iets meenemen?"},{"author":"jaap","created_at":"2005-12-24T17:55:00+01:00","body":"Ik zorg wel dat er genoeg mensen zijn om die tap leeg te krijgen 😉"},{"author":"lieke","created_at":"2005-12-24T18:13:00+01:00","body":"Ik ben er ook bij. Ben vooral benieuwd naar de verhalen over de kerstpakketten."},{"author":"hein","created_at":"2005-12-24T18:27:00+01:00","body":"Tap staat klaar. Tot zo op De Spie!"}]},{"id":"traditie-gg-2002","slug":"algemeen","title":"Gilzer Gebeuren 2002 – wie helpt mee bij Scouting?","author":"bazz","created_at":"2002-05-18T10:14:00+02:00","posts":[{"author":"bazz","created_at":"2002-05-18T10:14:00+02:00","body":"Wie helpt er mee bij het GG bij Scouting? We moeten binnenkort weer aan de slag. Wie kan er zaterdag helpen opbouwen?"},{"author":"jaxx","created_at":"2002-05-18T11:25:00+02:00","body":"Ik kan wel helpen met opbouwen. Hoe laat beginnen we?"},{"author":"nappie","created_at":"2002-05-18T12:36:00+02:00","body":"Ik ben er ook. Zeg maar waar ik nodig ben."},{"author":"markieke","created_at":"2002-05-18T13:47:00+02:00","body":"Ik kan helpen bij de voorbereidingen en later misschien achter de bar."},{"author":"crool","created_at":"2002-05-18T13:58:00+02:00","body":"Als er nog sjouwers nodig zijn, roep maar. Ik ben erbij."}]},{"id":"traditie-gg-2003","slug":"algemeen","title":"Gilzer Gebeuren 2003 – wie helpt mee bij Scouting?","author":"jonno","created_at":"2003-05-10T09:48:00+02:00","posts":[{"author":"jonno","created_at":"2003-05-10T09:48:00+02:00","body":"Het Gilzer Gebeuren komt eraan! Wie helpt dit jaar mee bij Scouting?"},{"author":"wiske","created_at":"2003-05-10T10:59:00+02:00","body":"Ik wil wel helpen. Is het weer de hele dag?"},{"author":"bert","created_at":"2003-05-10T12:10:00+02:00","body":"Ik kan ’s ochtends helpen met opbouwen. Daarna zie ik wel."},{"author":"femke","created_at":"2003-05-10T13:21:00+02:00","body":"Ik kan bij de ontvangst of achter de bar staan."},{"author":"rr","created_at":"2003-05-10T13:32:00+02:00","body":"Ik ben er ook. Laat even weten hoe laat we verzamelen."}]},{"id":"traditie-gg-2004","slug":"algemeen","title":"Gilzer Gebeuren 2004 – wie helpt mee bij Scouting?","author":"tristov","created_at":"2004-05-15T11:03:00+02:00","posts":[{"author":"tristov","created_at":"2004-05-15T11:03:00+02:00","body":"Wie doet er mee met het GG bij Scouting? We moeten de boel weer klaarzetten."},{"author":"bazz","created_at":"2004-05-15T12:14:00+02:00","body":"Ik help met opbouwen. Als het klaar is, blijf ik ook wel even hangen."},{"author":"lieke","created_at":"2004-05-15T13:25:00+02:00","body":"Ik kan helpen met de ingang en kaartjes."},{"author":"jaap","created_at":"2004-05-15T13:36:00+02:00","body":"Ik pak wel wat sjouwwerk mee. Waar spreken we af?"},{"author":"nappie","created_at":"2004-05-15T13:47:00+02:00","body":"Ik kom na het middaguur helpen en kan ook opruimen."}]},{"id":"traditie-gg-2005","slug":"algemeen","title":"Gilzer Gebeuren 2005 – wie helpt mee bij Scouting?","author":"markieke","created_at":"2005-05-21T10:26:00+02:00","posts":[{"author":"markieke","created_at":"2005-05-21T10:26:00+02:00","body":"Ik moet die dag werken bij Amarant, dus ik kan niet de hele dag helpen. Misschien kom ik na mijn dienst nog even langs."},{"author":"bazzin","created_at":"2005-05-21T11:37:00+02:00","body":"Ik ben erbij. Kan wel helpen met klaarzetten."},{"author":"marc","created_at":"2005-05-21T12:48:00+02:00","body":"Ik ben sinds kort ook bij Gilze aangesloten. Ik help zaterdag graag mee. Waar kan ik beginnen?"},{"author":"femke","created_at":"2005-05-21T13:10:00+02:00","body":"Ik kan een paar uurtjes achter de bar staan."},{"author":"jonno","created_at":"2005-05-21T13:21:00+02:00","body":"Ik zorg dat ik op tijd ben. Moeten er nog tafels en banken naar buiten?"},{"author":"crool","created_at":"2005-05-21T13:59:00+02:00","body":"Ik kom helpen en neem eventueel nog iemand mee."}]},{"id":"traditie-gg-2006","slug":"algemeen","title":"Gilzer Gebeuren 2006 – wie helpt mee bij Scouting?","author":"nappie","created_at":"2006-05-13T09:57:00+02:00","posts":[{"author":"nappie","created_at":"2006-05-13T09:57:00+02:00","body":"GG bij Scouting komt er weer aan. Wie heeft er tijd om mee te helpen?"},{"author":"jaxx","created_at":"2006-05-13T11:08:00+02:00","body":"Ik kan zaterdag met opbouwen helpen."},{"author":"marc","created_at":"2006-05-13T12:19:00+02:00","body":"Ik ben er dit jaar ook weer bij. Zet maar door wat er nog moet gebeuren."},{"author":"bazz","created_at":"2006-05-13T13:03:00+02:00","body":"Mooi, dan zijn we alweer met een groep. Tot bij Scouting!"},{"author":"wiske","created_at":"2006-05-13T13:30:00+02:00","body":"Ik help wel met de aankleding en daarna bij de bar."},{"author":"bert","created_at":"2006-05-13T13:41:00+02:00","body":"Ik ben er. Geef maar door wat er nog moet gebeuren."},{"author":"rr","created_at":"2006-05-13T13:52:00+02:00","body":"Ik kan helpen met opruimen aan het einde."}]},{"id":"demo-kinky-hair-party-2002","slug":"algemeen","title":"Kinky Hair Party","author":"rianne","created_at":"2002-10-19T13:15:00+02:00","posts":[{"author":"rianne","created_at":"2002-10-19T13:15:00+02:00","body":"Vanavond is het zover: de Kinky Hair Party in De Bungalow! Thema is natuurlijk: doe eens raar met je haar. Wie heeft er nog gekke plannen?"},{"author":"bert","created_at":"2002-10-19T13:27:00+02:00","body":"Ik heb al iets bedacht, maar ik weet nog niet of ik dat ook echt op mijn hoofd durf te zetten. Jullie zien het vanavond wel."},{"author":"femke","created_at":"2002-10-19T13:41:00+02:00","body":"Wij hebben dit niet voor niets georganiseerd, dus geen gewone kapsels vanavond hè!"},{"author":"wiske","created_at":"2002-10-19T14:02:00+02:00","body":"Ik ben nog aan het twijfelen tussen twee dingen. Volgens mij wordt het bij de deur al lachen."},{"author":"kim","created_at":"2002-10-19T14:18:00+02:00","body":"De Bungalow is klaar. Neem vooral je gekste haarspullen mee, voor het geval iemand nog inspiratie tekortkomt."},{"author":"jaxx","created_at":"2002-10-19T15:06:00+02:00","body":"Is een pet ook goed? Dan hoef ik in ieder geval niets aan mijn haar te doen."},{"author":"rianne","created_at":"2002-10-19T15:19:00+02:00","body":"Nee jaxx, dat telt niet. Tot vanavond allemaal!"}]},{"id":"demo-vakantie-tsjechie-2002","slug":"algemeen","title":"Tsjechië deze zomer","author":"bazz","created_at":"2002-06-08T11:04:00+02:00","posts":[{"author":"bazz","created_at":"2002-06-08T11:04:00+02:00","body":"Even kijken of we de plannen voor Tsjechië rond krijgen. Wie gaat er nu allemaal mee? Het lijkt me wel wat om deze zomer met een groep die kant op te gaan."},{"author":"tristov","created_at":"2002-06-08T11:22:00+02:00","body":"Ik ben erbij. Als we nu eens een datum prikken, kunnen we daarna de rest regelen."},{"author":"wiske","created_at":"2002-06-08T11:39:00+02:00","body":"Ik wil ook mee! We moeten alleen even kijken hoe lang we gaan."},{"author":"hein","created_at":"2002-06-08T12:06:00+02:00","body":"Lijkt me gezellig. Ik kan in de zomer wel vrij regelen, maar laat het op tijd weten."},{"author":"jaxx","created_at":"2002-06-08T12:33:00+02:00","body":"Ik ga ook mee. Wie houdt de lijst bij? Anders zijn we straks de helft vergeten."},{"author":"rianne","created_at":"2002-06-08T13:01:00+02:00","body":"Zet mij er maar bij. Tsjechië klinkt goed!"},{"author":"bazz","created_at":"2002-06-09T10:14:00+02:00","body":"Voorlopig hebben we dus tristov, wiske, hein, jaxx, rianne en mij. Mooi clubje. Nog even verder kijken naar vervoer en waar we precies heen gaan."},{"author":"tristov","created_at":"2002-06-09T10:42:00+02:00","body":"Ik heb er zin in. Dit wordt vast een mooie zomer."}]},{"id":"demo-vakantie-polen-2003","slug":"algemeen","title":"Polen 2003 – wie gaat er mee?","author":"tristov","created_at":"2003-05-24T12:16:00+02:00","posts":[{"author":"tristov","created_at":"2003-05-24T12:16:00+02:00","body":"Zullen we deze zomer weer met een groep weg? Polen is nu als idee gevallen. Wie heeft er zin om mee te gaan?"},{"author":"bazz","created_at":"2003-05-24T12:31:00+02:00","body":"Ik ben weer van de partij. Na Tsjechië vorig jaar moet dit ook wel lukken."},{"author":"wiske","created_at":"2003-05-24T12:48:00+02:00","body":"Ik wil mee, maar we moeten wel op tijd de data weten."},{"author":"hein","created_at":"2003-05-24T13:05:00+02:00","body":"Voor mij klinkt Polen prima. Ik ga even kijken hoe het met mijn vakantie zit."},{"author":"jaxx","created_at":"2003-05-24T13:24:00+02:00","body":"Ik ga ook mee. Dit keer moeten we wel meer foto's maken."},{"author":"rianne","created_at":"2003-05-24T13:46:00+02:00","body":"Zet mij er maar bij. Wordt weer gezellig met z'n allen."},{"author":"bazzin","created_at":"2003-05-24T14:03:00+02:00","body":"Ik heb ook wel zin om mee te gaan. Is er nog plek voor een extra persoon?"},{"author":"eelco","created_at":"2003-05-24T14:17:00+02:00","body":"Als bazzin meegaat, sluit ik ook aan. Polen it is!"},{"author":"bazz","created_at":"2003-05-25T10:22:00+02:00","body":"Dan zijn we met een mooie groep. Ik zal eens kijken naar de reis en wat we daar kunnen doen."},{"author":"tristov","created_at":"2003-05-25T11:01:00+02:00","body":"Mooi, dan gaan we met ongeveer dezelfde club als vorig jaar en bazzin en eelco erbij."}]},{"id":"demo-rr-afstudeerfeest-2002","slug":"algemeen","title":"RR is afgestudeerd! Feestje in de Nieuwstraat","author":"rr","created_at":"2002-07-06T15:18:00+02:00","posts":[{"author":"rr","created_at":"2002-07-06T15:18:00+02:00","body":"Zo, diploma binnen! Dat moet natuurlijk gevierd worden. Ik geef vanavond een feestje in de Nieuwstraat. Wie komt er allemaal?"},{"author":"bazz","created_at":"2002-07-06T15:31:00+02:00","body":"Kijk aan, eindelijk iemand die klaar is met leren. Ik ben erbij. Moeten we zelf iets meenemen?"},{"author":"wiske","created_at":"2002-07-06T15:46:00+02:00","body":"Gefeliciteerd!! Ik kom wel even langs. Hoe laat begint het feestgedruis?"},{"author":"nappie","created_at":"2002-07-06T16:02:00+02:00","body":"Ik kom ook. RR heeft een diploma, dus die mag de eerste ronde betalen. Lijkt me een prima regeling."},{"author":"femke","created_at":"2002-07-06T16:19:00+02:00","body":"Proficiat! Ik zal proberen op tijd te zijn, maar jullie weten hoe dat gaat."},{"author":"jaxx","created_at":"2002-07-06T16:44:00+02:00","body":"Ik ben er. En RR: geen saaie speeches hè, gewoon bier en muziek."}]},{"id":"demo-rr-pixies-2003","slug":"algemeen","title":"RR heeft de Pixies weer opgezet","author":"rr","created_at":"2003-04-11T20:14:00+02:00","posts":[{"author":"rr","created_at":"2003-04-11T20:14:00+02:00","body":"Vanavond hier weer Pixies op. Blijft toch geweldig. Wie heeft er nog meer zin in een avondje goeie muziek?"},{"author":"bazz","created_at":"2003-04-11T20:32:00+02:00","body":"Jij en de Pixies... dat is ook een vaste relatie aan het worden hè."},{"author":"wiske","created_at":"2003-04-11T20:47:00+02:00","body":"Haha, laat RR nou maar. Er zijn slechtere dingen om fan van te zijn."},{"author":"nappie","created_at":"2003-04-11T21:03:00+02:00","body":"Als het volume maar een beetje normaal blijft. De buren hoeven niet meteen mee te genieten."},{"author":"rr","created_at":"2003-04-11T21:26:00+02:00","body":"Geen beloftes. Gouwe plaat, die zet je niet zacht."}]},{"id":"demo-lowlands-2002","slug":"muziek","title":"Lowlands 2002 – wie gaat er mee?","author":"tristov","created_at":"2002-08-03T13:12:00+02:00","posts":[{"author":"tristov","created_at":"2002-08-03T13:12:00+02:00","body":"Lowlands is dit jaar van 23 t/m 25 augustus. Zullen we weer met een groep gaan? Wie heeft er zin?"},{"author":"bazz","created_at":"2002-08-03T13:29:00+02:00","body":"Ja hoor, ik ben voor. Wel op tijd kaartjes regelen deze keer, niet op het laatste moment stressen."},{"author":"wiske","created_at":"2002-08-03T13:46:00+02:00","body":"Ik wil mee! Wie heeft er nog een tent waar niet eerst drie haringen uit missen?"},{"author":"hein","created_at":"2002-08-03T14:04:00+02:00","body":"Ik ga ook. Ik neem wel een hamer mee, dan krijgen we die tent misschien nog de grond in."},{"author":"jaxx","created_at":"2002-08-03T14:21:00+02:00","body":"Zet mij er maar bij. En wie rijdt er? Ik heb geen zin om met alle spullen in de trein te staan."},{"author":"rianne","created_at":"2002-08-03T14:39:00+02:00","body":"Gezellig! Ik ben erbij. We maken wel even een lijstje wie wat meeneemt."},{"author":"nappie","created_at":"2002-08-03T14:57:00+02:00","body":"Een lijstje? Dat gaat dus nooit goed komen. Ik neem gewoon veel te veel spullen mee."}]},{"id":"demo-lowlands-2003","slug":"muziek","title":"Lowlands 2003 – zelfde club, zelfde camping?","author":"bazz","created_at":"2003-07-26T12:06:00+02:00","posts":[{"author":"bazz","created_at":"2003-07-26T12:06:00+02:00","body":"Lowlands is 29, 30 en 31 augustus. Gaan we dit jaar weer? Vorig jaar was goed bevallen, al weet ik niet of de camping daar hetzelfde over denkt."},{"author":"tristov","created_at":"2003-07-26T12:23:00+02:00","body":"Ik ben erbij. Dit jaar proberen we de tent recht te zetten voordat het donker is."},{"author":"wiske","created_at":"2003-07-26T12:41:00+02:00","body":"Dat zei je vorig jaar ook. En toen lag de helft van de tent al plat voordat we gingen slapen."},{"author":"jaxx","created_at":"2003-07-26T12:58:00+02:00","body":"Ik ga mee. Wel even afspreken wie de kaartjes regelt, anders staan we straks voor het hek."},{"author":"hein","created_at":"2003-07-26T13:17:00+02:00","body":"Ik ben ook van de partij. Ik neem weer een zaklamp mee, die van vorig jaar is volgens mij nog ergens in het gras."},{"author":"bazzin","created_at":"2003-07-26T13:35:00+02:00","body":"Ik sluit ook aan. Is er nog plek in de auto of moet ik zelf vervoer regelen?"},{"author":"eelco","created_at":"2003-07-26T13:52:00+02:00","body":"Als bazzin gaat, ga ik ook. Maar ik slaap niet naast die snurkende tent van jullie."}]},{"id":"demo-lowlands-2004","slug":"muziek","title":"Lowlands 2004 – we gaan toch weer?","author":"wiske","created_at":"2004-07-31T14:22:00+02:00","posts":[{"author":"wiske","created_at":"2004-07-31T14:22:00+02:00","body":"Lowlands is dit jaar 20 t/m 22 augustus. Wie is er weer bij? Het zou toch zonde zijn om de traditie na twee jaar al te laten vallen."},{"author":"bazz","created_at":"2004-07-31T14:39:00+02:00","body":"Ik ga. Maar deze keer wil ik wel dat iemand anders de route uitstippelt. Vorig jaar reden we volgens mij drie keer langs dezelfde afslag."},{"author":"tristov","created_at":"2004-07-31T14:56:00+02:00","body":"Ik ben erbij. Ik zal de route wel uitprinten. Ja, op papier. Dat bestaat nog."},{"author":"rr","created_at":"2004-07-31T15:13:00+02:00","body":"Als er maar goede muziek is. En een beetje ruimte bij de tent om te zitten zonder op iemands koelbox te landen."},{"author":"crool","created_at":"2004-07-31T15:31:00+02:00","body":"Ik ga ook mee. Ik neem stoelen mee, voor het geval we dit jaar eens volwassen gaan kamperen."},{"author":"nappie","created_at":"2004-07-31T15:48:00+02:00","body":"Stoelen? Straks neem je ook nog een eettafel mee. Het is Lowlands, geen camping met animatieteam."},{"author":"lieke","created_at":"2004-07-31T16:04:00+02:00","body":"Hahaha, ik ben erbij. Ik neem wel vuilniszakken mee, want vorig jaar was het rond de tent niet bepaald toonbaar."}]},{"id":"demo-onzin-afstandsbediening-2002","slug":"onzin","title":"Wie heeft de afstandsbediening?","author":"jonno","created_at":"2002-09-14T22:17:00+02:00","posts":[{"author":"jonno","created_at":"2002-09-14T22:17:00+02:00","body":"We zitten hier al een kwartier te zoeken en niemand weet waar de afstandsbediening is. Wie heeft dat ding nou weer verstopt?"},{"author":"nappie","created_at":"2002-09-14T22:29:00+02:00","body":"Ligt ie niet gewoon onder iemand z’n kont? Gebeurt hier vaker."},{"author":"bazz","created_at":"2002-09-14T22:41:00+02:00","body":"Ik zit op de bank en ik voel niks. Behalve die zak chips, maar die is van mij."},{"author":"wiske","created_at":"2002-09-14T22:58:00+02:00","body":"Zet de tv gewoon op een andere zender met de knop op het toestel. Opgelost. Volgende probleem."},{"author":"jaxx","created_at":"2002-09-14T23:11:00+02:00","body":"Gevonden. Lag naast de tv. We hebben dus met z’n allen aan de verkeerde kant gezocht. Knap werk."}]},{"id":"demo-onzin-friet-2004","slug":"onzin","title":"Friet of patat? Dit moet nu eens beslist worden","author":"femke","created_at":"2004-04-18T19:11:00+02:00","posts":[{"author":"femke","created_at":"2004-04-18T19:11:00+02:00","body":"Even een belangrijke kwestie: wie zegt hier friet en wie zegt patat? En graag een beetje eerlijk antwoorden."},{"author":"bazz","created_at":"2004-04-18T19:24:00+02:00","body":"Friet natuurlijk. Patat klinkt alsof je een aardappel uit de grond trekt."},{"author":"jaap","created_at":"2004-04-18T19:37:00+02:00","body":"Als het maar met mayo is. Ge kunt er een woordenboek bij pakken, ik eet ondertussen wel."},{"author":"markieke","created_at":"2004-04-18T19:52:00+02:00","body":"Ik stem voor friet. En wie gaat het halen? Dat is uiteindelijk de belangrijkste vraag."},{"author":"nappie","created_at":"2004-04-18T20:08:00+02:00","body":"Ik haal niks zolang jullie nog aan het vergaderen zijn. Tegen de tijd dat jullie eruit zijn, is de snackbar dicht."},{"author":"crool","created_at":"2004-04-18T20:19:00+02:00","body":"Doe maar een grote. Noem het hoe ge wilt."}]},{"id":"demo-onzin-bob-2005","slug":"onzin","title":"Wie is er zaterdag de BOB?","author":"bazzin","created_at":"2005-05-06T21:08:00+02:00","posts":[{"author":"bazzin","created_at":"2005-05-06T21:08:00+02:00","body":"Voordat iedereen weer zegt dat ie wel ziet hoe ie thuiskomt: wie rijdt er zaterdag?"},{"author":"wiske","created_at":"2005-05-06T21:19:00+02:00","body":"Ik kan rijden, maar dan wil ik wel dat iemand anders de muziek regelt."},{"author":"bazz","created_at":"2005-05-06T21:31:00+02:00","body":"Ik regel de muziek wel. Dat wordt dus geen discussie meer."},{"author":"nappie","created_at":"2005-05-06T21:45:00+02:00","body":"Dan zet ik alvast een koptelefoon op. Probleem opgelost."},{"author":"femke","created_at":"2005-05-06T21:58:00+02:00","body":"Bij de Tip? Dan kunnen we daar verzamelen en weet iedereen tenminste waar ie moet zijn."}]}];


  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  // WMTsite draait op een gesimuleerde kalender. Op 24-12-2026 (Amsterdam)
  // begint de site op 24-12-2006; elke volgende Amsterdamse kalenderdag
  // schuift de WMT-kalender precies één dag vooruit.
  const TIME_ZONE = 'Europe/Amsterdam';
  const REAL_START_DAY = Date.UTC(2026, 11, 24);
  const VIRTUAL_START_DAY = Date.UTC(2006, 11, 24);
  const DAY_MS = 24 * 60 * 60 * 1000;

  function zonedParts(value) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: TIME_ZONE, year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
    }).formatToParts(value instanceof Date ? value : new Date(value));
    return Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, Number(p.value)]));
  }

  function virtualDateFor(value) {
    const part = zonedParts(value);
    const actualDay = Date.UTC(part.year, part.month - 1, part.day);
    const dayOffset = Math.floor((actualDay - REAL_START_DAY) / DAY_MS);
    return new Date(VIRTUAL_START_DAY + dayOffset * DAY_MS +
      ((part.hour * 60 + part.minute) * 60 + part.second) * 1000);
  }

  const date = (value) => new Date(value).toLocaleString('nl-NL', {
    timeZone: TIME_ZONE, dateStyle:'short', timeStyle:'short'
  });
  const liveDate = (value) => virtualDateFor(value).toLocaleString('nl-NL', {
    timeZone:'UTC', dateStyle:'short', timeStyle:'short'
  });

  function updateSiteClock() {
    const now = virtualDateFor(new Date());
    const label = new Intl.DateTimeFormat('nl-NL', {
      timeZone:'UTC', weekday:'long', day:'numeric', month:'long', year:'numeric'
    }).format(now);
    const clock = $('siteClock');
    if (clock) clock.textContent = `Vandaag is het ${label}`;
  }
  updateSiteClock();
  setInterval(updateSiteClock, 30_000);
  const show = (id) => $(id).classList.remove('hidden');
  const hide = (id) => $(id).classList.add('hidden');
  const toast = (message) => { $('toast').textContent = message; show('toast'); setTimeout(() => hide('toast'), 4200); };
  const err = (id, message) => { $(id).textContent = message; };
  const networkHelp = 'Kan Supabase niet bereiken. Controleer of de Project URL en publishable key in config.js exact kloppen, en of het Supabase-project actief is. Open zo nodig de browserconsole voor de netwerkfout.';

  function renderDemoCategories() {
    $('categoryRows').innerHTML = demoCategories.map(c => {
      const sample = demoTopics.filter(t => t.slug === c.slug);
      const postCount = sample.reduce((n,t) => n + t.posts.length, 0);
      const latest = sample.sort((a,b) => new Date(b.created_at)-new Date(a.created_at))[0];
      const lastText = latest ? `${esc(latest.title)}<div class="subline">${date(latest.created_at)}</div>` : '<span class="small-note">Nog geen berichten</span>';
      return `<tr><td class="forum-icon">▤</td><td><a class="category-name" href="#category-${c.slug}" data-demo-category="${c.slug}">${esc(c.name)}</a><div class="category-desc">${esc(c.description)}</div></td><td class="count">${sample.length}</td><td class="count">${postCount}</td><td class="last-post">${lastText}</td></tr>`;
    }).join('');
    $('categoryRows').querySelectorAll('[data-demo-category]').forEach(a => a.addEventListener('click', () => openDemoCategory(a.dataset.demoCategory)));
  }
  function showConnectionError(message) {
    show('setupWarning');
    $('setupMessage').textContent = message || networkHelp;
    renderDemoCategories();
  }
  function navigate(view) {
    ['welcome','forumView','topicView','threadView','helpView'].forEach(id => hide(id));
    show(view);
    $('crumb').textContent = view === 'forumView' ? ' » WMTsite-overzicht' : view === 'topicView' ? ' » ' + (currentCategory?.title || 'Onderwerpen') : view === 'threadView' ? ' » ' + (currentTopic?.title || 'Onderwerp') : view === 'helpView' ? ' » Help' : ' » Welkom';
    window.scrollTo({top:0, behavior:'smooth'});
  }
  function updateIdentity() {
    if (currentProfile) {
      $('navUser').innerHTML = `Aangemeld als <strong>${esc(currentProfile.nickname)}</strong> <span class="small-note">(tijdelijk)</span> · <button id="leaveAccount" class="small-button">Afmelden</button>`;
      $('replyIdentity').textContent = `Je reageert als ${currentProfile.nickname}.`;
      $('leaveAccount').addEventListener('click', async () => {
        if (!confirm('Afmelden? Je kunt dit tijdelijke account daarna niet opnieuw openen.')) return;
        await db.auth.signOut(); currentUser = null; currentProfile = null; updateIdentity(); toast('Je bent afgemeld.');
      });
    } else {
      $('navUser').innerHTML = 'Je bent niet aangemeld. <button id="joinTop" class="small-button">Doe mee</button>';
      $('joinTop').addEventListener('click', openJoin);
      $('replyIdentity').textContent = 'Kies eerst een nickname om te reageren.';
    }
  }
  async function loadIdentity() {
    const { data: { session }, error: sessionError } = await db.auth.getSession();
    if (sessionError) throw sessionError;
    currentUser = session?.user || null;
    if (currentUser) {
      const { data, error } = await db.from('profiles').select('user_id,nickname,expires_at').eq('user_id', currentUser.id).maybeSingle();
      if (error) throw error;
      if (data && new Date(data.expires_at) > new Date()) {
        currentProfile = data;
      } else {
        const expired = Boolean(data);
        currentProfile = null;
        await db.auth.signOut();
        currentUser = null;
        if (expired) toast('Je tijdelijke account is verlopen. Kies een nieuwe nickname.');
      }
    }
    updateIdentity();
  }
  async function loadCategories() {
    const body = $('categoryRows');
    const { data, error } = await db.from('categories').select('id,name,description,slug,sort_order,is_active').eq('is_active', true).order('sort_order');
    if (error) { showConnectionError(`${networkHelp} Details: ${error.message}`); return; }
    const ids = (data || []).map(x => x.id);
    let topics = [], posts = [];
    if (ids.length) {
      const t = await db.from('topics').select('id,category_id,title,created_at').in('category_id', ids);
      if (t.error) { showConnectionError(`${networkHelp} Details: ${t.error.message}`); return; }
      topics = t.data || [];
      if (topics.length) {
        const p = await db.from('posts').select('id,topic_id,created_at,author_id').in('topic_id', topics.map(x => x.id)).order('created_at', {ascending:false});
        if (p.error) { showConnectionError(`${networkHelp} Details: ${p.error.message}`); return; }
        posts = p.data || [];
      }
    }
    hide('setupWarning');
    body.innerHTML = data.length ? data.map(c => {
      const ct = topics.filter(t => t.category_id === c.id);
      const demo = demoTopics.filter(t => t.slug === c.slug);
      const cp = posts.filter(p => ct.some(t => t.id === p.topic_id));
      const allTopicCount = ct.length + demo.length;
      const allPostCount = cp.length + demo.reduce((n,t) => n + t.posts.length, 0);
      const lastLive = cp[0]; const latestLiveTopic = lastLive && ct.find(t => t.id === lastLive.topic_id);
      const newestDemo = demo.sort((a,b) => new Date(b.created_at)-new Date(a.created_at))[0];
      const useDemoAsLast = newestDemo && (!lastLive || new Date(newestDemo.created_at) > new Date(lastLive.created_at));
      const lastText = useDemoAsLast ? `${newestDemo.title}<div class="subline">${date(newestDemo.created_at)}</div>` : lastLive ? `${esc(latestLiveTopic?.title || 'Onderwerp')}<div class="subline">${liveDate(lastLive.created_at)}</div>` : '<span class="small-note">Nog geen berichten</span>';
      const shown = decorateCategory(c);
      return `<tr><td class="forum-icon">▤</td><td><a class="category-name" href="#category-${c.id}" data-category="${c.id}">${esc(shown.name)}</a><div class="category-desc">${esc(shown.description || '')}</div></td><td class="count">${allTopicCount}</td><td class="count">${allPostCount}</td><td class="last-post">${lastText}</td></tr>`;
    }).join('') : '<tr><td colspan="5" class="empty">Er zijn nog geen forumonderdelen. Controleer of supabase.sql is uitgevoerd.</td></tr>';
    body.querySelectorAll('[data-category]').forEach(a => a.addEventListener('click', () => openCategory(a.dataset.category)));
  }
  function decorateCategory(category) {
    if (category.slug === 'uitgaan') return { ...category, name:'Op stap', description:'Waar gaan we vanavond stappen?' };
    if (category.slug === 'muziek') return { ...category, name:'Optreden', description:'Optredens, concerten en wie er meegaat' };
    if (category.slug === 'carnaval') return { ...category, description:'Carnaval en LLLB' };
    return category;
  }
  async function openCategory(id) {
    const { data: rawCategory, error } = await db.from('categories').select('id,name,description,slug,sort_order,is_active').eq('id', id).single();
    if (error) return toast(`Forumonderdeel kon niet worden geopend: ${error.message}`);
    const category = decorateCategory(rawCategory);
    currentCategory = { ...category, title:category.name };
    $('topicSectionTitle').textContent = category.name;
    const { data: liveTopics, error: topicError } = await db.from('topics').select('id,title,author_id,created_at').eq('category_id', id).order('created_at', {ascending:false});
    if (topicError) return toast(`Onderwerpen konden niet worden geladen: ${topicError.message}`);
    const sampleTopics = demoTopics.filter(t => t.slug === category.slug);
    const merged = [...(liveTopics || []).map(t => ({...t, demo:false})), ...sampleTopics.map(t => ({...t, demo:true}))]
      .sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
    $('topicRows').innerHTML = merged.length ? merged.map(t => {
      const replies = t.demo ? t.posts.length : 0;
      return `<tr><td><a class="category-name" href="#topic-${t.id}" data-topic="${t.id}" data-demo="${t.demo ? 'yes' : 'no'}">${t.locked ? '🔒 ' : ''}${esc(t.title)}</a></td><td class="count">${t.demo ? Math.max(0,replies-1) : '—'}</td><td class="last-post">${t.demo ? date(t.created_at) : liveDate(t.created_at)}</td></tr>`;
    }).join('') : '<tr><td colspan="3" class="empty">Nog geen onderwerpen. Begin het gesprek!</td></tr>';
    $('topicRows').querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => a.dataset.demo === 'yes' ? openDemoThread(a.dataset.topic) : openThread(a.dataset.topic)));
    $('newTopic').onclick = () => { if (!requireIdentity()) return; err('topicError',''); $('topicName').value=''; $('topicBody').value=''; show('topicModal'); };
    navigate('topicView');
  }
  function openDemoCategory(slug) {
    const category = demoCategories.find(c => c.slug === slug);
    if (!category) return;
    currentCategory = { ...category, id:`demo-category-${slug}`, title:category.name, demo:true };
    $('topicSectionTitle').textContent = category.name;
    const topics = demoTopics.filter(t => t.slug === slug).sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
    $('topicRows').innerHTML = topics.length ? topics.map(t => `<tr><td><a class="category-name" href="#topic-${t.id}" data-topic="${t.id}">${t.locked ? '🔒 ' : ''}${esc(t.title)}</a></td><td class="count">${Math.max(0,t.posts.length-1)}</td><td class="last-post">${date(t.created_at)}</td></tr>`).join('') : '<tr><td colspan="3" class="empty">Nog geen onderwerpen.</td></tr>';
    $('topicRows').querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => openDemoThread(a.dataset.topic)));
    $('newTopic').onclick = () => { if (!requireIdentity()) return; err('topicError',''); $('topicName').value=''; $('topicBody').value=''; show('topicModal'); };
    navigate('topicView');
  }
  async function openDemoThread(id) {
    const topic = demoTopics.find(t => t.id === id);
    if (!topic) return toast('Onderwerp niet gevonden.');
    currentTopic = { id:topic.id, title:topic.title, demo:true, locked:!!topic.locked };
    $('threadTitle').innerHTML = topic.locked ? '🔒 SRL' : esc(topic.title);
    hide('demoThreadNotice');
    if (topic.locked) {
      hide('replyBox');
      $('posts').innerHTML = `<article class="post srl-gate"><aside class="post-author"><strong>SRL</strong><span class="small-note">🔒 Afgeschermd</span></aside><div class="post-body"><p>Dit onderwerp zit op slot.</p><form id="srlGateForm"><label for="srlPassword">Wachtwoord</label><input id="srlPassword" type="password" autocomplete="off" placeholder="Vul wachtwoord in…"><button class="small-button" type="submit">Openen</button><div id="srlGateMessage" class="small-note" aria-live="polite"></div></form></div></article>`;
      $('srlGateForm').addEventListener('submit', (event) => { event.preventDefault(); $('srlPassword').value=''; $('srlGateMessage').textContent='Dit is een fictieve ingang; er staat geen inhoud achter het slot.'; });
      navigate('threadView');
      return;
    }

    let persistedReplies = [];
    if (db) {
      const { data, error } = await db.from('demo_replies')
        .select('id,demo_topic_id,author_id,body,created_at,attachment_path,attachment_name,attachment_type,attachment_size')
        .eq('demo_topic_id', topic.id).order('created_at', {ascending:true});
      if (error) {
        console.warn('Demo-reacties konden niet worden geladen:', error.message);
        toast('Reageren op bestaande topics wordt na de SQL-migratie beschikbaar.');
      } else {
        const authorIds = [...new Set((data || []).map(r => r.author_id).filter(Boolean))];
        const { data: profiles, error: profileError } = authorIds.length
          ? await db.from('profiles').select('user_id,nickname').in('user_id', authorIds)
          : {data:[],error:null};
        if (profileError) console.warn('Profielen van reacties konden niet worden geladen:', profileError.message);
        const nicknameMap = Object.fromEntries((profiles || []).map(profile => [profile.user_id, profile.nickname]));
        persistedReplies = (data || []).map(reply => ({...reply, author:nicknameMap[reply.author_id] || 'voormalig lid', persisted:true}));
      }
    }

    show('replyBox');
    $('replyIdentity').textContent = currentProfile ? `Je reageert als ${currentProfile.nickname}.` : 'Kies eerst een nickname om te reageren.';
    const originalPosts = topic.posts.map(p => ({...p, persisted:false}));
    const allPosts = [...originalPosts, ...persistedReplies].sort((a,b) => new Date(a.created_at)-new Date(b.created_at));
    $('posts').innerHTML = allPosts.map((p,i) => {
      const fallbackAttrs = p.imageFallbacks?.length ? `data-fallbacks="${esc(JSON.stringify(p.imageFallbacks))}"` : '';
      const image = p.imageUrl ? `<div class="post-image-wrap"><img class="post-image" src="${esc(p.imageUrl)}" ${fallbackAttrs} alt="${esc(p.imageAlt || 'Afbeelding bij dit bericht')}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="const a=JSON.parse(this.dataset.fallbacks||'[]');if(a.length){this.dataset.fallbacks=JSON.stringify(a.slice(1));this.src=a[0]}else{this.onerror=null;this.alt='De afbeelding kon niet worden geladen.'}"></div>` : '';
      return `<article class="post"><aside class="post-author"><strong>${esc(p.author)}</strong></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${p.persisted ? liveDate(p.created_at) : date(p.created_at)}</div>${esc(p.body || '').replace(/\n/g,'<br>')}${image}${p.persisted ? renderStoredAttachment(p) : ''}</div></article>`;
    }).join('');
    $('sendReply').onclick = sendReply;
    navigate('threadView');
  }
  function renderStoredAttachment(post) {
    if (!post.attachment_path) return '';
    const { data } = db.storage.from('wmt-attachments').getPublicUrl(post.attachment_path);
    const url = data?.publicUrl || '#';
    const name = esc(post.attachment_name || 'Bijlage');
    const type = String(post.attachment_type || '');
    if (type.startsWith('image/')) {
      return `<div class="post-image-wrap"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><img class="post-image" src="${esc(url)}" alt="${name}" loading="lazy"></a><div class="small-note">Bijlage: ${name}</div></div>`;
    }
    return `<p class="post-attachment"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">📎 ${name}</a> <span class="small-note">(${esc(type || 'bestand')})</span></p>`;
  }

  const ALLOWED_ATTACHMENT_TYPES = new Set(['image/jpeg','image/png','image/gif','image/webp','application/pdf','text/plain']);
  const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
  async function uploadAttachment(file) {
    if (!file) return null;
    if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) throw new Error('Dit bestandstype is niet toegestaan. Gebruik JPG, PNG, GIF, WEBP, PDF of TXT.');
    if (file.size > MAX_ATTACHMENT_BYTES) throw new Error('De bijlage is groter dan 5 MB.');
    const cleanName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-90) || 'bijlage';
    const path = `${currentUser.id}/${crypto.randomUUID()}-${cleanName}`;
    const { error } = await db.storage.from('wmt-attachments').upload(path, file, {
      cacheControl: '3600', upsert: false, contentType: file.type
    });
    if (error) throw error;
    return { attachment_path:path, attachment_name:file.name, attachment_type:file.type, attachment_size:file.size };
  }
  async function removeUploadedAttachment(attachment) {
    if (!attachment?.attachment_path) return;
    try { await db.storage.from('wmt-attachments').remove([attachment.attachment_path]); } catch (_) { /* cleanup best effort */ }
  }

  async function openThread(id) {
    const { data: topic, error } = await db.from('topics').select('*').eq('id', id).single();
    if (error) return toast(`Onderwerp kon niet worden geopend: ${error.message}`);
    currentTopic = topic; $('threadTitle').textContent = topic.title;
    hide('demoThreadNotice'); show('replyBox');
    const { data: posts, error: postError } = await db.from('posts')
      .select('id,body,author_id,created_at,attachment_path,attachment_name,attachment_type,attachment_size')
      .eq('topic_id', id).order('created_at');
    if (postError) return toast(`Berichten konden niet worden geladen: ${postError.message}`);
    const authors = [...new Set((posts || []).map(p => p.author_id).filter(Boolean))];
    const { data: profiles, error: profileError } = authors.length
      ? await db.from('profiles').select('user_id,nickname').in('user_id', authors)
      : {data:[],error:null};
    if (profileError) return toast(`Gebruikers konden niet worden geladen: ${profileError.message}`);
    const nicknamesById = Object.fromEntries((profiles || []).map(p => [p.user_id,p.nickname]));
    $('posts').innerHTML = (posts || []).map((p,i) => {
      const nickname = nicknamesById[p.author_id] || 'Voormalig lid';
      return `<article class="post"><aside class="post-author"><strong>${esc(nickname)}</strong></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${liveDate(p.created_at)}</div>${esc(p.body || '').replace(/\n/g,'<br>')}${renderStoredAttachment(p)}</div></article>`;
    }).join('') || '<div class="empty">Nog geen berichten.</div>';
    $('sendReply').onclick = sendReply;
    navigate('threadView');
  }
  function requireIdentity() { if (currentProfile) return true; openJoin(); return false; }
  function openJoin() { err('joinError',''); $('nickname').value=''; show('joinModal'); $('nickname').focus(); }
  function friendlyError(e) {
    const msg = e?.message || String(e || 'Onbekende fout');
    if (/failed to fetch|networkerror|load failed/i.test(msg)) return `${networkHelp} (De browser meldde: ${msg})`;
    if (/invalid api key|apikey/i.test(msg)) return 'Supabase herkent de API-key niet. Kopieer de volledige sb_publishable_-key opnieuw uit Project Settings → API Keys.';
    if (/anonymous.*disabled|anonymous sign-ins/i.test(msg)) return 'Anonieme aanmeldingen staan nog uit. Zet Allow anonymous sign-ins aan bij Authentication → Sign In / Providers.';
    if (/duplicate|unique/i.test(msg)) return 'Deze nickname is al in gebruik. Kies een andere.';
    return msg;
  }
  async function createGuest() {
    const nickname = $('nickname').value.trim().replace(/\s+/g,' ');
    if (!/^[\p{L}\p{N}_ -]{3,24}$/u.test(nickname)) return err('joinError','Gebruik 3–24 letters, cijfers, spaties, _ of - .');
    $('createGuest').disabled = true; err('joinError','Account wordt aangemaakt…');
    try {
      let user = currentUser;
      if (!user) {
        const { data, error } = await db.auth.signInAnonymously();
        if (error) throw error;
        user = data.user; currentUser = user;
      }
      const { data, error } = await db.from('profiles').insert({user_id:user.id,nickname}).select('user_id,nickname,expires_at').single();
      if (error) throw error;
      currentProfile = data; updateIdentity(); hide('joinModal'); toast(`Welkom op WMTsite, ${nickname}!`);
      if (currentCategory) await openCategory(currentCategory.id);
      if (currentTopic && !currentTopic.demo) await openThread(currentTopic.id);
    } catch (e) {
      err('joinError', friendlyError(e));
    } finally { $('createGuest').disabled = false; }
  }
  async function createTopic() {
    if (!requireIdentity()) return;
    const title = $('topicName').value.trim(), body = $('topicBody').value.trim();
    const file = $('topicAttachment')?.files?.[0] || null;
    if (title.length < 3 || (!body && !file)) return err('topicError','Vul een onderwerp en een bericht of bijlage in.');
    $('createTopic').disabled = true; err('topicError','Onderwerp wordt geplaatst…');
    let attachment = null, topicId = null;
    try {
      if (file) attachment = await uploadAttachment(file);
      const { data: topic, error: topicError } = await db.from('topics')
        .insert({category_id:currentCategory.id,author_id:currentUser.id,title})
        .select('id').single();
      if (topicError) throw topicError;
      topicId = topic.id;
      const payload = {topic_id:topicId,author_id:currentUser.id,body:body || '', ...(attachment || {})};
      const { error: postError } = await db.from('posts').insert(payload);
      if (postError) throw postError;
      hide('topicModal'); $('topicName').value=''; $('topicBody').value=''; $('topicAttachment').value='';
      toast('Onderwerp geplaatst.'); await openThread(topicId);
    } catch (e) {
      await removeUploadedAttachment(attachment);
      if (topicId) {
        // Migration grants permission to remove an empty topic created by this user.
        try { await db.from('topics').delete().eq('id', topicId); } catch (_) { /* best effort */ }
      }
      err('topicError',friendlyError(e));
    } finally { $('createTopic').disabled=false; }
  }
  async function sendReply() {
    if (!requireIdentity()) return;
    if (currentTopic?.locked) return toast('Dit onderwerp is afgesloten.');
    const body = $('replyBody').value.trim();
    const file = $('replyAttachment')?.files?.[0] || null;
    if (!body && !file) return toast('Schrijf een reactie of voeg een bijlage toe.');
    $('sendReply').disabled = true;
    let attachment = null;
    try {
      if (file) attachment = await uploadAttachment(file);
      const payload = {author_id:currentUser.id,body:body || '', ...(attachment || {})};
      let error;
      if (currentTopic?.demo) {
        const result = await db.from('demo_replies').insert({...payload,demo_topic_id:currentTopic.id});
        error = result.error;
      } else {
        const result = await db.from('posts').insert({...payload,topic_id:currentTopic.id});
        error = result.error;
      }
      if (error) throw error;
      $('replyBody').value=''; $('replyAttachment').value='';
      if (currentTopic?.demo) await openDemoThread(currentTopic.id);
      else await openThread(currentTopic.id);
      toast('Reactie geplaatst.');
    } catch (e) {
      await removeUploadedAttachment(attachment);
      toast(friendlyError(e));
    } finally { $('sendReply').disabled = false; }
  }

  // Eén consistente terug-naar-startfunctie voor knoppen, logo en breadcrumbs.
  // De WMTsite-startpagina is het forumoverzicht met de forumonderdelen.
  function goHome(event) {
    if (event) event.preventDefault();
    currentCategory = null;
    currentTopic = null;
    navigate('forumView');
    if (db) loadCategories();
  }

  // Alle links met #home brengen de bezoeker terug naar het forumoverzicht.
  document.querySelectorAll('a[href="#home"]').forEach(a => {
    a.addEventListener('click', goHome);
  });
  document.querySelectorAll('.backHome').forEach(b => {
    b.addEventListener('click', goHome);
  });
  document.querySelectorAll('.backCategory').forEach(b => b.addEventListener('click', () => {
    if (!currentCategory) return;
    currentCategory.demo ? openDemoCategory(currentCategory.slug) : openCategory(currentCategory.id);
  }));
  $('joinTop').addEventListener('click', openJoin); $('joinMain').addEventListener('click', openJoin);
  $('closeJoin').addEventListener('click', () => hide('joinModal')); $('createGuest').addEventListener('click', createGuest);
  $('closeTopic').addEventListener('click', () => hide('topicModal')); $('createTopic').addEventListener('click', createTopic);
  $('nickname').addEventListener('keydown', e => { if(e.key==='Enter') createGuest(); });
  $('navHelp').addEventListener('click', e => { e.preventDefault(); navigate('helpView'); });

  // Ook als een bezoeker handmatig #home in de adresbalk gebruikt,
  // wordt het overzicht getoond in plaats van alleen naar boven te springen.
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#home') goHome();
  });

  if (!configured || !window.supabase?.createClient) {
    showConnectionError('De instellingen in config.js ontbreken of zijn ongeldig. Controleer SUPABASE_URL en dat SUPABASE_ANON_KEY begint met sb_publishable_.');
    navigate('forumView');
    return;
  }
  try {
    db = window.supabase.createClient(supabaseUrl, supabaseKey);
    (async () => {
      try { await loadIdentity(); await loadCategories(); navigate('forumView'); }
      catch (e) { showConnectionError(friendlyError(e)); navigate('forumView'); }
    })();
  } catch (e) {
    showConnectionError(friendlyError(e));
    navigate('forumView');
  }
})();
