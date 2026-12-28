/* La storia di «De Nittis». Attilio ed Emma sono inventati, come la sala. Le parole sono loro, non del pittore. */
export default `
title: Inizio
---
Emma: Nonno, è mezzanotte. Si chiude.
Attilio: Un altro giro. È il mio ultimo turno.
Emma: Trentun anni di notti in questa sala. Non ti sei mai stancato di guardarli?
Attilio: Da questa sedia si vede bene la porta. I quadri, così così.
<<fa vento>>
Emma: Il vento? Ma è tutto chiuso.
<<fa quadro>>
Attilio: Viene da lì. Da quelle signore al freddo.
<<fa rompe>>
Emma: Sono andati tutti in pezzi!
Attilio: No. È che li guardi dal posto sbagliato.
Attilio: Ogni quadro ha un punto solo da cui torna intero. È dove stava lui, con il pennello in mano.
Emma: E come lo trovo, quel punto?
Attilio: Girandoci intorno. La cornice vuota ti dice da che parte.
===
title: Meta
---
Attilio: Quattro. La sala ricomincia a respirare.
Emma: Da vicino sembra di poterci entrare.
Attilio: Io stavo là, vicino alla porta. Trentun anni sulla stessa sedia.
-> E non ti sei mai alzato?
    Attilio: Per i ladri, per i bambini e per i temporali. Per guardare i quadri, mai.
-> Era il tuo lavoro.
    Attilio: Il lavoro era che ci fossero ancora la mattina dopo. Guardarli era un’altra cosa.
Emma: Allora adesso vieni con me.
===
title: Finale
---
<<declare $uno = "">>
<<declare $due = "">>
<<declare $tre = "">>
<<declare $scelto = 0>>
<<declare $frase = "">>
<<declare $giuste = 0>>
Emma: Otto su otto. Sono tornati tutti.
Attilio: E io li ho visti da dove li vedeva lui. Ci ho messo trentun anni.
<<if $giuste >= 7>>
    Attilio: Tu invece in una notte ne sai più della guida.
<<endif>>
Emma: Ti sposto la sedia. Davanti a quale?
-> {$uno}
    <<set $scelto = 0>>
-> {$due}
    <<set $scelto = 1>>
-> {$tre}
    <<set $scelto = 2>>
<<fa siedi>>
Attilio: {$frase}
Emma: Resta quanto vuoi. Spengo io.
<<fa spegni>>
===
`;
