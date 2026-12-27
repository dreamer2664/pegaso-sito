/* Nomi, famiglia e gelateria sono inventati. Lo struscio, a Barletta come in mezza Italia, è il passeggio del sabato sera. */
export default `
title: Inizio
---
Sabino: Tre palline. Per te?
Vito: Per mia nonna. Mi aspetta sulla panchina, in fondo al corso.
Sabino: È lunga, il sabato sera.
Vito: Lei lo struscio lo faceva tutti i sabati. Poi il ginocchio, l’inverno, e adesso arriva solo alla panchina.
-> E tu glielo porti.
    Vito: Lei guarda la gente e io le porto il gelato. È un accordo.
-> E le zie?
    Vito: Le zie sono il problema.
Sabino: Tieni il cono dritto. Se corri cade, se vai piano si scioglie.
Vito: E in mezzo?
Sabino: In mezzo c’è tutta Barletta.
===
title: Primo
---
<<if $gusti == 3>>
Nonna: Tre. Non mi aspettavo tre.
<<elseif $gusti > 0>>
Nonna: Erano tre?
Vito: Erano tre.
<<else>>
Nonna: Una cialda.
Vito: È croccante.
<<endif>>
Nonna: Siediti. Che si dice sul corso?
Vito: Che c’è troppa gente.
Nonna: Quello si diceva pure nel sessantadue.
===
title: Secondo
---
<<if $gusti == 3>>
Nonna: Cioccolato, mandorla e fragola. Tutto in ordine, come i figli del dentista.
<<elseif $gusti > 0>>
Nonna: Il cioccolato c’è. Gli altri li saluterò per strada.
<<else>>
Nonna: Il gusto cialda. Di nuovo.
<<endif>>
Vito: Nonna, perché non facciamo due passi?
Nonna: Il ginocchio dice di no.
-> E tu che dici?
    Nonna: Io dico che il ginocchio parla troppo.
-> Fino al lampione.
    Nonna: Quale lampione?
    Vito: Quello lì.
    Nonna: È vicino. Ci penso.
===
title: Terzo
---
Vito: La panchina è vuota.
Nonna: Sono qui, dietro di te.
Vito: Hai camminato?
Nonna: Tre lampioni. Li ho contati.
<<if $gusti > 0>>
Nonna: Il gelato lo finiamo camminando.
<<else>>
Nonna: Hai portato solo la cialda, e va bene così. Il gelato era una scusa.
Vito: Per chi?
Nonna: Per tutti e due.
<<endif>>
Vito: Dove andiamo?
Nonna: Avanti e indietro. È uno struscio, mica un viaggio.
===
`;
