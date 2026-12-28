/* Gaia, Dario e i dieci lettori con l'aquilone sono inventati. La città è quella vera, presa dalla mappa. */
export default `
title: Inizio
---
<<fa tetto>>
Dario: La bici ha una gomma a terra. E mancano due minuti alle sei.
<<fa volti>>
Gaia: Sul sito usciamo in orario. Mi preoccupano le copie di carta.
Dario: Quante sono?
<<fa aquiloni>>
Gaia: Dieci. Chi la vuole ha alzato un aquilone. Guarda.
Dario: Il castello, la stazione, il faro. A piedi non ce la facciamo.
<<fa piega>>
Gaia: A piedi no.
Dario: Stai piegando la prima pagina.
Gaia: Un foglio piegato bene, e il vento fa il resto. Che cosa ci scriviamo sull’ala?
-> Buona lettura
    <<fa ala 0>>
    Dario: Gentile. Speriamo che lo sia anche il vento.
-> Torna a casa
    <<fa ala 1>>
    Dario: Lo dici all’aereo o a chi legge?
    Gaia: A tutti e due.
-> Viva Barletta
    <<fa ala 2>>
    Dario: Con tutta Barletta sotto, mi pare il minimo.
<<fa parapetto>>
Gaia: Passa vicino agli aquiloni. La copia scivola giù lungo il filo, fino a chi la aspetta.
===
title: Tutte
---
<<fa notte>>
Dario: Nemmeno un aquilone. Sono scesi tutti e dieci.
<<fa telefoni>>
Gaia: Guarda laggiù. Accendono i telefoni.
Dario: Ci salutano.
<<fa ritorno>>
Gaia: E lui è tornato. Sull’altra ala c’è scritto qualcosa.
Dario: Che cosa?
Gaia: A sabato.
===
title: Quasi
---
<<fa notte>>
Dario: Copie consegnate: {$copie}. Qualche aquilone è ancora su.
Gaia: Gli altri leggono già. Senti che silenzio.
Dario: La gomma l’ho riparata. Per quelli rimasti prendo la bici.
Gaia: Allora vengo anch’io. Tu pedali, io lancio.
===
title: Mezze
---
<<fa notte>>
Dario: Copie consegnate: {$copie}. Mezza città legge e mezza ci guarda male.
Gaia: Lassù il vento gira a vuoto. Fra i palazzi invece spinge.
Dario: Quindi più basso.
Gaia: Più basso e più veloce. Ho un altro foglio.
===
title: Poche
---
<<fa notte>>
Gaia: Gli aquiloni sono quasi tutti ancora in aria.
Dario: Vuol dire che ci aspettano.
Gaia: Allora ne pieghiamo un altro. Stavolta seguiamo le luci sui fili.
===
`;
