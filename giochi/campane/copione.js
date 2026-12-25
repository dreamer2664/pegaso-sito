/* L'ultima mattina di un campanaro. Zi’ Mimì, Nina, le campane e il motore sono inventati; il campanile no. */
export default `
title: Inizio
---
Zi’ Mimì: I gradini li conto da cinquant’anni. Non sono mai diminuiti.
Nina: È vero che domani viene l’elettricista?
Zi’ Mimì: Domani. Mette un motore grande così e un telecomando.
-> È difficile suonarle?
    Zi’ Mimì: La grande pesa quanto un’automobile. Tu no. Quindi non la tiri: la convinci.
    Nina: E come?
    Zi’ Mimì: Aspetti che la corda scenda da sola. Tu ci metti solo un po’ di peso.
-> Ti dispiace?
    Zi’ Mimì: A me no. A loro sì, ma loro lo dicono più forte.
    Nina: Fammi provare.
    Zi’ Mimì: Quando la corda scende, tira. Quando sale, lasciala andare.
Zi’ Mimì: Comincia dalla grande. Una sola, per chi si deve svegliare.
===
title: Mezzogiorno
---
<<if $bene>>
Zi’ Mimì: Giù qualcuno ha aperto la finestra. Vuol dire che andava bene.
<<else>>
Zi’ Mimì: Giù qualcuno si è girato dall’altra parte. Succede anche a me.
<<endif>>
Nina: Adesso due insieme?
Zi’ Mimì: Due che non vanno mai allo stesso passo. Tu non metterle d’accordo: ascoltale una alla volta.
===
title: Festa
---
Nina: Tutte e quattro?
Zi’ Mimì: A distesa. Oggi è festa: anche chi dorme ha torto.
-> E se ne perdo una?
    Zi’ Mimì: La riprendi. In cinquant’anni non è mai caduto niente. Un piccione, una volta.
-> E tu che fai?
    Zi’ Mimì: Io mi appoggio al muro. È cinquant’anni che lo guardo e non mi ci sono mai appoggiato.
===
title: Fine
---
Nina: Le braccia non me le sento più.
Zi’ Mimì: Bene. Vuol dire che le sentono gli altri.
Nina: Allora domani il motore.
Zi’ Mimì: Domani. Però l’elettricista ha bisogno della chiave del campanile.
Nina: E chi ce l’ha?
Zi’ Mimì: Quale chiave?
===
`;
