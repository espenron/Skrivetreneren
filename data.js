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
  Variasjon: ['Fin tur i fint vær', 'Hyggelig tur i fint vær'],
  Fyllord: ['Jeg er liksom klar', 'Jeg er klar'],
  Setninger: ['Vi spiste og vi lo og vi gikk', 'Vi spiste og lo. Så gikk vi.'],
  Sammenheng: ['Det regnet. Vi ble inne.', 'Det regnet, så vi ble inne.'],
  Tydelighet: ['Har du tid en dag?', 'Kan vi møtes på fredag?'],
  Komma: ['Nå spiser vi bestemor', 'Nå spiser vi, bestemor']
};
const ERRORS = ['Komma'];
const exampleLabels = area => ERRORS.includes(area) ? ['Feil', 'Riktig'] : ['Greit', 'Bedre'];
const velg = (area, task, text, options, answer, why) => ({ area, type: 'velg', task, text, options, answer, why });
// Som velg, men de andre svarene er også riktig norsk. De skal aldri vises eller telle som feil.
const nyanse = (...a) => { const x = velg(...a); return { ...x, near: x.options.map((o, i) => i).filter(i => i !== x.answer) }; };
const skriv = (area, task, text, hint, suggestion, why) => ({ area, type: 'skriv', task, text, hint, suggestion, why });
// Krav til hver oppgave: sett inn alle alternativene. Bare ett skal kunne forsvares, og spørsmålet skal si hva svaret skal vise.
// De gale svarene skal likevel være fristende: ord som ligner, ord som ofte forveksles, eller vanlige skrivefeil.
const BANK = [
  nyanse('Presisjon', 'Hvilket ord betyr å si nei til noe?', 'Hun ___ tilbudet.', ['avslørte', 'avslo', 'avsluttet'], 1, '«Avslo» betyr å si nei. «Avslørte» betyr å røpe noe, og «avsluttet» betyr å gjøre seg ferdig.'),
  nyanse('Presisjon', 'Hvilket ord sier at hun er flink til å bruke lite penger?', 'Hun er ___.', ['gjerrig', 'blakk', 'sparsommelig'], 2, '«Sparsommelig» er positivt. «Gjerrig» betyr at hun ikke vil dele, og «blakk» at hun ikke har penger.'),
  nyanse('Presisjon', 'Hvilket ord betyr «ganske sikkert, men ikke helt»?', 'Det blir ___ regn i morgen.', ['sannsynligvis', 'muligens', 'garantert'], 0, '«Muligens» betyr bare kanskje, og «garantert» betyr helt sikkert. «Sannsynligvis» ligger imellom.'),
  nyanse('Presisjon', 'Hvilke ord sier at hun gikk stille for ikke å bli hørt?', 'Hun ___ ut av rommet.', ['skyndte seg', 'listet seg', 'slepte seg'], 1, '«Skyndte seg» handler om fart, og «slepte seg» om at hun var sliten. «Listet seg» betyr å gå stille.'),
  skriv('Presisjon', 'Bytt ut «ting» og «bra».', 'Vi gjorde mange ting, og det var bra.', 'Hva gjorde dere? Hvordan var det? Finn på noe selv.', 'Vi badet og grillet, og det var avslappende.', 'Nå ser leseren for seg hva som skjedde.'),
  velg('Variasjon', 'Hvilket ord betyr det samme som «ofte»?', 'Vi møtes ofte.', ['iblant', 'hyppig', 'sjelden'], 1, '«Hyppig» betyr ofte. «Iblant» betyr bare noen ganger.'),
  velg('Variasjon', 'Hvilket ord betyr det samme som «omtrent»?', 'Det kom omtrent femti gjester.', ['minst', 'nøyaktig', 'rundt'], 2, '«Rundt femti» kan være litt over eller litt under. «Minst femti» kan ikke være under.'),
  velg('Variasjon', 'Hvilket ord betyr det samme som «forsøkte»?', 'Hun forsøkte å åpne døra.', ['prøvde', 'klarte', 'greide'], 0, '«Klarte» og «greide» betyr at hun fikk det til. Det vet vi ikke når hun bare forsøkte.'),
  velg('Variasjon', 'Hva betyr det samme som «stort sett»?', 'Hun har stort sett rett.', ['alltid', 'av og til', 'som regel'], 2, '«Som regel» og «stort sett» betyr nesten alltid. «Av og til» er mye sjeldnere.'),
  skriv('Variasjon', 'Bruk «sa» bare én gang.', 'Hun sa ja, og han sa nei.', 'Du kan bruke «svarte» eller «ropte».', 'Hun sa ja, men han svarte nei.', 'Nå slipper leseren å se «sa» to ganger.'),
  velg('Fyllord', 'Hvilket ord kan du ta bort uten at meningen endres?', 'Vi må samarbeide sammen om oppgaven.', ['samarbeide', 'sammen', 'oppgaven'], 1, '«Samarbeide» betyr å jobbe sammen. Da trenger du ikke «sammen» i tillegg.'),
  velg('Fyllord', 'Hva kan du ta bort uten at meningen endres?', 'Pakken ble returnert tilbake til butikken.', ['returnert', 'til butikken', 'tilbake'], 2, '«Returnert» betyr sendt tilbake. Da sier du det samme to ganger.'),
  nyanse('Fyllord', 'Hvilken setning viser at du er helt sikker?', 'Dere snakker om hva dere bør gjøre.', ['Vi bør nok vente.', 'Vi bør vente.', 'Vi bør vel vente.'], 1, 'Små ord som «nok» og «vel» får deg til å virke litt usikker.'),
  nyanse('Fyllord', 'Hvilken setning sier det samme to ganger?', 'Se etter et ord som ikke trengs.', ['Vi fikk en gratis gave.', 'Vi fikk en uventet gave.', 'Vi fikk en dyr gave.'], 0, 'En gave er alltid gratis for den som får den. Da holder det med «gave».'),
  skriv('Fyllord', 'Gjør setningen kortere.', 'Jeg tror liksom at vi egentlig trenger mer tid.', 'Ta bort «liksom» og «egentlig».', 'Jeg tror vi trenger mer tid.', 'Færre ord gjør meningen tydeligere.'),
  velg('Setninger', 'Hvor mangler det et punktum?', 'Vi spiste middag etterpå så vi en film.', ['Etter «spiste»', 'Etter «middag»', 'Etter «etterpå»'], 1, '«Vi spiste middag. Etterpå så vi en film.» Nå er det to hele setninger.'),
  velg('Setninger', 'Hvor står punktumene riktig?', 'Det regnet, men dere gikk tur.', ['Selv om det regnet. Gikk vi tur.', 'Det regnet likevel. Gikk vi tur.', 'Det regnet. Likevel gikk vi tur.'], 2, 'Begge delene er hele setninger. «Selv om det regnet» og «Gikk vi tur» kan ikke stå alene slik.'),
  velg('Setninger', 'Hvilken av disse er en hel setning?', 'To av dem mangler noe.', ['Bussen var full.', 'Fordi bussen var full.', 'Bussen som var full.'], 0, 'De to andre får deg til å vente på resten: Hva skjedde fordi bussen var full?'),
  velg('Setninger', 'Hvilken setning er riktig?', '«Og» og «å» høres like ut.', ['Jeg prøver og lære mer.', 'Jeg prøver å lære mer.', 'Jeg prøver og å lære mer.'], 1, 'Vi skriver «å» foran det du prøver å gjøre: å lære, å lese, å skrive.'),
  skriv('Setninger', 'Del teksten i to setninger.', 'Kurset var gøy og vi lærte mye og læreren var flink.', 'Bytt ut ett «og» med punktum.', 'Kurset var gøy, og vi lærte mye. Læreren var flink.', 'Korte setninger er lettere å følge.'),
  velg('Sammenheng', 'Hvilket ord viser at det var uventet?', 'Bussen var forsinket. ___ rakk jeg møtet.', ['Derfor', 'Likevel', 'Dermed'], 1, '«Derfor» og «dermed» betyr at bussen var grunnen til at du rakk det. «Likevel» viser at det var uventet.'),
  velg('Sammenheng', 'Hvilket ord viser at det første er grunnen til det andre?', 'Han hadde glemt nøkkelen. ___ måtte han vente ute.', ['Dessuten', 'Likevel', 'Derfor'], 2, '«Dessuten» legger bare til noe nytt. «Derfor» viser at nøkkelen var grunnen.'),
  velg('Sammenheng', 'Hva viser at regnet ikke stoppet henne?', 'Hun gikk tur ___ det regnet.', ['selv om', 'fordi', 'før'], 0, '«Fordi» betyr at regnet var grunnen til turen, og «før» at det ikke hadde begynt. «Selv om» viser at hun gikk til tross for regnet.'),
  velg('Sammenheng', 'Hvilket ord er riktig?', '___ jeg var ti år, flyttet vi til Bergen.', ['Når', 'Hvis', 'Da'], 2, 'Vi bruker «da» om noe som skjedde én gang før. «Når» passer til noe som skjer flere ganger, eller som ikke har skjedd ennå.'),
  skriv('Sammenheng', 'Gjør de to setningene til én.', 'Det regnet. Vi ble inne.', 'Prøv med «så» eller «fordi».', 'Det regnet, så vi ble inne.', '«Så» viser at regnet var grunnen.'),
  nyanse('Tydelighet', 'Hvilken melding sier både hva du vil, og hvilken dag?', 'Du vil flytte et møte til torsdag.', ['Kan vi flytte møtet til en annen dag?', 'Kan vi flytte møtet til torsdag?', 'Torsdag passer veldig bra for meg.'], 1, 'Den første mangler dagen. Den siste sier ikke at du vil flytte møtet.'),
  nyanse('Tydelighet', 'I hvilken setning er det helt klart at Kari er syk?', 'Kari og Anne snakker på telefonen.', ['Kari ringte Anne fordi hun var syk.', 'Da Kari ringte Anne, var hun syk.', 'Kari var syk, så hun ringte Anne.'], 2, 'I de to andre kan «hun» være både Kari og Anne.'),
  nyanse('Tydelighet', 'Hvilken melding sier både sted og klokkeslett?', 'Du skal møte en venn.', ['Vi sees utenfor kinoen klokka sju.', 'Vi sees utenfor kinoen i kveld.', 'Vi sees klokka sju, som vanlig.'], 0, '«I kveld» er ikke et klokkeslett, og «som vanlig» sier ikke hvor.'),
  nyanse('Tydelighet', 'Hvilken setning sier hvem som skal gjøre jobben?', 'En rapport må sendes i dag.', ['Rapporten må sendes i dag.', 'Ola sender rapporten i dag.', 'Noen må sende rapporten i dag.'], 1, 'Når ingen er nevnt, tror alle at noen andre gjør det.'),
  skriv('Tydelighet', 'Si det viktigste først.', 'Jeg har sjekket været, og det blir regn, så vi bør utsette turen.', 'Hva er det viktigste? Start med «Vi bør …».', 'Vi bør utsette turen, for det blir regn.', 'Da får leseren svaret først og grunnen etterpå.'),
  velg('Komma', 'Hvor skal kommaet stå?', 'Når jeg kommer hjem lager jeg mat.', ['Etter «når»', 'Etter «hjem»', 'Etter «lager»'], 1, '«Når jeg kommer hjem» kan ikke stå alene. Da setter vi komma etter den delen.'),
  velg('Komma', 'Hvilken setning har riktig komma?', 'Du har kjøpt tre ting.', ['Jeg kjøpte melk, brød, og ost.', 'Jeg kjøpte melk brød, og ost.', 'Jeg kjøpte melk, brød og ost.'], 2, 'Vi setter komma mellom ting i en liste, men ikke foran det siste «og».'),
  velg('Komma', 'Hvilken setning er riktig?', 'Se nøye på kommaene.', ['Jeg tror at det blir regn.', 'Jeg tror, at det blir regn.', 'Jeg tror at, det blir regn.'], 0, 'Her skal det ikke være komma. Vi setter ikke komma foran «at» i slike setninger.'),
  velg('Komma', 'Setningen skal ha ett komma. Hvor?', 'Boka som ligger på bordet er min.', ['Etter «boka»', 'Etter «ligger»', 'Etter «bordet»'], 2, '«Som ligger på bordet» forteller hvilken bok det er. Kommaet viser hvor den delen slutter.'),
  velg('Komma', 'I hvilken setning snakker du til Per?', 'Ett komma endrer hele meningen.', ['Skal vi hente Per?', 'Skal vi hente, Per?', 'Skal vi, hente Per?'], 1, 'Vi setter komma foran navnet på den vi snakker til. Uten komma er det Per som skal hentes.'),
  skriv('Komma', 'Sett inn ett komma.', 'Jeg ville gå tur men det regnet.', 'Se etter «men».', 'Jeg ville gå tur, men det regnet.', 'Det skal alltid være komma foran «men» inne i en setning.')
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

### Presisjon | skriv
Oppgave: Hva jeg skal gjøre med setningen.
Setning: Setningen jeg skal skrive om.
Hint: En liten hjelp på veien.
Forslag: Et godt svar.
Forklaring: Hva som gjør svaret godt.`;
