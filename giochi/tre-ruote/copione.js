/* Una mattina di festa sulla Regina. Nonno Cenzo e Rita sono inventati, e anche la tre ruote. */
export default `
title: Inizio
---
Nonno Cenzo: Questa è la Regina. Quarant’anni, mai una multa.
Rita: E la freccia di sinistra?
Nonno Cenzo: Quella è il braccio.
-> Perché oggi guido io?
    Nonno Cenzo: Perché il dottore dice che devo riposare gli occhi.
    Rita: Il dottore dice che devi mettere gli occhiali.
    Nonno Cenzo: È la stessa cosa, detta male.
-> Che cosa portiamo?
    Nonno Cenzo: Le angurie al mercato, la torta degli sposi alla cattedrale, la banda al porto.
    Rita: La banda intera?
    Nonno Cenzo: Solo gli strumenti. I musicisti vanno a piedi, così si scaldano.
Nonno Cenzo: Sui dossi si passa piano. Le buche si evitano. Le chianche si perdonano.
===
title: Mercato
---
<<if $salvi >= 11>>
Nonno Cenzo: Undici su undici. Adesso non montarti la testa, che sale la torta.
<<elseif $salvi >= 7>>
Nonno Cenzo: {$salvi} su undici. Le altre se l’è comprate la strada.
<<else>>
Nonno Cenzo: {$salvi} su undici. Oggi il quartiere mangia anguria gratis.
<<endif>>
Rita: Tre piani di torta. Chi si sposa?
Nonno Cenzo: La figlia del fornaio. L’ha fatta lui, piangendo. È già salata abbastanza: niente buche.
===
title: Cattedrale
---
<<if $torta >= 3>>
Rita: Tre piani su tre.
Nonno Cenzo: Il fornaio ha ricominciato a piangere. Andiamo, prima che si metta a ringraziare.
<<else>>
Rita: È arrivata un po’ più bassa.
Nonno Cenzo: Gli sposi hanno detto che è moderna.
<<endif>>
Nonno Cenzo: Adesso gli strumenti. La grancassa è più vecchia di me: tienila in piedi.
-> Suonavi anche tu?
    Nonno Cenzo: I piatti. Due colpi a marcia. Il resto del tempo guardavo tua nonna al balcone.
-> Perché si chiama Regina?
    Nonno Cenzo: Perché quando passa lei si fermano tutti. Soprattutto quelli dietro.
===
title: Porto
---
Rita: Spento. Siamo arrivati.
Nonno Cenzo: Senti? Stanno accordando.
Rita: Allora, come sono andata?
Nonno Cenzo: Domani ti faccio vedere la freccia di destra.
Rita: C’è?
Nonno Cenzo: È l’altro braccio.
===
`;
