/* Le saline di Margherita di Savoia si chiamarono «Saline di Barletta» fino al 1879. Savino e Dalila sono inventati. */
export default `
title: Inizio
---
Savino: Ferma lì. Stai camminando su quello che domani metti nella pasta.
Dalila: Scusi. Devo contare i fenicotteri. Quanti ce ne sono?
Savino: Dipende. Se ti muovi, nessuno.
Dalila: Ne avevo contati quarantuno. Poi uno si è spostato.
-> Come si fa il sale?
    Savino: Si prende il mare e si aspetta. Il difficile è sapere quando smettere di aspettare.
-> Perché l’acqua è rosa?
    Savino: C’è un’alga che sta bene dove tutti gli altri stanno male. Come mio cognato.
Savino: Il mare passa da una vasca all’altra e ogni vasca lo asciuga un po’. Quando è pronta, apri. Prima è acqua. Dopo è crosta.
Dalila: E perché devo aprire io?
Savino: Perché i fenicotteri vengono da chi ha altro da fare.
===
title: Vento
---
Savino: Maestrale. Oggi l’acqua ha fretta.
Dalila: Ieri ha detto che non bisogna averne.
Savino: Noi no. L’acqua fa come vuole, è più grande.
===
title: Nuvole
---
Dalila: Quella nuvola viene qui?
Savino: No.
<<aspetta 900>>
Savino: Sì.
Dalila: E che cosa succede?
Savino: Dove piove, l’acqua torna indietro. Apri prima che arrivi, o ricominci ad aspettare.
===
title: Fine
---
Dalila: Fenicotteri: {$uccelli}.
<<if $uccelli >= 40>>
Savino: Sicura?
Dalila: Sicura. Nessuno si è mosso.
Savino: Si è mosso quello dietro.
<<else>>
Savino: Scrivi «circa».
Dalila: Nella scienza non si scrive «circa».
Savino: Nel sale sì. Si chiama «quanto basta».
<<endif>>
<<if $sale >= 60>>
Dalila: E quel mucchio?
Savino: Tre giorni fa era una spiaggia piena di gente.
<<else>>
Dalila: Il mucchio è un po’ basso.
Savino: Il mare ne ha ancora. Non si offende se riprovi.
<<endif>>
Savino: Tieni, questo è tuo. Non versarlo, che porta male.
Dalila: È superstizione.
Savino: È contabilità.
===
`;
