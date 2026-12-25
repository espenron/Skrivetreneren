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
  Presisjon: ['Maten var bra', 'Maten var saftig'],
  Variasjon: ['Fin tur i fint vær', 'Hyggelig tur i fint vær'],
  Fyllord: ['Jeg er liksom klar', 'Jeg er klar'],
  Setninger: ['Vi spiste og vi lo og vi gikk', 'Vi spiste og lo. Så gikk vi.'],
  Sammenheng: ['Det regnet. Vi ble inne.', 'Det regnet, så vi ble inne.'],
  Tydelighet: ['Har du tid en dag?', 'Kan vi møtes på fredag?'],
  Komma: ['Nå spiser vi bestemor', 'Nå spiser vi, bestemor']
};
const velg = (area, task, text, options, answer, why) => ({ area, type: 'velg', task, text, options, answer, why });
const skriv = (area, task, text, hint, suggestion, why) => ({ area, type: 'skriv', task, text, hint, suggestion, why });
const BANK = [
  velg('Presisjon', 'Hvilket ord sier mest?', 'Maten var ___.', ['bra', 'saftig', 'grei'], 1, '«Saftig» forteller hvordan maten var. «Bra» og «grei» kan bety hva som helst.'),
  velg('Presisjon', 'Hvilket ord sier mest?', 'Hun ___ hjem fordi hun var sen.', ['dro', 'gikk', 'løp'], 2, '«Løp» viser at hun hadde det travelt.'),
  skriv('Presisjon', 'Bytt ut «ting» og «bra».', 'Vi gjorde mange ting, og det var bra.', 'Hva gjorde dere? Hvordan var det? Finn på noe selv.', 'Vi badet og grillet, og det var avslappende.', 'Nå ser leseren for seg hva som skjedde.'),
  velg('Variasjon', 'Hvilket ord kan du bruke i stedet for «fin»?', 'Det var en fin tur i fint vær.', ['hyggelig', 'rask', 'dyr'], 0, '«En hyggelig tur i fint vær» sier det samme uten å gjenta «fin».'),
  velg('Variasjon', 'Hvilket ord betyr nesten det samme som «viktig»?', 'Søvn er viktig for helsen.', ['morsomt', 'vanskelig', 'nødvendig'], 2, '«Nødvendig» er litt sterkere enn «viktig».'),
  skriv('Variasjon', 'Bruk «sa» bare én gang.', 'Hun sa ja, og han sa nei.', 'Du kan bruke «svarte», «mente» eller «ropte».', 'Hun sa ja, men han svarte nei.', 'Et nytt ord gjør setningen mer levende.'),
  velg('Fyllord', 'Hvilket ord kan du ta bort?', 'Jeg er egentlig ferdig med oppgaven.', ['ferdig', 'egentlig', 'oppgaven'], 1, 'Setningen betyr det samme uten «egentlig».'),
  velg('Fyllord', 'Hvilken setning er klarest?', 'Du vil vente.', ['Jeg føler liksom at vi kanskje bør vente.', 'Vi bør vente.', 'Vi bør kanskje vente litt, på en måte.'], 1, 'Kort og klart. Alle skjønner hva du mener.'),
  skriv('Fyllord', 'Gjør setningen kortere.', 'Jeg tror liksom at vi egentlig trenger litt mer tid.', 'Ta bort «liksom», «egentlig» og «litt».', 'Jeg tror vi trenger mer tid.', 'Færre ord gjør meningen tydeligere.'),
  velg('Setninger', 'Hvor passer det best med punktum?', 'Vi spiste middag så så vi en film.', ['Etter «spiste»', 'Etter «middag»', 'Etter «vi»'], 1, '«Vi spiste middag. Så så vi en film.» Nå er det to klare setninger.'),
  velg('Setninger', 'Hvilken tekst er lettest å lese?', 'Du kom hjem og var sliten.', ['Jeg kom hjem og var sliten og la meg og sov.', 'Hjem kom jeg, sliten var jeg.', 'Jeg var sliten da jeg kom hjem, så jeg la meg.'], 2, 'Den viser hva som skjedde, og hvorfor.'),
  skriv('Setninger', 'Del teksten i to setninger.', 'Kurset var gøy og vi lærte mye og læreren var flink.', 'Sett punktum der du ville trukket pusten.', 'Kurset var gøy, og vi lærte mye. Læreren var flink.', 'Korte setninger er lettere å følge.'),
  velg('Sammenheng', 'Hvilket ord passer?', 'Bussen kom ikke. ___ kom jeg for sent.', ['Derfor', 'Men', 'Først'], 0, '«Derfor» viser at det første førte til det andre.'),
  velg('Sammenheng', 'Hvilket ord passer?', 'Jeg var trett, ___ jeg gikk på trening.', ['fordi', 'men', 'eller'], 1, '«Men» viser at det andre er litt uventet.'),
  skriv('Sammenheng', 'Gjør de to setningene til én.', 'Det regnet. Vi ble inne.', 'Prøv med «så» eller «fordi».', 'Det regnet, så vi ble inne.', '«Så» viser hvorfor dere ble inne.'),
  velg('Tydelighet', 'Du vil flytte et møte. Hva skriver du først?', 'Velg den beste starten på meldingen.', ['Det har vært en travel uke.', 'Kan vi flytte møtet til torsdag?', 'Jeg så på kalenderen min.'], 1, 'Den andre vet med en gang hva du spør om.'),
  velg('Tydelighet', 'Du trenger hjelp på lørdag. Hva er tydeligst?', 'Velg den beste meldingen.', ['Hva gjør du i helgen?', 'Det er mye å gjøre her.', 'Kan du hjelpe meg å flytte på lørdag?'], 2, 'Den sier hva du trenger, og når.'),
  skriv('Tydelighet', 'Si det viktigste først.', 'Jeg har sjekket været, og det blir regn, så vi bør utsette turen.', 'Hva er det viktigste? Start med «Vi bør …».', 'Vi bør utsette turen, for det blir regn.', 'Da får leseren svaret først og grunnen etterpå.'),
  velg('Komma', 'Hvor skal kommaet stå?', 'Når jeg kommer hjem lager jeg mat.', ['Etter «når»', 'Etter «hjem»', 'Etter «lager»'], 1, '«Når jeg kommer hjem» kan ikke stå alene. Da setter vi komma etter den delen.'),
  velg('Komma', 'Hvilken setning er riktig?', 'Du har kjøpt tre ting.', ['Jeg kjøpte melk brød, og ost.', 'Jeg kjøpte, melk, brød og ost.', 'Jeg kjøpte melk, brød og ost.'], 2, 'Vi setter komma mellom ting i en liste, men ikke foran det siste «og».'),
  skriv('Komma', 'Sett inn ett komma.', 'Jeg ville gå tur men det regnet.', 'Se etter «men».', 'Jeg ville gå tur, men det regnet.', 'Vi setter komma foran «men» når det kommer en ny setning etterpå.')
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
Oppgave: Hvilket ord er mest presist?
Setning: En setning som ligner på noe jeg kunne skrevet.
A: Første alternativ
B: Andre alternativ
C: Tredje alternativ
Riktig: B
Forklaring: Hvorfor B er best.

### Presisjon | skriv
Oppgave: Hva jeg skal gjøre med setningen.
Setning: Setningen jeg skal skrive om.
Hint: En liten hjelp på veien.
Forslag: Et godt svar.
Forklaring: Hva som gjør svaret godt.`;
