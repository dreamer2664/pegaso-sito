/* Marta e Gino sono inventati. Quello che Gino sa di Pietro Mennea è documentato (dati.json); la sfida con le macchine è un racconto di città, e qui resta un racconto.
   Mennea non parla mai: nessuna parola è attribuita a lui. */
export default `
title: Inizio
---
<<fa fermata>>
Marta: Perso. L’ultimo autobus.
<<fa volti>>
Gino: Ti ho vista arrivare. Corri bene. Però batti i piedi come se ce l’avessi con la strada.
Marta: Ce l’ho con l’autobus.
Gino: Qui si racconta di un ragazzo che di notte batteva le macchine. Cinquanta metri. Cinquecento lire a chi vinceva.
Marta: E tu c’eri?
Gino: A Barletta dicono tutti che c’erano.
<<fa auto>>
-> Su cinquanta metri una macchina parte appena.
    Gino: Questa anche meno. Ha più anni di te.
-> E chi era, questo ragazzo?
    <<fa cartello>>
    Gino: Leggi dove ti sei fermata.
    <<fa volti>>
Gino: Fino all’ultimo lampione. Se vinci tu, ti porto a casa io.
Marta: E se perdo?
Gino: Ti porto a casa lo stesso. Ma guido piano.
===
title: Vinta
---
<<fa arrivo>>
Gino: Il motore era freddo.
Marta: Anch’io.
<<jump Racconto>>
===
title: Persa
---
<<fa arrivo>>
Marta: Ha vinto la macchina.
Gino: In fondo sì. I primi metri erano tuoi, e quelli non te li toglie nessuno.
<<jump Racconto>>
===
title: Racconto
---
Gino: Quel ragazzo partiva piano, sai? Gli altri erano già lontani.
Marta: E allora come vinceva?
Gino: Alla fine. Gli altri rallentavano e lui no.
<<fa mare>>
Gino: Città del Messico, 12 settembre 1979. Duecento metri in diciannove secondi e settantadue.
Gino: Per quasi diciassette anni nessuno al mondo ha fatto meglio. In Europa, ancora nessuno.
<<fa volti>>
-> Com’era, quella pista?
    Gino: Io ero qui. Però la so a memoria.
-> Voglio provarci.
    Gino: Allora provaci.
<<fa occhi>>
Gino: Chiudi gli occhi. I blocchi, la corsia, uno stadio intero che si zittisce.
<<fa sogno>>
===
title: Oro
---
<<fa risveglio>>
Gino: Allora?
Marta: L’ho preso.
Gino: Con le dita sì. Con le gambe ci vuole una vita.
Marta: Domani comincio.
===
title: Vicina
---
<<fa risveglio>>
Marta: Ce l’avevo lì davanti.
Gino: È lì davanti a tutti dal 1979.
Marta: Domani ci riprovo.
Gino: Domani prendi l’autobus.
===
title: Lontana
---
<<fa risveglio>>
Marta: Quando sono arrivata lui si era già rivestito.
Gino: Però sei arrivata. Casa tua da che parte è?
Marta: Di là.
Gino: Sali. Guido piano.
===
`;
