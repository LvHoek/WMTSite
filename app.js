(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.WMT_CONFIG || {};
  const supabaseUrl = String(cfg.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const supabaseKey = String(cfg.SUPABASE_ANON_KEY || '').trim();
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl) &&
    /^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9._-]+)$/.test(supabaseKey);
  let db = null, currentUser = null, currentProfile = null, currentCategory = null, currentTopic = null;

  const demoMembers = ['tristov', 'bazz', 'nappie', 'jaxx', 'markieke', 'crool', 'wiske'];
  const demoCategories = [{"name":"Algemeen","slug":"algemeen","description":"Algemene gesprekken"},{"name":"Op stap","slug":"uitgaan","description":"Waar gaan we vanavond stappen?"},{"name":"Optreden","slug":"muziek","description":"Optredens, concerten en wie er meegaat"},{"name":"Foto's","slug":"fotos","description":"Foto's en herinneringen"},{"name":"Carnaval","slug":"carnaval","description":"Carnaval en LLLB"},{"name":"Onzin & slap geouwehoer","slug":"onzin","description":"Voor alles en niets"}];
  const demoTopics = [{"id":"demo-bands-illusion","slug":"algemeen","title":"75 bands","author":"nappie","created_at":"2002-10-17T18:00:00+02:00","posts":[{"author":"nappie","created_at":"2002-10-17T18:00:00+02:00","body":"Ik kwam een plaatje tegen waar allemaal bandnamen in verstopt zitten. Hoeveel kunnen jullie er vinden?","profileLabel":"Lid sinds 1998","imageUrl":"https://www.teafortwo.ru/myimages/picquest/75bands.jpg","imageFallbacks":["https://i207.photobucket.com/albums/bb234/vurdlak8/illusions/75bands.jpg?height=525&mode=max&width=701","https://classic.dryang.org/flash/files/75_Bands_upscale_2300x1344.jpg"],"imageAlt":"Puzzel met 75 verborgen bandnamen"},{"author":"jaxx","created_at":"2002-10-17T18:24:00+02:00","body":"Ik zie er een paar, maar 75 ga ik nooit halen. Volgens mij zit er ook eentje verstopt die bijna niet te lezen is."},{"author":"markieke","created_at":"2002-10-17T19:02:00+02:00","body":"Haha, hier kun je dus de hele avond mee bezig zijn. Ik ga morgen nog eens kijken."},{"author":"crool","created_at":"2002-10-18T09:16:00+02:00","body":"Ik heb er gisteren veel te lang naar zitten staren. Sommige zijn echt flauw verstopt."},{"author":"nappie","created_at":"2002-10-18T12:41:00+02:00","body":"Nieuwe poging gedaan. Ik zit nog lang niet aan de 75!"}]},{"id":"demo-algemeen-foto","slug":"algemeen","title":"Wie heeft die foto nog?","author":"wiske","created_at":"2003-03-02T16:20:00+01:00","posts":[{"author":"wiske","created_at":"2003-03-02T16:20:00+01:00","body":"Volgens mij had iemand nog foto’s van die avond. Wie heeft ze ook alweer op de computer gezet?"},{"author":"lieke","created_at":"2003-03-02T16:44:00+01:00","body":"Ik heb er thuis nog een paar liggen. Moet ze alleen nog inscannen."},{"author":"rr","created_at":"2003-03-02T17:10:00+01:00","body":"Niet alles online zetten hè ;-)"},{"author":"nappie","created_at":"2003-03-03T08:12:00+01:00","body":"Gewoon alles sturen. Dan kunnen we de leukste eruit zoeken."}]},{"id":"demo-algemeen-wmt","slug":"algemeen","title":"WMT-site weer eens bijgewerkt","author":"tristov","created_at":"2004-01-12T20:33:00+01:00","posts":[{"author":"tristov","created_at":"2004-01-12T20:33:00+01:00","body":"Er staat weer wat nieuws op de site. Volgens mij moeten we de foto’s ook maar eens bijwerken."},{"author":"bazz","created_at":"2004-01-12T21:01:00+01:00","body":"Eerst zorgen dat iedereen de goede foto’s doorstuurt."},{"author":"markieke","created_at":"2004-01-13T10:08:00+01:00","body":"Ik heb nog een mapje gevonden. Neem ik binnenkort wel mee."},{"author":"jonno","created_at":"2004-01-13T17:42:00+01:00","body":"Als er maar geen foto van mij op de voorpagina komt."}]},{"id":"demo-algemeen-pc","slug":"algemeen","title":"Wie is er nog online?","author":"crool","created_at":"2005-08-03T23:11:00+02:00","posts":[{"author":"crool","created_at":"2005-08-03T23:11:00+02:00","body":"Is er nog iemand wakker of ben ik de enige die weer veel te laat achter de computer zit?"},{"author":"jaxx","created_at":"2005-08-03T23:18:00+02:00","body":"Blijkbaar niet dus."},{"author":"wiske","created_at":"2005-08-03T23:26:00+02:00","body":"Ik moest nog even kijken of er plannen waren voor het weekend."},{"author":"bazz","created_at":"2005-08-04T00:02:00+02:00","body":"Ga slapen joh, morgen weer vroeg eruit."}]},{"id":"demo-algemeen-kerst","slug":"algemeen","title":"Fijne kerstdagen allemaal","author":"markieke","created_at":"2006-12-24T11:26:00+01:00","posts":[{"author":"markieke","created_at":"2006-12-24T11:26:00+01:00","body":"Voor iedereen fijne kerstdagen! Maak er wat gezelligs van en tot snel."},{"author":"nappie","created_at":"2006-12-24T12:03:00+01:00","body":"Jullie ook! En niet te veel eten hè."},{"author":"tristov","created_at":"2006-12-24T13:17:00+01:00","body":"Fijne dagen! Na kerst maar weer eens afspreken."},{"author":"crool","created_at":"2006-12-24T15:05:00+01:00","body":"Fijne kerst allemaal!"}]},{"id":"demo-stappen","slug":"uitgaan","title":"Stappen","author":"jaxx","created_at":"2002-11-30T16:14:00+01:00","posts":[{"author":"jaxx","created_at":"2002-11-30T16:14:00+01:00","body":"Waar gaan we vanavond stappen? Ik heb wel zin om de deur uit te gaan."},{"author":"femke","created_at":"2002-11-30T16:28:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2002-11-30T16:41:00+01:00","body":"Of de speeltuin? Is ook alweer een tijdje geleden."},{"author":"tristan","created_at":"2002-11-30T17:02:00+01:00","body":"Ik stem voor Eindhoven. Daar is tenminste wat te beleven."},{"author":"bazz","created_at":"2002-11-30T17:09:00+01:00","body":"Eindhoven klinkt goed. Wie rijdt?"},{"author":"nappie","created_at":"2002-11-30T17:22:00+01:00","body":"Ik kijk even hoe laat ik klaar ben, maar heb wel zin."}]},{"id":"demo-stap-2003-jan","slug":"uitgaan","title":"Waar gaan we vanavond stappen?","author":"lieke","created_at":"2003-01-18T15:40:00+01:00","posts":[{"author":"lieke","created_at":"2003-01-18T15:40:00+01:00","body":"Waar gaan we vanavond stappen? Ik ben er wel aan toe."},{"author":"femke","created_at":"2003-01-18T15:52:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2003-01-18T16:05:00+01:00","body":"Speeltuin dan?"},{"author":"rr","created_at":"2003-01-18T16:20:00+01:00","body":"Als we maar niet eerst een uur staan te overleggen."},{"author":"crool","created_at":"2003-01-18T17:01:00+01:00","body":"Ik ben erbij. Laat maar weten waar verzamelen."}]},{"id":"demo-stap-bert-terug","slug":"uitgaan","title":"Bert is weer terug!","author":"bert","created_at":"2003-09-06T13:22:00+02:00","posts":[{"author":"bert","created_at":"2003-09-06T13:22:00+02:00","body":"Ik ben weer terug van mijn St. Vincent exchange! Vanavond wil ik eigenlijk gewoon in Gilze gaan stappen. Wie heeft zin?"},{"author":"femke","created_at":"2003-09-06T13:39:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2003-09-06T13:47:00+02:00","body":"Gilze is goed. Anders de speeltuin?"},{"author":"bazz","created_at":"2003-09-06T14:02:00+02:00","body":"Welkom terug! Ik ben erbij."},{"author":"wiske","created_at":"2003-09-06T14:18:00+02:00","body":"Eindelijk weer terug. Eerst verhalen vertellen en dan stappen!"},{"author":"nappie","created_at":"2003-09-06T15:01:00+02:00","body":"Bert trakteert zeker op een rondje?"}]},{"id":"demo-stap-2003-nov","slug":"uitgaan","title":"Zaterdagavond: plannen?","author":"bazz","created_at":"2003-11-22T16:10:00+01:00","posts":[{"author":"bazz","created_at":"2003-11-22T16:10:00+01:00","body":"Waar gaan we vanavond stappen? Eindhoven of houden we het dichter bij huis?"},{"author":"femke","created_at":"2003-11-22T16:19:00+01:00","body":"Bij de Tip?"},{"author":"tristan","created_at":"2003-11-22T16:33:00+01:00","body":"Eindhoven! Ik wil wel weer eens die kant op."},{"author":"jaap","created_at":"2003-11-22T16:48:00+01:00","body":"013 is ook nog een optie."},{"author":"jonno","created_at":"2003-11-22T17:05:00+01:00","body":"Ik wacht nog even af waar de rest heen gaat."}]},{"id":"demo-stap-2004-feb","slug":"uitgaan","title":"Wie heeft er plannen voor vanavond?","author":"markieke","created_at":"2004-02-14T14:55:00+01:00","posts":[{"author":"markieke","created_at":"2004-02-14T14:55:00+01:00","body":"Wie gaan er vanavond mee? Ik heb nog geen plannen."},{"author":"femke","created_at":"2004-02-14T15:03:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-02-14T15:21:00+01:00","body":"Ik zeg speeltuin. Lekker makkelijk."},{"author":"tristan","created_at":"2004-02-14T15:44:00+01:00","body":"Ik wil eigenlijk naar Eindhoven."},{"author":"bazz","created_at":"2004-02-14T15:50:00+01:00","body":"Dan gaan we toch naar Eindhoven?"}]},{"id":"demo-stap-2004-apr","slug":"uitgaan","title":"Vanavond weer op pad?","author":"crool","created_at":"2004-04-03T16:31:00+02:00","posts":[{"author":"crool","created_at":"2004-04-03T16:31:00+02:00","body":"Waar gaan we vanavond stappen? Ik ben in voor iets leuks."},{"author":"femke","created_at":"2004-04-03T16:43:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-04-03T16:57:00+02:00","body":"013 misschien?"},{"author":"rr","created_at":"2004-04-03T17:06:00+02:00","body":"013 vind ik prima."},{"author":"wiske","created_at":"2004-04-03T17:20:00+02:00","body":"Ik ben nog niet overtuigd. Nijmegen is ook leuk."}]},{"id":"demo-stap-2004-sep","slug":"uitgaan","title":"Waar gaan we vanavond stappen?","author":"jaxx","created_at":"2004-09-11T15:19:00+02:00","posts":[{"author":"jaxx","created_at":"2004-09-11T15:19:00+02:00","body":"Zaterdag! Waar gaan we heen vanavond?"},{"author":"femke","created_at":"2004-09-11T15:31:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-09-11T15:43:00+02:00","body":"Speeltuin!"},{"author":"tristan","created_at":"2004-09-11T16:00:00+02:00","body":"Eindhoven, mensen. Eindhoven."},{"author":"bazz","created_at":"2004-09-11T16:08:00+02:00","body":"Ik sluit me bij Tristan aan."},{"author":"lieke","created_at":"2004-09-11T16:35:00+02:00","body":"Ik wacht op een definitief plan."}]},{"id":"demo-stap-2005-feb","slug":"uitgaan","title":"Vanavond Eindhoven?","author":"marie","created_at":"2005-02-12T14:03:00+01:00","posts":[{"author":"marie","created_at":"2005-02-12T14:03:00+01:00","body":"Ik zit nu voor een half jaar op kamers in Eindhoven. Jullie moeten hier echt eens komen stappen!"},{"author":"femke","created_at":"2005-02-12T14:15:00+01:00","body":"Bij de Tip?"},{"author":"tristan","created_at":"2005-02-12T14:28:00+01:00","body":"Eindhoven lijkt me wel wat. Ik ben erbij."},{"author":"bazz","created_at":"2005-02-12T14:34:00+01:00","body":"Ja, doen. Marie mag de route uitleggen."},{"author":"jaxx","created_at":"2005-02-12T15:02:00+01:00","body":"Als we maar een plek afspreken waar iedereen het kan vinden."}]},{"id":"demo-stap-2005-apr","slug":"uitgaan","title":"Nijmegen vanavond?","author":"wiske","created_at":"2005-04-09T15:26:00+02:00","posts":[{"author":"wiske","created_at":"2005-04-09T15:26:00+02:00","body":"Ik heb zin om in Nijmegen te gaan stappen. Wie gaat mee?"},{"author":"bazzin","created_at":"2005-04-09T15:39:00+02:00","body":"Nijmegen! Ik ben voor."},{"author":"femke","created_at":"2005-04-09T15:45:00+02:00","body":"Bij de Tip?"},{"author":"tristan","created_at":"2005-04-09T16:01:00+02:00","body":"Waarom niet Eindhoven?"},{"author":"bazz","created_at":"2005-04-09T16:09:00+02:00","body":"Eindhoven is voor mij makkelijker, maar Nijmegen kan ook."},{"author":"crool","created_at":"2005-04-09T16:31:00+02:00","body":"Jullie maken het weer moeilijk. Ik ga waar de meeste mensen heen gaan."}]},{"id":"demo-stap-2005-jun","slug":"uitgaan","title":"Marie kent Eindhoven inmiddels","author":"marie","created_at":"2005-06-18T13:49:00+02:00","posts":[{"author":"marie","created_at":"2005-06-18T13:49:00+02:00","body":"Ik woon nu alweer een paar maanden op kamers in Eindhoven. Als jullie komen stappen, kan ik de boel hier wel laten zien."},{"author":"tristan","created_at":"2005-06-18T14:01:00+02:00","body":"Kijk, dat is handig. Eindhoven dus!"},{"author":"bazz","created_at":"2005-06-18T14:10:00+02:00","body":"Ik stem ook voor Eindhoven."},{"author":"femke","created_at":"2005-06-18T14:18:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2005-06-18T14:32:00+02:00","body":"Of 013. Ik blijf het proberen."},{"author":"lieke","created_at":"2005-06-18T15:02:00+02:00","body":"Marie, jij mag de route en het verzamelpunt bepalen."}]},{"id":"demo-stap-2005-okt","slug":"uitgaan","title":"Waar gaan we zaterdag heen?","author":"jonno","created_at":"2005-10-22T16:12:00+02:00","posts":[{"author":"jonno","created_at":"2005-10-22T16:12:00+02:00","body":"Waar gaan we vanavond stappen? Ik heb vervoer als we een beetje op tijd beslissen."},{"author":"femke","created_at":"2005-10-22T16:20:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2005-10-22T16:35:00+02:00","body":"Speeltuin, laatste aanbod."},{"author":"wiske","created_at":"2005-10-22T16:44:00+02:00","body":"Nijmegen dan?"},{"author":"bazzin","created_at":"2005-10-22T17:02:00+02:00","body":"Ik ga mee naar Nijmegen."},{"author":"bazz","created_at":"2005-10-22T17:13:00+02:00","body":"Ik probeer Tristan nog voor Eindhoven te porren."}]},{"id":"demo-stap-2006-jan","slug":"uitgaan","title":"Eerste weekend van het jaar","author":"markieke","created_at":"2006-01-07T14:38:00+01:00","posts":[{"author":"markieke","created_at":"2006-01-07T14:38:00+01:00","body":"Nieuw jaar, nieuwe plannen. Waar gaan we vanavond stappen?"},{"author":"femke","created_at":"2006-01-07T14:45:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-01-07T15:02:00+01:00","body":"013!"},{"author":"tristan","created_at":"2006-01-07T15:14:00+01:00","body":"Eindhoven blijft mijn voorkeur."},{"author":"bazz","created_at":"2006-01-07T15:20:00+01:00","body":"Eindhoven voor mij ook."},{"author":"rr","created_at":"2006-01-07T15:48:00+01:00","body":"Ik ga mee als er vanavond nog een besluit valt."}]},{"id":"demo-stap-2006-mar","slug":"uitgaan","title":"Vanavond weer?","author":"crool","created_at":"2006-03-18T15:33:00+01:00","posts":[{"author":"crool","created_at":"2006-03-18T15:33:00+01:00","body":"Waar gaan we vanavond stappen? Het is alweer veel te lang geleden."},{"author":"femke","created_at":"2006-03-18T15:45:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-03-18T15:58:00+01:00","body":"Speeltuin of 013, ik ben flexibel."},{"author":"nappie","created_at":"2006-03-18T16:06:00+01:00","body":"Ik ben erbij, waar het ook wordt."},{"author":"lieke","created_at":"2006-03-18T16:30:00+01:00","body":"Laat even weten hoe laat."}]},{"id":"demo-stap-2006-jul","slug":"uitgaan","title":"Zomeravond: Nijmegen of Eindhoven?","author":"wiske","created_at":"2006-07-15T16:08:00+02:00","posts":[{"author":"wiske","created_at":"2006-07-15T16:08:00+02:00","body":"Ik zou graag weer eens naar Nijmegen gaan."},{"author":"bazzin","created_at":"2006-07-15T16:19:00+02:00","body":"Ja, Nijmegen! Vorige keer was gezellig."},{"author":"tristan","created_at":"2006-07-15T16:31:00+02:00","body":"Eindhoven is ook een optie hoor."},{"author":"bazz","created_at":"2006-07-15T16:42:00+02:00","body":"Ik zeg Eindhoven."},{"author":"femke","created_at":"2006-07-15T16:55:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-07-15T17:07:00+02:00","body":"013 dan maar?"}]},{"id":"demo-stap-2006-dec","slug":"uitgaan","title":"Laatste zaterdag voor kerst","author":"jaxx","created_at":"2006-12-23T15:55:00+01:00","posts":[{"author":"jaxx","created_at":"2006-12-23T15:55:00+01:00","body":"Waar gaan we vanavond stappen? Nog even een goede afsluiter voor kerst."},{"author":"femke","created_at":"2006-12-23T16:02:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-12-23T16:15:00+01:00","body":"013 is ook open neem ik aan."},{"author":"tristan","created_at":"2006-12-23T16:28:00+01:00","body":"Eindhoven!"},{"author":"bazz","created_at":"2006-12-23T16:34:00+01:00","body":"Ik ga met Tristan mee."},{"author":"nappie","created_at":"2006-12-23T17:01:00+01:00","body":"Eerst even eten met familie, daarna kijk ik waar jullie zijn."}]},{"id":"demo-optreden-schakel-2003","slug":"muziek","title":"Wie gaat er mee naar De Schakel?","author":"tristov","created_at":"2003-05-17T12:20:00+02:00","posts":[{"author":"tristov","created_at":"2003-05-17T12:20:00+02:00","body":"Er is een optreden in De Schakel. Wie gaat er mee kijken?"},{"author":"bazz","created_at":"2003-05-17T12:34:00+02:00","body":"Ik ben erbij. Hoe laat spreken we af?"},{"author":"crool","created_at":"2003-05-17T13:02:00+02:00","body":"Ik kom ook wel even kijken."},{"author":"markieke","created_at":"2003-05-17T13:19:00+02:00","body":"Gezellig! Ik probeer op tijd te zijn."},{"author":"jonno","created_at":"2003-05-17T13:41:00+02:00","body":"Wie rijdt er? Dan kan ik misschien meer mensen meenemen."}]},{"id":"demo-optreden-rijensvat-2003","slug":"muziek","title":"Optreden in het Rijens Vat","author":"bazz","created_at":"2003-10-11T11:05:00+02:00","posts":[{"author":"bazz","created_at":"2003-10-11T11:05:00+02:00","body":"Wie gaat er mee naar het Rijens Vat? Lijkt me een gezellige avond."},{"author":"nappie","created_at":"2003-10-11T11:16:00+02:00","body":"Ik ga mee. Laat even weten hoe laat."},{"author":"wiske","created_at":"2003-10-11T11:30:00+02:00","body":"Ik probeer ook te komen."},{"author":"rr","created_at":"2003-10-11T12:08:00+02:00","body":"Als er nog plek in de auto is, ben ik erbij."},{"author":"lieke","created_at":"2003-10-11T12:29:00+02:00","body":"Zet mij voorlopig ook maar op de lijst."}]},{"id":"demo-optreden-schakel-2004","slug":"muziek","title":"Nog een avondje De Schakel","author":"jonno","created_at":"2004-03-20T13:10:00+01:00","posts":[{"author":"jonno","created_at":"2004-03-20T13:10:00+01:00","body":"Er is weer wat te doen in De Schakel. Wie gaat er mee?"},{"author":"crool","created_at":"2004-03-20T13:22:00+01:00","body":"Ik ben van de partij."},{"author":"jaxx","created_at":"2004-03-20T13:39:00+01:00","body":"Ik ga mee, als we na afloop nog ergens heen gaan."},{"author":"femke","created_at":"2004-03-20T13:55:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-03-20T14:07:00+01:00","body":"Eerst optreden, daarna 013?"}]},{"id":"demo-optreden-rijensvat-2004","slug":"muziek","title":"Wie gaat mee naar het Rijens Vat?","author":"markieke","created_at":"2004-11-06T10:45:00+01:00","posts":[{"author":"markieke","created_at":"2004-11-06T10:45:00+01:00","body":"Ik hoorde dat er weer een leuke avond is in het Rijens Vat. Wie gaat er mee?"},{"author":"bazz","created_at":"2004-11-06T11:02:00+01:00","body":"Ik ga. Tristan ook?"},{"author":"tristan","created_at":"2004-11-06T11:13:00+01:00","body":"Ja, ik ben erbij."},{"author":"wiske","created_at":"2004-11-06T11:29:00+01:00","body":"Ik kijk even of ik kan."},{"author":"nappie","created_at":"2004-11-06T11:41:00+01:00","body":"Gezellig, ik kom ook."}]},{"id":"demo-optreden-mollebosfist","slug":"muziek","title":"Mollebosfist in Zierikzee – wie gaat mee?","author":"tristov","created_at":"2005-06-21T09:30:00+02:00","posts":[{"author":"tristov","created_at":"2005-06-21T09:30:00+02:00","body":"Wie heeft zin om mee te gaan naar het Mollebosfist in Zierikzee? Lijkt me leuk om daar met een groep heen te gaan."},{"author":"bazz","created_at":"2005-06-21T09:47:00+02:00","body":"Ik wil wel. Hoe gaan we daar komen?"},{"author":"crool","created_at":"2005-06-21T10:05:00+02:00","body":"Als er vervoer geregeld is, ga ik mee."},{"author":"lieke","created_at":"2005-06-21T10:21:00+02:00","body":"Ik ben benieuwd wie er nog meer meegaan."},{"author":"jonno","created_at":"2005-06-21T10:38:00+02:00","body":"Ik kan eventueel rijden als we op tijd vertrekken."},{"author":"rr","created_at":"2005-06-21T11:02:00+02:00","body":"Zet mij ook maar op de lijst."}]},{"id":"demo-optreden-schakel-2005","slug":"muziek","title":"Optreden in De Schakel – wie is erbij?","author":"nappie","created_at":"2005-09-24T12:11:00+02:00","posts":[{"author":"nappie","created_at":"2005-09-24T12:11:00+02:00","body":"Er is binnenkort weer een optreden in De Schakel. Wie gaat er mee?"},{"author":"markieke","created_at":"2005-09-24T12:25:00+02:00","body":"Ik ben erbij!"},{"author":"jaxx","created_at":"2005-09-24T12:43:00+02:00","body":"Ik ga ook. Eerst daarheen en daarna zien we wel."},{"author":"femke","created_at":"2005-09-24T12:58:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2005-09-24T13:12:00+02:00","body":"013 na afloop!"}]},{"id":"demo-optreden-rijensvat-2006","slug":"muziek","title":"Zaterdag naar het Rijens Vat?","author":"bazz","created_at":"2006-04-08T11:26:00+02:00","posts":[{"author":"bazz","created_at":"2006-04-08T11:26:00+02:00","body":"Wie gaat er mee naar het Rijens Vat? Er is weer wat te doen."},{"author":"tristan","created_at":"2006-04-08T11:38:00+02:00","body":"Ik ga mee."},{"author":"crool","created_at":"2006-04-08T11:52:00+02:00","body":"Ik ook, gezellig."},{"author":"wiske","created_at":"2006-04-08T12:07:00+02:00","body":"Misschien sluit ik later aan."},{"author":"jonno","created_at":"2006-04-08T12:20:00+02:00","body":"Laat even weten hoe laat jullie vertrekken."}]},{"id":"demo-optreden-2006","slug":"muziek","title":"Wie heeft er nog kaartjes?","author":"lieke","created_at":"2006-10-14T14:17:00+02:00","posts":[{"author":"lieke","created_at":"2006-10-14T14:17:00+02:00","body":"Ik zoek nog een kaartje voor het optreden. Heeft iemand er eentje over?"},{"author":"rr","created_at":"2006-10-14T14:31:00+02:00","body":"Ik vraag het even rond."},{"author":"markieke","created_at":"2006-10-14T14:47:00+02:00","body":"Misschien kan ik er nog een regelen."},{"author":"nappie","created_at":"2006-10-14T15:02:00+02:00","body":"Laat maar weten, ik wil ook graag mee."}]},{"id":"demo-carnaval-foto","slug":"carnaval","title":"Carnaval 1999","author":"bazz","created_at":"2003-02-22T14:40:00+01:00","posts":[{"author":"bazz","created_at":"2003-02-22T14:40:00+01:00","body":"Kwam deze foto nog tegen van carnaval. Wat een club bij elkaar! Wie weet nog precies waar dit was?","imageUrl":"carnaval-1999.webp","imageAlt":"Groepsfoto tijdens carnaval 1999 met blauwe en gele ballonnen"},{"author":"crool","created_at":"2003-02-22T14:52:00+01:00","body":"Haha, wat een foto. Je moet wel even zoeken voordat je iedereen gevonden hebt!"},{"author":"wiske","created_at":"2003-02-22T15:08:00+01:00","body":"Die kleuren zijn niet te missen. Deze moeten we bewaren."},{"author":"jaxx","created_at":"2003-02-22T15:21:00+01:00","body":"Volgend jaar weer zo’n club bij elkaar? Ik zeg doen!"},{"author":"markieke","created_at":"2003-02-22T16:03:00+01:00","body":"Ik wil de originele foto ook wel hebben."}]},{"id":"demo-lllb-2003","slug":"carnaval","title":"LLLB: plannen voor carnaval","author":"nappie","created_at":"2003-01-18T18:02:00+01:00","posts":[{"author":"nappie","created_at":"2003-01-18T18:02:00+01:00","body":"Gaan we dit jaar met LLLB nog iets organiseren? We moeten niet te laat beginnen."},{"author":"markieke","created_at":"2003-01-18T18:20:00+01:00","body":"Ik ben voor! Eerst maar eens afspreken."},{"author":"crool","created_at":"2003-01-18T18:41:00+01:00","body":"Als er muziek en gezelligheid is, ben ik erbij."},{"author":"bazz","created_at":"2003-01-18T19:05:00+01:00","body":"Ik zal eens kijken wie er allemaal kunnen."},{"author":"wiske","created_at":"2003-01-18T19:24:00+01:00","body":"Maak maar een lijstje, dan zien we wie er mee doet."}]},{"id":"demo-lllb-2004","slug":"carnaval","title":"Wie heeft nog een LLLB-idee?","author":"jaxx","created_at":"2004-02-07T11:14:00+01:00","posts":[{"author":"jaxx","created_at":"2004-02-07T11:14:00+01:00","body":"We moeten voor carnaval nog iets leuks verzinnen. Iemand ideeën?"},{"author":"nappie","created_at":"2004-02-07T11:29:00+01:00","body":"Ik heb wel wat, maar dat vertel ik liever als we bij elkaar zitten."},{"author":"crool","created_at":"2004-02-07T11:47:00+01:00","body":"Dat klinkt verdacht."},{"author":"rr","created_at":"2004-02-07T12:03:00+01:00","body":"Als het maar niet weer tot diep in de nacht knutselen wordt."},{"author":"lieke","created_at":"2004-02-07T12:28:00+01:00","body":"Ik kan zaterdag helpen."}]},{"id":"demo-lllb-2005","slug":"carnaval","title":"LLLB: wie doet er mee?","author":"bazz","created_at":"2005-01-29T13:09:00+01:00","posts":[{"author":"bazz","created_at":"2005-01-29T13:09:00+01:00","body":"Even inventariseren: wie doet er dit jaar mee met LLLB?"},{"author":"wiske","created_at":"2005-01-29T13:21:00+01:00","body":"Ik ben er weer bij."},{"author":"markieke","created_at":"2005-01-29T13:40:00+01:00","body":"Ik ook, als de planning een beetje bekend is."},{"author":"jonno","created_at":"2005-01-29T14:02:00+01:00","body":"Zet mij voorlopig maar op de lijst."},{"author":"nappie","created_at":"2005-01-29T14:19:00+01:00","body":"Mooi, het begint ergens op te lijken."}]},{"id":"demo-lllb-2006","slug":"carnaval","title":"Carnaval komt eraan!","author":"crool","created_at":"2006-02-11T12:42:00+01:00","posts":[{"author":"crool","created_at":"2006-02-11T12:42:00+01:00","body":"Is iedereen klaar voor carnaval? Ik heb er zin in."},{"author":"jaxx","created_at":"2006-02-11T12:55:00+01:00","body":"Bijna. Ik moet alleen nog iets regelen."},{"author":"femke","created_at":"2006-02-11T13:08:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-02-11T13:19:00+01:00","body":"Eerst LLLB, daarna zien we wel."},{"author":"bazz","created_at":"2006-02-11T13:36:00+01:00","body":"Afgesproken. Wie neemt de camera mee?"}]},{"id":"demo-onzin-2002","slug":"onzin","title":"Het grote onzin-topic","author":"crool","created_at":"2002-12-09T22:03:00+01:00","posts":[{"author":"crool","created_at":"2002-12-09T22:03:00+01:00","body":"Omdat er altijd wel iets is waar geen apart topic voor nodig is. Gooi het hier maar neer."},{"author":"jaxx","created_at":"2002-12-09T22:18:00+01:00","body":"Eerste onzin: wie heeft mijn oplader gezien?"},{"author":"nappie","created_at":"2002-12-09T22:29:00+01:00","body":"Ligt waarschijnlijk op de plek waar je hem gisteren hebt laten liggen."},{"author":"rr","created_at":"2002-12-09T22:44:00+01:00","body":"Sterke bijdrage dit."}]},{"id":"demo-onzin-2004","slug":"onzin","title":"De slechtste mop wint","author":"jonno","created_at":"2004-06-02T20:01:00+02:00","posts":[{"author":"jonno","created_at":"2004-06-02T20:01:00+02:00","body":"Wie weet er nog een mop die zo slecht is dat hij weer goed wordt?"},{"author":"bazz","created_at":"2004-06-02T20:13:00+02:00","body":"Ik ken er eentje, maar dan wordt dit topic direct gesloten."},{"author":"wiske","created_at":"2004-06-02T20:28:00+02:00","body":"Nu moet je hem ook vertellen."},{"author":"markieke","created_at":"2004-06-02T20:46:00+02:00","body":"Ik neem de juryrol wel op me."}]},{"id":"demo-onzin-2006","slug":"onzin","title":"Wat een weer…","author":"lieke","created_at":"2006-11-12T10:12:00+01:00","posts":[{"author":"lieke","created_at":"2006-11-12T10:12:00+01:00","body":"Het regent alweer. Perfect weer om de hele dag binnen te blijven."},{"author":"tristov","created_at":"2006-11-12T10:30:00+01:00","body":"Of om alvast plannen voor vanavond te maken."},{"author":"femke","created_at":"2006-11-12T10:44:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-11-12T10:57:00+01:00","body":"013, ik blijf het zeggen."}]},{"id":"demo-fotos-2003","slug":"fotos","title":"Foto’s van afgelopen weekend","author":"markieke","created_at":"2003-06-02T18:34:00+02:00","posts":[{"author":"markieke","created_at":"2003-06-02T18:34:00+02:00","body":"Heeft iemand de foto’s van afgelopen weekend al ontwikkeld? Ik wil ze graag zien."},{"author":"wiske","created_at":"2003-06-02T18:52:00+02:00","body":"Ik heb ze gisteren weggebracht. Zodra ze klaar zijn laat ik het weten."},{"author":"crool","created_at":"2003-06-02T19:08:00+02:00","body":"Niet vergeten de mislukte foto’s ook mee te nemen."},{"author":"nappie","created_at":"2003-06-02T19:22:00+02:00","body":"Juist die zijn meestal het leukst."}]},{"id":"demo-fotos-2005","slug":"fotos","title":"Wie heeft de digitale foto’s?","author":"rr","created_at":"2005-07-03T17:19:00+02:00","posts":[{"author":"rr","created_at":"2005-07-03T17:19:00+02:00","body":"Wie heeft de digitale foto’s van gisteren? Kunnen we ze ergens verzamelen?"},{"author":"jonno","created_at":"2005-07-03T17:31:00+02:00","body":"Ik heb er een stuk of twintig. Zal ze op cd zetten."},{"author":"lieke","created_at":"2005-07-03T17:43:00+02:00","body":"Stuur ze ook even naar mij."},{"author":"bazz","created_at":"2005-07-03T18:04:00+02:00","body":"Ik maak wel een mapje voor iedereen."}]},{"id":"demo-algemeen-bijpraten-2004","slug":"algemeen","title":"Wanneer spreken we weer eens af?","author":"wiske","created_at":"2004-08-19T19:12:00+02:00","posts":[{"author":"wiske","created_at":"2004-08-19T19:12:00+02:00","body":"Het is alweer even geleden dat we met z’n allen bij elkaar waren. Wanneer spreken we weer eens af?"},{"author":"markieke","created_at":"2004-08-19T19:28:00+02:00","body":"Binnenkort lijkt me leuk. Misschien gewoon bij iemand thuis beginnen."},{"author":"bazz","created_at":"2004-08-19T19:45:00+02:00","body":"Als het maar niet weer een datumprikker van drie weken wordt."},{"author":"jaxx","created_at":"2004-08-19T20:03:00+02:00","body":"Zet maar een datum neer, dan zien we wel wie kan."}]},{"id":"demo-algemeen-examen-2006","slug":"algemeen","title":"Nog even doorbijten","author":"lieke","created_at":"2006-05-25T18:16:00+02:00","posts":[{"author":"lieke","created_at":"2006-05-25T18:16:00+02:00","body":"Nog een paar dingen afronden en dan is het eindelijk tijd voor vakantie."},{"author":"crool","created_at":"2006-05-25T18:30:00+02:00","body":"Succes! Daarna moeten we weer eens met z’n allen afspreken."},{"author":"tristov","created_at":"2006-05-25T18:46:00+02:00","body":"En stappen natuurlijk."},{"author":"femke","created_at":"2006-05-25T18:57:00+02:00","body":"Bij de Tip?"}]},{"id":"demo-stap-2003-jun","slug":"uitgaan","title":"Wie gaat er mee naar Tilburg?","author":"rr","created_at":"2003-06-14T16:05:00+02:00","posts":[{"author":"rr","created_at":"2003-06-14T16:05:00+02:00","body":"Waar gaan we vanavond stappen? Tilburg lijkt me wel gezellig."},{"author":"femke","created_at":"2003-06-14T16:16:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2003-06-14T16:29:00+02:00","body":"013 dan?"},{"author":"bazz","created_at":"2003-06-14T16:42:00+02:00","body":"Ik zou liever naar Eindhoven gaan."},{"author":"tristan","created_at":"2003-06-14T16:50:00+02:00","body":"Eens. Eindhoven!"}]},{"id":"demo-stap-2004-dec","slug":"uitgaan","title":"Nog één keer stappen voor kerst","author":"nappie","created_at":"2004-12-18T15:18:00+01:00","posts":[{"author":"nappie","created_at":"2004-12-18T15:18:00+01:00","body":"Gaan we voor kerst nog een avondje stappen?"},{"author":"femke","created_at":"2004-12-18T15:30:00+01:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2004-12-18T15:43:00+01:00","body":"Speeltuin is mijn voorstel."},{"author":"wiske","created_at":"2004-12-18T15:59:00+01:00","body":"Ik zou ook wel naar Nijmegen willen."},{"author":"bazzin","created_at":"2004-12-18T16:07:00+01:00","body":"Nijmegen klinkt goed!"}]},{"id":"demo-stap-2006-oct","slug":"uitgaan","title":"Zin om vanavond weg te gaan?","author":"lieke","created_at":"2006-10-28T15:14:00+02:00","posts":[{"author":"lieke","created_at":"2006-10-28T15:14:00+02:00","body":"Zin om vanavond weg te gaan. Waar spreken we af?"},{"author":"femke","created_at":"2006-10-28T15:26:00+02:00","body":"Bij de Tip?"},{"author":"jaap","created_at":"2006-10-28T15:39:00+02:00","body":"013!"},{"author":"tristan","created_at":"2006-10-28T15:52:00+02:00","body":"Eindhoven blijft het beste plan."},{"author":"bazz","created_at":"2006-10-28T16:01:00+02:00","body":"Ik ga met Tristan mee."},{"author":"crool","created_at":"2006-10-28T16:19:00+02:00","body":"Ik kijk even hoe laat ik klaar ben."}]},{"id":"demo-srl","slug":"algemeen","title":"SRL","author":"","created_at":"2006-09-16T18:00:00+02:00","locked":true,"posts":[]}];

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
      if (data && new Date(data.expires_at) > new Date()) currentProfile = data;
      else if (data) { currentProfile = null; toast('Je tijdelijke account is verlopen.'); }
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
    $('topicRows').innerHTML = topics.length ? topics.map(t => `<tr><td><a class="category-name" href="#topic-${t.id}" data-topic="${t.id}">${t.locked ? '🔒 ' : ''}${esc(t.title)}</a></td><td class="count">${Math.max(0,t.posts.length-1)}</td><td class="last-post">${date(t.created_at)}</td></tr>`).join('') : '<tr><td colspan="3" class="empty">Nog geen voorbeeldonderwerpen.</td></tr>';
    $('topicRows').querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => openDemoThread(a.dataset.topic)));
    $('newTopic').onclick = () => { if (!requireIdentity()) return; err('topicError',''); $('topicName').value=''; $('topicBody').value=''; show('topicModal'); };
    navigate('topicView');
  }
  function openDemoThread(id) {
    const topic = demoTopics.find(t => t.id === id);
    if (!topic) return toast('Voorbeeldonderwerp niet gevonden.');
    currentTopic = { id:topic.id, title:topic.title, demo:true };
    $('threadTitle').innerHTML = topic.locked ? '🔒 SRL' : esc(topic.title);
    hide('demoThreadNotice');
    hide('replyBox');
    if (topic.locked) {
      $('posts').innerHTML = `<article class="post srl-gate"><aside class="post-author"><strong>SRL</strong><span class="small-note">🔒 Afgeschermd</span></aside><div class="post-body"><p>Dit onderwerp zit op slot.</p><form id="srlGateForm"><label for="srlPassword">Wachtwoord</label><input id="srlPassword" type="password" autocomplete="off" placeholder="Vul wachtwoord in…"><button class="small-button" type="submit">Openen</button><div id="srlGateMessage" class="small-note" aria-live="polite"></div></form></div></article>`;
      $('srlGateForm').addEventListener('submit', (event) => { event.preventDefault(); $('srlPassword').value=''; $('srlGateMessage').textContent='Dit is een fictieve ingang; er staat geen inhoud achter het slot.'; });
      navigate('threadView');
      return;
    }
    $('posts').innerHTML = topic.posts.map((p,i) => {
      const fallbackAttrs = p.imageFallbacks?.length ? `data-fallbacks="${esc(JSON.stringify(p.imageFallbacks))}"` : '';
      const image = p.imageUrl ? `<div class="post-image-wrap"><img class="post-image" src="${esc(p.imageUrl)}" ${fallbackAttrs} alt="${esc(p.imageAlt || 'Afbeelding bij dit bericht')}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="const a=JSON.parse(this.dataset.fallbacks||'[]');if(a.length){this.dataset.fallbacks=JSON.stringify(a.slice(1));this.src=a[0]}else{this.onerror=null;this.alt='De puzzelafbeelding kon niet worden geladen.'}"></div>` : '';
      const memberLine = p.author === 'nappie' ? 'Lid sinds 1998' : (p.profileLabel || 'Lid');
      return `<article class="post"><aside class="post-author"><strong>${esc(p.author)}</strong><span class="small-note">${memberLine}</span></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${date(p.created_at)}</div>${esc(p.body).replace(/\n/g,'<br>')}${image}</div></article>`;
    }).join('');
    navigate('threadView');
  }
  async function openThread(id) {
    const { data: topic, error } = await db.from('topics').select('*').eq('id', id).single();
    if (error) return toast(`Onderwerp kon niet worden geopend: ${error.message}`);
    currentTopic = topic; $('threadTitle').textContent = topic.title;
    hide('demoThreadNotice'); show('replyBox');
    const { data: posts, error: postError } = await db.from('posts').select('id,body,author_id,created_at').eq('topic_id', id).order('created_at');
    if (postError) return toast(`Berichten konden niet worden geladen: ${postError.message}`);
    const authors = [...new Set((posts || []).map(p => p.author_id))];
    const { data: profiles, error: profileError } = authors.length ? await db.from('profiles').select('user_id,nickname').in('user_id', authors) : {data:[],error:null};
    if (profileError) return toast(`Gebruikers konden niet worden geladen: ${profileError.message}`);
    const names = Object.fromEntries((profiles || []).map(p => [p.user_id,p.nickname]));
    $('posts').innerHTML = (posts || []).map((p,i) => `<article class="post"><aside class="post-author"><strong>${esc(names[p.author_id] || 'Voormalig lid')}</strong><span class="small-note">WMTsite-lid</span></aside><div class="post-body"><div class="post-meta">Bericht #${i+1} · ${liveDate(p.created_at)}</div>${esc(p.body).replace(/\n/g,'<br>')}</div></article>`).join('') || '<div class="empty">Nog geen berichten.</div>';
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
    if (title.length < 3 || body.length < 3) return err('topicError','Vul een onderwerp en een bericht in (minimaal 3 tekens).');
    $('createTopic').disabled = true; err('topicError','Onderwerp wordt geplaatst…');
    const { data: topic, error } = await db.from('topics').insert({category_id:currentCategory.id,author_id:currentUser.id,title}).select('id').single();
    if (error) { err('topicError',friendlyError(error)); $('createTopic').disabled=false; return; }
    const { error: postError } = await db.from('posts').insert({topic_id:topic.id,author_id:currentUser.id,body});
    $('createTopic').disabled=false;
    if (postError) { err('topicError',friendlyError(postError)); return; }
    hide('topicModal'); toast('Onderwerp geplaatst.'); await openThread(topic.id);
  }
  async function sendReply() {
    if (!requireIdentity()) return;
    if (currentTopic?.demo) return toast('Dit is een alleen-lezen voorbeeldonderwerp. Maak een nieuw onderwerp om echt te posten.');
    const body = $('replyBody').value.trim();
    if (body.length < 2) return toast('Schrijf eerst een reactie.');
    $('sendReply').disabled = true;
    const { error } = await db.from('posts').insert({topic_id:currentTopic.id,author_id:currentUser.id,body});
    $('sendReply').disabled = false;
    if (error) return toast(friendlyError(error));
    $('replyBody').value=''; await openThread(currentTopic.id); toast('Reactie geplaatst.');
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
