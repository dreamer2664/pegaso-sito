/* La linea Barletta-Spinazzola aprì nell'agosto del 1895. Il viaggio, Nicla, Carmine, Pina e Totò sono inventati. */
export default `
title: Inizio
---
Carmine: Primo giorno?
Nicla: Si vede?
Carmine: Hai salutato i respingenti.
Nicla: Sono educata.
Carmine: Due regole. In curva si rallenta, che la gente ha il caffè in mano. E ci si ferma al cartello, non dove capita.
-> E la terza regola?
    Carmine: Se vedi le pecore, fischia. Se non si spostano, hanno ragione loro.
-> E se arrivo in ritardo?
    Carmine: Il treno e l’orario si vogliono bene, ma abitano lontano. Ah, e se vedi le pecore, fischia.
===
title: Canne
---
Pina: Questo va a Minervino?
Carmine: Va dove vanno i binari, signora.
Pina: E la gallina paga?
Carmine: Se fa l’uovo, ridotto.
-> Come si chiama?
    Pina: Domenica. Perché di domenica non la mangiamo.
    Nicla: E gli altri giorni?
    Pina: Gli altri giorni aspettiamo la domenica. Va avanti così da tre anni.
-> È comoda, nel cesto?
    Pina: Lei sì. Sono io che faccio fatica.
===
title: Canosa
---
Totò: Questo treno arriva al mare?
Carmine: Viene dal mare. Hai sbagliato verso.
Totò: Allora salgo e aspetto che torni.
-> Il mare l’hai mai visto?
    Totò: Su una cartolina. Era fermo.
-> Vieni davanti con me.
    Nicla: Da qui si vede tutto due secondi prima degli altri.
    Totò: Anche le pecore?
    Nicla: Soprattutto le pecore.
===
title: Minervino
---
Pina: Io sono arrivata. Lei no.
Nicla: Signora, la gallina!
Pina: Le piace il finestrino. Me la riportate al ritorno.
Carmine: E il biglietto?
Pina: L’uovo è sul sedile. Con il ridotto siamo pari.
===
title: Spinazzola
---
Carmine: Capolinea. I binari sono finiti.
Nicla: E adesso?
Carmine: Adesso ti giri dall’altra parte e il treno per Spinazzola diventa il treno per Barletta.
Totò: Quindi adesso va al mare.
Carmine: Adesso sì.
Totò: Lo sapevo. Bastava restare seduti.
<<if $caffe > 70>>
Carmine: Ragazza, ho ancora il caffè. Tutto. In trent’anni non era mai arrivato a Spinazzola.
<<else>>
Carmine: Il caffè ce l’ho addosso. Però la giacca era già marrone.
<<endif>>
Nicla: Domani viene meglio.
Carmine: Domani è già in ritardo.
===
`;
