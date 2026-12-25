/* La leggenda di Eraclio come la racconta una nonna. Nina, la nonna e il capitano sono inventati; la trovata del pianto è quella della leggenda di Barletta. */
export default `
title: Inizio
---
Nina: Nonna, perché lo chiamano Eraclio?
Nonna: Perché si è sempre detto così. Chi sia davvero, nessuno lo sa con certezza.
Nina: È verde. Ed è fermissimo.
Nonna: Adesso. Una volta, dicono, scese di lì e camminò fino al mare.
-> Perché?
    Nonna: Perché arrivavano le navi dei Saraceni, e il porto dormiva.
-> Le statue non camminano.
    Nonna: Le statue no. Le leggende sì.
Nonna: C’era una bambina, si chiamava come te. Vide le vele dal molo e corse a svegliarlo.
<<fa molo>>
Nina: Eraclio! Svegliati! Le navi!
<<fa sveglia>>
Eraclio: Quante sono?
Nina: Troppe.
Eraclio: Allora mi bagno i piedi.
===
title: Nebbia
---
Nina: Se ne sono andate!
Eraclio: Torneranno. Con più vele e meno luna.
Nina: Però attento ai pescatori. Stanotte rientrano nella nebbia anche loro.
Eraclio: E come li riconosco?
Nina: Lanterna gialla, amici. Lanterna rossa, no.
Eraclio: Gialla, piano. Rossa, forte.
===
title: Flotta
---
Eraclio: Ho le ginocchia piene d’acqua.
Nina: Guarda laggiù. Stavolta è tutta la flotta.
-> Ce la fai?
    Eraclio: Sono di bronzo. Il bronzo non si stanca. Si ammacca.
-> Posso aiutarti?
    Eraclio: Conta le lanterne gialle. E se scivolo, non ridere.
Nina: Quella grande, in fondo, è l’ammiraglia.
Eraclio: Quella la voglio salutare di persona.
===
title: Riva
---
<<fa riva>>
Nina: L’ammiraglia si è solo fermata. E tu non stai più in piedi.
Eraclio: La forza è finita. Resta l’altra cosa.
Nina: Quale?
Eraclio: Fare il piccolo.
<<fa piange>>
Capitano: Ehi, tu! Gigante! Perché piangi?
<<jump Bugia>>
===
title: Bugia
---
-> Perché l’acqua è fredda.
    Capitano: È di bronzo e ha freddo. Remate, ragazzi: questo non sa mentire.
    <<fa avanti>>
    Eraclio: Aspetta. Non è per l’acqua.
    <<jump Bugia>>
-> Perché ho paura di voi.
    Capitano: Tu? Con quelle spalle? Non ci credo. Avanti!
    <<fa avanti>>
    Eraclio: Aspetta. Non è di voi che ho paura.
    <<jump Bugia>>
-> Perché a Barletta sono il più piccolo, e mi prendono tutti in giro.
    <<fa zitti>>
    Capitano: Il più… piccolo?
    Eraclio: Gli altri stanno arrivando. Loro sì che sono grandi.
    Capitano: Girate la barca.
    Capitano: Girate la barca!
    <<fa fuga>>
===
title: Fine
---
<<fa piazza>>
Nina: E poi?
Nonna: E poi tornò al suo posto. Da allora non si è più mosso.
Nina: Nonna.
<<fa piede>>
Nina: Ha un piede bagnato.
===
`;
