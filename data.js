// Områdene appen trener, og en liten bank med øvelser som virker uten profil.
const AREAS = {
  Presisjon: 'Bruk ord som sier akkurat det du mener',
  Variasjon: 'Bruk flere ulike ord',
  Fyllord: 'Kutt ord du ikke trenger, som «liksom» og «egentlig»',
  Setninger: 'Skriv setninger som er lette å lese',
  Sammenheng: 'Bruk små ord som «men» og «derfor» til å binde setninger sammen',
  Tydelighet: 'Si det viktigste først',
  Komma: 'Sett komma på riktig sted'
};
// Kort eksempel som vises under hver kategori. Bare områdene i ERRORS viser noe som er feil. Resten er riktig, men kan sies bedre.
const EXAMPLES = {
  Presisjon: ['Kjøttet var bra', 'Kjøttet var mørt'],
  Variasjon: ['Hun prøvde. Så prøvde han.', 'Hun prøvde. Så forsøkte han.'],
  Fyllord: ['Jeg er liksom klar', 'Jeg er klar'],
  Setninger: ['Vi spiste og vi lo og vi gikk', 'Vi spiste og lo. Så gikk vi.'],
  Sammenheng: ['Det regnet. Vi ble inne.', 'Det regnet, så vi ble inne.'],
  Tydelighet: ['Har du tid en dag?', 'Kan vi møtes på fredag?'],
  Komma: ['Nå spiser vi bestemor', 'Nå spiser vi, bestemor']
};
const ERRORS = ['Komma'];
const exampleLabels = area => ERRORS.includes(area) ? ['Feil', 'Riktig'] : ['Greit', 'Bedre'];
// Kildene er åpnet og lest 25.12.2026. `rule` er vår korte gjengivelse, og sendes med i spørsmålet til KI-en.
const SKRIVERAD = 'https://sprakradet.no/klarsprak/om-skriving/generelle-skriverad-bokmal/';
const LOVRAD = 'https://sprakradet.no/klarsprak/sprak-i-lover-og-forskrifter/skriverad/rad-om-ordvalg-i-lover-og-forskrifter/';
const RETTSKRIVING = 'https://sprakradet.no/godt-og-korrekt-sprak/rettskriving-og-grammatikk/';
const SOURCES = {
  kommaregler: { name: 'Språkrådet, kommaregler', url: RETTSKRIVING + 'kommaregler/', areas: ['Komma', 'Setninger'], rule: 'Komma foran «men», mellom ledd i en oppramsing (men ikke foran det siste «og» eller «eller»), rundt navnet på den du snakker til, mellom to helsetninger bundet sammen med «og», «eller» eller «for», og etter en leddsetning som står først eller inne i setningen.' },
  leddsetninger: { name: 'Store norske leksikon, kommaregler', url: 'https://snl.no/kommareglar', areas: ['Komma', 'Setninger'], rule: 'En helsetning kan stå alene. En leddsetning kan ikke stå alene. Det skal vanligvis ikke være komma foran en leddsetning som står sist.' },
  punktum: { name: 'Språkrådet, punktum', url: RETTSKRIVING + 'tegn/punktum/', areas: ['Setninger'], rule: 'Punktum markerer slutten på et fortellende utsagn.' },
  å_eller_og: { name: 'Språkrådet, å eller og', url: RETTSKRIVING + 'a-eller-og/', areas: ['Setninger'], rule: '«Å» står foran verb i infinitiv. Etter verb som prøve, begynne, lære og klare skal det stå «å». «Og» står mellom sideordnede ord.' },
  da_eller_når: { name: 'Språkrådet, da eller når', url: RETTSKRIVING + 'da-eller-nar/', areas: ['Sammenheng'], rule: '«Da» brukes om noe som skjedde én gang i fortiden. «Når» brukes om noe som gjentar seg, og om framtiden.' },
  skriveråd: { name: 'Språkrådet, skriveråd', url: SKRIVERAD, areas: ['Presisjon', 'Fyllord', 'Setninger', 'Tydelighet'], rule: 'Velg konkrete ord, og unngå vage ord. Fjern fyllord som ikke tilfører noe. Del lange setninger, og si én ting om gangen. Sett det viktigste først. Få fram hva mottakeren skal gjøre. Ikke utelat nødvendig informasjon. Nevn som regel hvem som gjør hva.' },
  smør_på_flesk: { name: 'Språkrådet, fyllord og smør på flesk', url: LOVRAD + 'fyllord-og-overpresiseringer/', areas: ['Fyllord'], rule: 'Ikke bruk flere ord enn du trenger. Unngå å si det samme to ganger, som i «gjensidig samarbeid» og «dessuten også».' },
  henvisningsord: { name: 'Språkrådet, henvisningsord', url: LOVRAD + 'henvisningsord/', areas: ['Tydelighet', 'Sammenheng'], rule: 'Det må være klart hvem eller hva ord som «hun», «den» og «det» viser til.' },
  flyt: { name: 'Søk og skriv, flyt i teksten', url: 'https://sokogskriv.no/skriving/akademisk-sprak-og-stil.html', areas: ['Variasjon', 'Sammenheng'], rule: 'Se etter ord du bruker litt for ofte. Hjelp leseren å se sammenhengen i teksten.' }
};
const ORD_AREAS = ['Presisjon', 'Variasjon', 'Fyllord', 'Sammenheng'];
const ORDBOK = 'https://ordbokene.no/nob/bm/';
const ord = (word, id) => ({ word, name: `Bokmålsordboka, «${word}»`, url: ORDBOK + (id || encodeURIComponent(word)) });
const S = SOURCES;
// Hva hver kategori bygger på
const AREA_SOURCES = {
  Presisjon: [S.skriveråd, { name: 'Bokmålsordboka', url: ORDBOK }],
  Variasjon: [S.flyt, { name: 'Bokmålsordboka', url: ORDBOK }],
  Fyllord: [S.skriveråd, S.smør_på_flesk],
  Setninger: [S.skriveråd, S.punktum],
  Sammenheng: [S.flyt, { name: 'Bokmålsordboka', url: ORDBOK }],
  Tydelighet: [S.skriveråd],
  Komma: [S.kommaregler]
};
const velg = (area, task, text, options, answer, why, ...src) => ({ area, type: 'velg', task, text, options, answer, why, src });
// Som velg, men de andre svarene er også riktig norsk. De skal aldri vises eller telle som feil.
const nyanse = (...a) => { const x = velg(...a); return { ...x, near: x.options.map((o, i) => i).filter(i => i !== x.answer) }; };
const skriv = (area, task, text, hint, suggestion, why, ...src) => ({ area, type: 'skriv', task, text, hint, suggestion, why, src });
// Krav til hver oppgave: minst én kilde som er åpnet, og som støtter svaret og forklaringen.
//  sett inn alle alternativene. Bare ett skal kunne forsvares, og spørsmålet skal si hva svaret skal vise.
// De gale svarene skal likevel være fristende: ord som ligner, ord som ofte forveksles, eller vanlige skrivefeil.
const BANK = [
  nyanse('Presisjon', 'Hvilket ord betyr å si nei til noe?', 'Hun ___ tilbudet.', ['avslørte', 'avslo', 'avsluttet'], 1, '«Avslo» betyr å si nei. «Avslørte» betyr å røpe noe, og «avsluttet» betyr å gjøre seg ferdig.', ord('avslå', 3837), ord('avsløre', 3834), ord('avslutte', 3832)),
  nyanse('Presisjon', 'Hvilket ord betyr å si noe litt vagt, som et hint?', 'Han ___ at festen var avlyst.', ['påsto', 'innrømmet', 'antydet'], 2, '«Antydet» betyr å hinte. «Påsto» er å si at noe er sant uten å bevise det, og «innrømmet» er å vedgå noe.', ord('antyde', 2294), ord('påstå', 47132), ord('innrømme', 26633)),
  nyanse('Presisjon', 'Hvilket ord betyr «trolig»?', 'Det blir ___ regn i morgen.', ['sannsynligvis', 'muligens', 'garantert'], 0, '«Muligens» betyr bare kanskje, og «garantert» betyr helt sikkert. «Sannsynligvis» ligger imellom.', ord('sannsynligvis', 50164), ord('muligens', 39437), ord('garantere', 19083)),
  nyanse('Presisjon', 'Hvilke ord sier at hun gikk nesten uten lyd?', 'Hun ___ ut av rommet.', ['skyndte seg', 'listet seg', 'slepte seg'], 1, '«Skyndte seg» betyr å bevege seg raskere, og «slepte seg» å bevege seg langsomt. «Listet seg» er å gå varsomt og nesten lydløst.', ord('liste', 35387), ord('skynde', 54020), ord('slepe', 54396)),
  skriv('Presisjon', 'Bytt ut «ting» og «bra».', 'Vi gjorde mange ting, og det var bra.', 'Hva gjorde dere? Hvordan var det? Finn på noe selv.', 'Vi badet og grillet, og det var avslappende.', 'Nå ser leseren for seg hva som skjedde.', S.skriveråd),
  velg('Variasjon', 'Hvilket ord betyr det samme som «ofte»?', 'Vi møtes ofte.', ['iblant', 'hyppig', 'sjelden'], 1, '«Hyppig» betyr ofte. «Iblant» betyr nå og da, og «sjelden» betyr ikke ofte.', ord('ofte', 41859), ord('iblant', 25566), ord('sjelden', 51896)),
  velg('Variasjon', 'Hvilket ord betyr det samme som «omtrent»?', 'Det kom omtrent femti gjester.', ['høyst', 'nøyaktig', 'cirka'], 2, '«Høyst femti» betyr femti eller færre, og «nøyaktig femti» betyr akkurat femti. «Cirka» betyr omtrent.', ord('omtrent', 42246), ord('høyst', 25348), ord('nøyaktig', 41652)),
  velg('Variasjon', 'Hvilket ord betyr det samme som «forsøkte»?', 'Hun forsøkte å åpne døra.', ['prøvde', 'klarte', 'greide'], 0, '«Klarte» og «greide» betyr at hun fikk det til. Det vet vi ikke når hun bare forsøkte.', ord('forsøke', 17046), ord('klare', 29921), ord('greie', 20831)),
  velg('Variasjon', 'Hva betyr det samme som «stort sett»?', 'Hun har stort sett rett.', ['alltid', 'av og til', 'vanligvis'], 2, '«Vanligvis» og «stort sett» betyr det samme her. «Alltid» er uten unntak, og «av og til» er bare nå og da.', ord('stort sett', 132166), ord('alltid', 1321), ord('av og til', 100764)),
  skriv('Variasjon', 'Bruk «sa» bare én gang.', 'Hun sa ja, og han sa nei.', 'Du kan bruke «svarte».', 'Hun sa ja, men han svarte nei.', 'Nå slipper leseren å se «sa» to ganger.', S.flyt, ord('svare', 58564)),
  velg('Fyllord', 'Hvilket ord kan du ta bort uten at meningen endres?', 'Vi må samarbeide sammen om oppgaven.', ['samarbeide', 'sammen', 'oppgaven'], 1, '«Samarbeide» betyr å jobbe sammen. Da trenger du ikke «sammen» i tillegg.', ord('samarbeide', 49827), S.smør_på_flesk),
  velg('Fyllord', 'Hva kan du ta bort uten at meningen endres?', 'Pakken ble returnert tilbake til butikken.', ['returnert', 'til butikken', 'tilbake'], 2, '«Returnert» betyr sendt tilbake. Da sier du det samme to ganger.', ord('returnere', 48426), S.smør_på_flesk),
  nyanse('Fyllord', 'Hvilken setning viser at du er helt sikker?', 'Dere snakker om hva dere bør gjøre.', ['Vi bør nok vente.', 'Vi bør vente.', 'Vi bør vel vente.'], 1, 'Små ord som «nok» og «vel» får deg til å virke litt usikker.', ord('nok', 40931), ord('vel', 67402)),
  nyanse('Fyllord', 'Hvilken setning sier det samme to ganger?', 'Se etter et ord som ikke trengs.', ['Vi fikk en gratis gave.', 'Vi fikk en uventet gave.', 'Vi fikk en dyr gave.'], 0, 'En gave er alltid gratis for den som får den. Da holder det med «gave».', ord('gave', 19312), ord('gratis', 20745), S.smør_på_flesk),
  skriv('Fyllord', 'Gjør setningen kortere.', 'Jeg tror liksom at vi egentlig trenger mer tid.', 'Ta bort «liksom» og «egentlig».', 'Jeg tror vi trenger mer tid.', 'Færre ord gjør meningen tydeligere.', S.skriveråd),
  velg('Setninger', 'Hvor mangler det et punktum?', 'Vi spiste middag etterpå så vi en film.', ['Etter «spiste»', 'Etter «middag»', 'Etter «etterpå»'], 1, '«Vi spiste middag. Etterpå så vi en film.» Nå er det to hele setninger.', S.punktum),
  velg('Setninger', 'Hvor står punktumene riktig?', 'Det regnet, men dere gikk tur.', ['Selv om det regnet. Gikk vi tur.', 'Det regnet likevel. Gikk vi tur.', 'Det regnet. Likevel gikk vi tur.'], 2, 'Begge delene er hele setninger. «Selv om det regnet» og «Gikk vi tur» kan ikke stå alene slik.', S.punktum, S.leddsetninger),
  velg('Setninger', 'Hvilken av disse er en hel setning?', 'To av dem mangler noe.', ['Bussen var full.', 'Fordi bussen var full.', 'Bussen som var full.'], 0, 'De to andre får deg til å vente på resten: Hva skjedde fordi bussen var full?', S.leddsetninger),
  velg('Setninger', 'Hvilken setning er riktig?', '«Og» og «å» høres like ut.', ['Jeg prøver og lære mer.', 'Jeg prøver å lære mer.', 'Jeg prøver og å lære mer.'], 1, 'Vi skriver «å» foran det du prøver å gjøre: å lære, å lese, å skrive.', S.å_eller_og),
  skriv('Setninger', 'Del teksten i to setninger.', 'Kurset var gøy og vi lærte mye og læreren var flink.', 'Bytt ut ett «og» med punktum.', 'Kurset var gøy, og vi lærte mye. Læreren var flink.', 'Korte setninger er lettere å følge.', S.skriveråd, S.kommaregler),
  velg('Sammenheng', 'Hvilket ord viser at det var uventet?', 'Bussen var forsinket. ___ rakk jeg møtet.', ['Dessuten', 'Likevel', 'Dermed'], 1, '«Dessuten» legger bare til noe, og «dermed» viser en følge. «Likevel» viser at du rakk det selv om bussen var sen.', ord('likevel', 35184), ord('dermed', 9811), ord('dessuten', 9900)),
  velg('Sammenheng', 'Hvilket ord viser at det første er grunnen til det andre?', 'Han hadde glemt nøkkelen. ___ måtte han vente ute.', ['Dessuten', 'Likevel', 'Derfor'], 2, '«Dessuten» legger bare til noe nytt. «Derfor» viser at nøkkelen var grunnen.', ord('derfor', 9798), ord('dessuten', 9900), ord('likevel', 35184)),
  velg('Sammenheng', 'Hva viser at regnet ikke stoppet henne?', 'Hun gikk tur ___ det regnet.', ['selv om', 'fordi', 'før'], 0, '«Fordi» betyr at regnet var grunnen til turen, og «før» at det ikke hadde begynt. «Selv om» viser at hun gikk til tross for regnet.', ord('selv om', 50728), ord('fordi', 16057), ord('før', 114624)),
  velg('Sammenheng', 'Hvilket ord er riktig?', '___ jeg var ti år, flyttet vi til Bergen.', ['Når', 'Hvis', 'Da'], 2, 'Vi bruker «da» om noe som skjedde én gang før. «Når» passer til noe som skjer flere ganger, eller som ikke har skjedd ennå.', S.da_eller_når),
  skriv('Sammenheng', 'Gjør de to setningene til én.', 'Det regnet. Vi ble inne.', 'Prøv med «så» eller «fordi».', 'Det regnet, så vi ble inne.', '«Så» viser at regnet var grunnen.', ord('så', 114629)),
  nyanse('Tydelighet', 'Hvilken melding sier både hva du vil, og hvilken dag?', 'Du vil flytte et møte til torsdag.', ['Kan vi flytte møtet til en annen dag?', 'Kan vi flytte møtet til torsdag?', 'Torsdag passer veldig bra for meg.'], 1, 'Den første mangler dagen. Den siste sier ikke at du vil flytte møtet.', S.skriveråd),
  nyanse('Tydelighet', 'I hvilken setning er det helt klart at Kari er syk?', 'Kari og Anne snakker på telefonen.', ['Kari ringte Anne fordi hun var syk.', 'Da Kari ringte Anne, var hun syk.', 'Kari var syk, så hun ringte Anne.'], 2, 'I de to andre kan «hun» være både Kari og Anne.', S.henvisningsord),
  nyanse('Tydelighet', 'Hvilken melding sier både sted og klokkeslett?', 'Du skal møte en venn.', ['Vi sees utenfor kinoen klokka sju.', 'Vi sees utenfor kinoen i kveld.', 'Vi sees klokka sju, som vanlig.'], 0, '«I kveld» er ikke et klokkeslett, og «som vanlig» sier ikke hvor.', S.skriveråd),
  nyanse('Tydelighet', 'Hvilken setning sier hvem som skal gjøre jobben?', 'En rapport må sendes i dag.', ['Rapporten må sendes i dag.', 'Ola sender rapporten i dag.', 'Noen må sende rapporten i dag.'], 1, 'Når ingen er nevnt, tror alle at noen andre gjør det.', S.skriveråd),
  skriv('Tydelighet', 'Si det viktigste først.', 'Jeg har sjekket været, og det blir regn, så vi bør utsette turen.', 'Hva er det viktigste? Start med «Vi bør …».', 'Vi bør utsette turen, for det blir regn.', 'Da får leseren svaret først og grunnen etterpå.', S.skriveråd),
  velg('Komma', 'Hvor skal kommaet stå?', 'Når jeg kommer hjem lager jeg mat.', ['Etter «når»', 'Etter «hjem»', 'Etter «lager»'], 1, '«Når jeg kommer hjem» kan ikke stå alene. Da setter vi komma etter den delen.', S.kommaregler),
  velg('Komma', 'Hvilken setning har riktig komma?', 'Du har kjøpt tre ting.', ['Jeg kjøpte melk, brød, og ost.', 'Jeg kjøpte melk brød, og ost.', 'Jeg kjøpte melk, brød og ost.'], 2, 'Vi setter komma mellom ting i en liste, men ikke foran det siste «og».', S.kommaregler),
  velg('Komma', 'Hvilken setning er riktig?', 'Se nøye på kommaene.', ['Jeg tror at det blir regn.', 'Jeg tror, at det blir regn.', 'Jeg tror at, det blir regn.'], 0, '«At det blir regn» kan ikke stå alene. Når en slik del står sist, skal det vanligvis ikke være komma foran.', S.leddsetninger),
  velg('Komma', 'Setningen skal ha ett komma. Hvor?', 'Boka som ligger på bordet er min.', ['Etter «boka»', 'Etter «ligger»', 'Etter «bordet»'], 2, '«Som ligger på bordet» forteller hvilken bok det er. Kommaet viser hvor den delen slutter.', S.kommaregler),
  velg('Komma', 'I hvilken setning snakker du til Per?', 'Ett komma endrer hele meningen.', ['Skal vi hente Per?', 'Skal vi hente, Per?', 'Skal vi, hente Per?'], 1, 'Vi setter komma foran navnet på den vi snakker til. Uten komma er det Per som skal hentes.', S.kommaregler),
  skriv('Komma', 'Sett inn ett komma.', 'Jeg ville gå tur men det regnet.', 'Se etter «men».', 'Jeg ville gå tur, men det regnet.', 'Det skal alltid være komma foran «men» inne i en setning.', S.kommaregler)
];
const VAGUE = ['ting', 'bra', 'veldig', 'fint', 'noe', 'greier', 'masse', 'fikse'];
const FILLER = ['liksom', 'egentlig', 'faktisk', 'på en måte', 'kanskje', 'litt', 'altså', 'føler'];
const FORMAT = `# Skriveprofil

## Sammendrag
To til fire setninger om hvordan jeg uttrykker meg.

## Styrker
- En styrke
- En styrke til

## Svakheter
### Presisjon
Nivå: ujevn
Forklaring: Hva som svikter, i én eller to setninger.
Eksempel: Et ekte, kort sitat fra noe jeg har skrevet.
Bedre: Det samme sitatet, bedre formulert.

## Øvelser
### Presisjon | velg
Oppgave: Et spørsmål som sier hva svaret skal vise, slik at bare ett alternativ passer.
Setning: En setning som ligner på noe jeg kunne skrevet.
A: Første alternativ
B: Andre alternativ
C: Tredje alternativ
Riktig: B
Nesten: A
Forklaring: Hvorfor B er riktig, og hvorfor A og C ikke er det.
Kilde: skriveråd

### Presisjon | skriv
Oppgave: Hva jeg skal gjøre med setningen.
Setning: Setningen jeg skal skrive om.
Hint: En liten hjelp på veien.
Forslag: Et godt svar.
Forklaring: Hva som gjør svaret godt.
Kilde: Bokmålsordboka, «ordet»`;
