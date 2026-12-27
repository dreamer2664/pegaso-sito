/* Il Teatro Curci di Barletta fu inaugurato nel 1872. La serata, la commedia e i personaggi sono inventati. */
export default `
title: Inizio
---
Ettore: Quello lassù è l’occhio di bue. Pesa trenta chili e non perdona.
Dora: Che cosa devo fare?
Ettore: Seguire chi parla. Se lo perdi, per il pubblico smette di esistere.
Dora: E lui?
Ettore: Lui continua. Poi scende e me lo racconta per una settimana.
-> E se sbaglio?
    Ettore: Fai finta che fosse una scelta. Si chiama regia.
-> Perché si chiama così?
    Ettore: Perché è tondo, è grosso e guarda sempre dalla parte sbagliata.
Ettore: Il cerchio stretto vale doppio. Ma stretto e vuoto è una figuraccia doppia.
===
title: Secondo
---
Fulvio: Signorina della luce. Il mio profilo è il sinistro.
Dora: E il destro?
Fulvio: Il destro è per i documenti.
Lia: Se illumini lui mentre parlo io, ti mando la fattura.
Ettore: Sono in due, quindi guarda chi parla. Non chi si muove: Fulvio si muove sempre.
===
title: Terzo
---
Ettore: È saltata la corrente.
Dora: Tutta?
Ettore: Tutta, tranne la tua lampada, che ha la sua linea.
Dora: Quindi vedranno solo quello che illumino io.
Ettore: Benvenuta a teatro.
===
title: Fine
---
Ettore: Escono a prendere gli applausi. Hai ancora un colpo di luce.
Dora: Su chi?
Ettore: Di solito sul primo attore. Ma il di solito stasera è saltato con la corrente.
-> Su Fulvio.
    <<set $chi = "Fulvio">>
    Fulvio: Avete visto il sinistro?
    Dora: L’hanno visto tutti.
    Fulvio: Allora domani possiamo provare il destro.
-> Su Lia.
    <<set $chi = "Lia">>
    Lia: È la prima sera che vedo dove metto i piedi.
    Dora: E com’era?
    Lia: C’è una tavola che balla. Meglio di Fulvio.
-> Dietro la quinta, su chi cuce i costumi.
    <<set $chi = "Concetta">>
    Concetta: Spegnete, che ho gli spilli in bocca!
    Dora: Trentadue costumi, signora Concetta.
    Concetta: Trentatré. Uno era sbagliato.
    Ettore: Quarant’anni che lavora qui, e il pubblico non l’aveva mai vista.
Ettore: Adesso la lampada. Si spegne piano.
Dora: Perché piano?
Ettore: Perché la gente deve trovare la giacca.
===
`;
