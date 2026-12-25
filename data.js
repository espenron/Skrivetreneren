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
// Kort eksempel som vises under hver kategori: først slik, så bedre.
const EXAMPLES = {
  Presisjon: ['Kjøttet var bra', 'Kjøttet var mørt'],
  Variasjon: ['Fin tur i fint vær', 'Hyggelig tur i fint vær'],
  Fyllord: ['Jeg er liksom klar', 'Jeg er klar'],
  Setninger: ['Vi spiste og vi lo og vi gikk', 'Vi spiste og lo. Så gikk vi.'],
  Sammenheng: ['Det regnet. Vi ble inne.', 'Det regnet, så vi ble inne.'],
  Tydelighet: ['Har du tid en dag?', 'Kan vi møtes på fredag?'],
  Komma: ['Nå spiser vi bestemor', 'Nå spiser vi, bestemor']
};
const velg = (area, task, text, options, answer, why) => ({ area, type: 'velg', task, text, options, answer, why });
const skriv = (area, task, text, hint, suggestion, why) => ({ area, type: 'skriv', task, text, hint, suggestion, why });
// Krav til hver oppgave: sett inn alle alternativene. Bare ett skal kunne forsvares, og spørsmålet skal si hva svaret skal vise.
const BANK = [
  velg('Presisjon', 'Hvilket ord forteller at kjøttet var lett å tygge?', 'Kjøttet var ___.', ['godt', 'mørt', 'fint'], 1, '«Mørt» betyr at det er lett å tygge. «Godt» og «fint» sier bare at du likte det.'),
  velg('Presisjon', 'Hvilket ord viser at hun hadde det travelt?', 'Hun ___ til bussen.', ['dro', 'gikk', 'løp'], 2, '«Løp» viser farten. «Dro» og «gikk» er riktige ord, men de sier ikke at hun hadde det travelt.'),
  skriv('Presisjon', 'Bytt ut «ting» og «bra».', 'Vi gjorde mange ting, og det var bra.', 'Hva gjorde dere? Hvordan var det? Finn på noe selv.', 'Vi badet og grillet, og det var avslappende.', 'Nå ser leseren for seg hva som skjedde.'),
  velg('Variasjon', 'Hvilket ord betyr omtrent det samme som «fin» her?', 'Det var en fin tur i fint vær.', ['hyggelig', 'rask', 'dyr'], 0, '«En hyggelig tur i fint vær» sier omtrent det samme uten å gjenta «fin».'),
  velg('Variasjon', 'Hvilket ord betyr det samme som «begynte»?', 'Filmen begynte klokka åtte.', ['sluttet', 'varte', 'startet'], 2, '«Startet» og «begynte» betyr det samme her. Da kan du veksle mellom dem.'),
  skriv('Variasjon', 'Bruk «sa» bare én gang.', 'Hun sa ja, og han sa nei.', 'Du kan bruke «svarte» eller «ropte».', 'Hun sa ja, men han svarte nei.', 'Nå slipper leseren å se «sa» to ganger.'),
  velg('Fyllord', 'Hvilket ord kan du ta bort uten at meningen endres?', 'Vi må samarbeide sammen om oppgaven.', ['samarbeide', 'sammen', 'oppgaven'], 1, '«Samarbeide» betyr å jobbe sammen. Da trenger du ikke «sammen» i tillegg.'),
  velg('Fyllord', 'Hvilken setning viser at du er sikker?', 'Du er sikker på at dere bør vente.', ['Jeg føler liksom at vi kanskje bør vente.', 'Vi bør vente.', 'Vi bør kanskje vente litt, på en måte.'], 1, '«Føler», «kanskje» og «på en måte» får deg til å virke usikker.'),
  skriv('Fyllord', 'Gjør setningen kortere.', 'Jeg tror liksom at vi egentlig trenger mer tid.', 'Ta bort «liksom» og «egentlig».', 'Jeg tror vi trenger mer tid.', 'Færre ord gjør meningen tydeligere.'),
  velg('Setninger', 'Hvor mangler det et punktum?', 'Vi spiste middag etterpå så vi en film.', ['Etter «spiste»', 'Etter «middag»', 'Etter «etterpå»'], 1, '«Vi spiste middag. Etterpå så vi en film.» Nå er det to hele setninger.'),
  velg('Setninger', 'Hvor står punktumene riktig?', 'Du var sliten og la deg.', ['Fordi jeg var sliten. La jeg meg.', 'Jeg var sliten derfor. La jeg meg.', 'Jeg var sliten. Derfor la jeg meg.'], 2, 'Begge delene er hele setninger. «Fordi jeg var sliten» kan ikke stå alene.'),
  skriv('Setninger', 'Del teksten i to setninger.', 'Kurset var gøy og vi lærte mye og læreren var flink.', 'Bytt ut ett «og» med punktum.', 'Kurset var gøy, og vi lærte mye. Læreren var flink.', 'Korte setninger er lettere å følge.'),
  velg('Sammenheng', 'Hvilket ord passer?', 'Bussen kom ikke. ___ kom jeg for sent.', ['Derfor', 'Men', 'Fordi'], 0, '«Derfor» viser at det første førte til det andre. «Men kom jeg» og «Fordi kom jeg» er ikke riktig norsk.'),
  velg('Sammenheng', 'Hvilket ord passer?', 'Jeg var trett, ___ jeg dro likevel på trening.', ['fordi', 'men', 'eller'], 1, '«Likevel» viser at det andre er uventet. Da passer «men».'),
  skriv('Sammenheng', 'Gjør de to setningene til én.', 'Det regnet. Vi ble inne.', 'Prøv med «så» eller «fordi».', 'Det regnet, så vi ble inne.', '«Så» viser at regnet var grunnen.'),
  velg('Tydelighet', 'Hvilken start sier med en gang hva du vil?', 'Du skriver en melding fordi du vil flytte et møte.', ['Det har vært en travel uke.', 'Kan vi flytte møtet til torsdag?', 'Jeg så på kalenderen min.'], 1, 'Den andre vet med en gang hva du spør om.'),
  velg('Tydelighet', 'Hvilken melding sier både hva du trenger, og når?', 'Du skal flytte på lørdag og trenger hjelp.', ['Hva gjør du i helgen?', 'Det er mye å gjøre her.', 'Kan du hjelpe meg med å flytte på lørdag?'], 2, 'De andre meldingene sier ikke at du trenger hjelp til å flytte.'),
  skriv('Tydelighet', 'Si det viktigste først.', 'Jeg har sjekket været, og det blir regn, så vi bør utsette turen.', 'Hva er det viktigste? Start med «Vi bør …».', 'Vi bør utsette turen, for det blir regn.', 'Da får leseren svaret først og grunnen etterpå.'),
  velg('Komma', 'Hvor skal kommaet stå?', 'Når jeg kommer hjem lager jeg mat.', ['Etter «når»', 'Etter «hjem»', 'Etter «lager»'], 1, '«Når jeg kommer hjem» kan ikke stå alene. Da setter vi komma etter den delen.'),
  velg('Komma', 'Hvilken setning er riktig?', 'Du har kjøpt tre ting.', ['Jeg kjøpte melk brød, og ost.', 'Jeg kjøpte, melk, brød og ost.', 'Jeg kjøpte melk, brød og ost.'], 2, 'Vi setter komma mellom ting i en liste, men ikke foran det siste «og».'),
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
Forklaring: Hvorfor B er riktig, og hvorfor A og C ikke er det.

### Presisjon | skriv
Oppgave: Hva jeg skal gjøre med setningen.
Setning: Setningen jeg skal skrive om.
Hint: En liten hjelp på veien.
Forslag: Et godt svar.
Forklaring: Hva som gjør svaret godt.`;
