# Aggiornamento settimanale degli eventi

1. Cerca gli eventi in Friuli Venezia Giulia dei prossimi 60 giorni, più i grandi eventi già annunciati. Dai la precedenza ai prossimi 14 giorni e copri tutte le province, non solo Udine e Trieste.
   Fonti usate finora: eventifvg.it, friuleventi.it, prolocoregionefvg.it, anteprimasagre.it, udinetoday.it, turismofvg.it, erpac.regione.fvg.it.
2. Scrivi `nuovi.json` FUORI dal repository, un array di oggetti:
   `t` titolo, `c` comune (nome esatto in data/comuni.json), `a` inizio AAAA-MM-GG, `b` fine, `o` ora HH:MM solo se nota,
   `k` una tra tradizioni, mostre, sagre, teatro, concerti, bambini, sport, natale, mercatini, feste, natura, curiosita,
   `g` etichette tra aperto, coperto, gratis, bambini, neve, acqua, panorama, adulti, facile, `x` una frase con parole proprie (circa 75 caratteri), `u` pagina della fonte.
   Solo fatti letti sulla fonte: mai date, orari o prezzi dedotti. "gratis" solo se la fonte lo dice. Niente cucina non italiana. Solo FVG.
3. Controlla in data/eventi.json che lo stesso evento non ci sia già con un titolo diverso.
4. `python3 strumenti/eventi.py /percorso/nuovi.json AAAA-MM-GG` (data di oggi a Roma). Se rifiuta, correggi i dati, non lo script.
5. Carica solo data/eventi.json e data/agg.json su main. Non toccare altri file.
6. Dopo qualche minuto verifica che https://freeuli.github.io/data/agg.json mostri la data di oggi.
