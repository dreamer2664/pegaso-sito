/* Barletta, notte del 15 gennaio 1503. L'offesa a tavola e la sfida che ne nacque sono storia; Betta, Meo, i quattro ospiti e il furto sono inventati. */
export default `
title: Inizio
---
Meo: Piano con quella scopa. I cavalieri hanno appena finito di offendersi.
Betta: Per che cosa?
Meo: Un francese ha detto che gli italiani non sanno combattere. L’ha detto qui, con il mio vino in mano.
Betta: E adesso?
Meo: Adesso tredici contro tredici. La sfida è scritta in una lettera, e la lettera doveva partire all’alba.
Betta: Doveva?
Meo: Era sulla mensola. Non c’è più. La porta l’ho chiusa io: chi l’ha presa è ancora qui dentro.
-> Perché non li perquisisci?
    Meo: Un frate, un soldato, un mercante e una che canta. Domani uno si lamenta con il vescovo, uno con il capitano, uno del prezzo. E l’ultima in rima.
-> E se non la troviamo?
    Meo: Allora diranno che avevamo paura. Loro ripartono. Io qui ci devo vivere.
Meo: La candela ha otto tacche. Guarda, chiedi, e poi dimmi un nome solo.
===
title: Mensola
---
Betta: La lettera stava lassù, sotto il boccale.
<<if $alto>>
Betta: Lo sgabello è al suo posto, con la polvere sopra. Chi l’ha presa ci arrivava da terra.
<<else>>
Betta: Lo sgabello è finito sotto la mensola. Chi l’ha presa da terra non ci arrivava.
<<endif>>
===
title: Candela
---
Betta: Qualcuno ha appoggiato una candela qui per cercare.
<<if $mancino>>
Betta: La cera è colata a destra. Reggeva la candela con la destra e frugava con l’altra. Con quella buona.
Betta: È mancino.
<<else>>
Betta: La cera è colata a sinistra. Reggeva la candela con la sinistra e frugava con la destra.
<<endif>>
===
title: Pavimento
---
<<if $bagnato>>
Betta: Impronte di acqua, dalla porta al banco. Chi l’ha presa veniva da fuori.
<<else>>
Betta: Dalla porta al banco è asciutto. Chi l’ha presa era qui da prima della pioggia.
<<endif>>
===
title: Frate
---
Fra’ Taddeo: Figliola. Se cerchi un peccato, stasera c’è molta scelta.
-> Da quando siete qui, padre? <<if not $piedi>>
    <<set $fatto = "piedi">>
    Fra’ Taddeo: Da prima della pioggia. Ho i sandali asciutti. L’anima un po’ meno.
    Betta: Avete sentito l’offesa?
    Fra’ Taddeo: Ho sentito ventisei uomini contenti di avere un motivo.
-> Vi verso ancora? <<if not $mano>>
    <<set $fatto = "mano">>
    Fra’ Taddeo: Mezzo bicchiere. Mezzo di quelli grandi.
    Betta: Bevete con la sinistra.
    Fra’ Taddeo: Da piccolo me la legavano dietro la schiena. Ho imparato a sciogliere i nodi.
-> Niente, padre. Buona notte.
    Fra’ Taddeo: Speriamo.
===
title: Soldato
---
Ferrante: Se cerchi un cavaliere, sono andati via. Se cerchi uno che resta, eccomi.
-> Da quando sei qui? <<if not $piedi>>
    <<set $fatto = "piedi">>
    Ferrante: Da adesso. Ero di guardia sotto l’acqua. Se strizzo il mantello ci fai il bucato.
    Betta: Tu sei fra i tredici?
    Ferrante: Quattordicesimo. Me l’hanno detto con gentilezza.
-> Ti verso da bere? <<if not $mano>>
    <<set $fatto = "mano">>
    Ferrante: Volentieri. Con la destra bevo e con la destra combatto.
    Betta: E la sinistra?
    Ferrante: La sinistra è per l’equilibrio.
-> Niente. Asciugati.
    Ferrante: Ci provo da due inverni.
===
title: Mercante
---
Messer Oddo: Ragazza, quanto costa la tranquillità in questa cantina?
-> Siete arrivato da poco? <<if not $piedi>>
    <<set $fatto = "piedi">>
    Messer Oddo: In mezzo al diluvio. Queste scarpe erano di Firenze. Adesso sono di fiume.
    Betta: Che cosa vendete?
    Messer Oddo: Quello che manca. Stasera, per esempio, manca una lettera. Bella merce.
-> Ancora vino? <<if not $mano>>
    <<set $fatto = "mano">>
    Messer Oddo: Se è compreso. Versa, versa.
    Betta: Prendete il bicchiere con la sinistra.
    Messer Oddo: La destra la tengo libera. Non si sa mai chi ti offre un affare.
-> Niente, messere.
    Messer Oddo: Niente è il mio prezzo preferito.
===
title: Cantante
---
Rosella: Se vuoi una canzone allegra, stasera le ho finite.
-> Quando sei arrivata? <<if not $piedi>>
    <<set $fatto = "piedi">>
    Rosella: Al tramonto. La pioggia l’ho sentita da qui. Batteva il tempo male.
    Betta: Hai visto tutto, allora.
    Rosella: Ho visto uno alzarsi, poi tutti. Sembrava una danza, ma senza musica.
-> Bevi qualcosa? <<if not $mano>>
    <<set $fatto = "mano">>
    Rosella: Acqua, che domani devo avere una voce.
    Betta: Bevi con la destra.
    Rosella: La sinistra è stanca, fa gli accordi. La destra fa bella figura.
-> Niente. Riposa.
    Rosella: Di notte si lavora. Si dorme quando pagano.
===
title: Accusa
---
Meo: Allora? Un nome solo, e che sia quello giusto.
-> Fra’ Taddeo <<if not $no_frate>>
    <<set $nome = "frate">>
-> Ferrante <<if not $no_soldato>>
    <<set $nome = "soldato">>
-> Messer Oddo <<if not $no_mercante>>
    <<set $nome = "mercante">>
-> Rosella <<if not $no_cantante>>
    <<set $nome = "cantante">>
-> Aspetta, ci penso ancora
    Meo: Pensa. La candela intanto non pensa, brucia.
===
title: Sbagliato
---
Meo: Ho guardato in ogni tasca. Niente. E adesso gli devo offrire da bere.
Betta: Mi dispiace.
Meo: Anche a me. Beve parecchio.
===
title: Preso_frate
---
Betta: Padre, la vostra manica fa rumore.
Fra’ Taddeo: È carta.
Betta: È la lettera.
Fra’ Taddeo: Ventisei uomini. Ho pensato: se non parte, domani sono ancora tutti vivi.
-> La lettera deve partire.
    Fra’ Taddeo: Lo so. Allora faccio la cosa che so fare: vado con loro e porto le bende.
-> Avete ragione voi.
    Fra’ Taddeo: Ho ragione e non serve a niente. Tienila tu, che hai la mano più ferma.
===
title: Preso_soldato
---
Betta: Ferrante, che cosa ci hai scritto sopra?
Ferrante: Il mio nome. In fondo c’era un po’ di posto.
Betta: Sono già tredici.
Ferrante: Tredici e mezzo. Ho scritto piccolo.
-> Cancellalo.
    Ferrante: L’ho fatto. Due volte. Adesso in quel punto c’è un buco.
    Betta: Dirò che sono stati i topi.
-> Puoi tenere i loro cavalli.
    Ferrante: I cavalli.
    Ferrante: I cavalli li so tenere.
===
title: Preso_mercante
---
Betta: Messer Oddo, quanto vale quella lettera?
Messer Oddo: Ai francesi? Il doppio di domani.
Betta: E qui?
Messer Oddo: Qui vale tredici nomi. È merce che non si rivende. Me ne sono accorto tardi, sono stanco.
-> Datemela e non dico niente.
    Messer Oddo: Affare fatto. È il primo che chiudo stanotte.
-> Adesso chiamo Meo.
    Messer Oddo: Allora aggiungo da bere per tutti. Questo non l’avevo messo in conto.
===
title: Preso_cantante
---
Betta: Rosella, era per una canzone.
Rosella: Ne faranno cento, di questa storia. Volevo che almeno una avesse le parole giuste.
Betta: Le hai copiate?
Rosella: Tutte. Tranne una riga che non fa rima con niente.
-> Quale?
    Rosella: Quella dove si spiega perché si combatte.
-> Cantamela.
    Rosella: Quando tornano. Dipende da quanti tornano.
===
title: Fine
---
Meo: La lettera! E chi è stato?
Betta: Era caduta dietro la botte.
Meo: Tutta la notte dietro la botte.
Betta: Tutta la notte.
Meo: Sei la peggiore bugiarda di Barletta. Vai a dormire, che hai lavorato bene.
===
title: Alba
---
Meo: È giorno. La candela è finita e la lettera pure.
Betta: Meo. È sul banco.
Meo: E chi ce l’ha rimessa?
Betta: Qualcuno che ci ha ripensato.
Meo: Bene. Io intanto non ci ripenso: domani mensola più alta.
===
`;
