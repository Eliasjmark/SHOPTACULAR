# SHOPTACULAR – utvecklingslogg

[Spela aktuell version på GitHub Pages](https://eliasjmark.github.io/SHOPTACULAR/) · [Äldre versioner](https://eliasjmark.github.io/SHOPTACULAR/docs/)

Arbetet började på `main` vid `d716431` (v0.7.0). Bygg både `play/index.html` för webben och `dist/index.html` för lokalt spel med `npm ci` och `npm run build`. Kör `npm test` med Playwright Chromium eller miljövariabeln `CHROMIUM`. Ta med det uppdaterade webbbygget i speländringens PR. Röstbank och äldre utgåvor ligger orörda.

## Klart

- **rotera-roller** – Job Swap → All Jobs i vänrum. `src/shifts.js` delar upp rollerna och räknar ut när bytet sker, `src/room.js` stoppar sändningen och `src/shift-view.js` visar helskärmen. `test-shifts.js` spelar hela sändningar med 1–6 spelare i alla fyra spelformer och kontrollerar att alla får alla åtta roller. `test-server.js` byter roller med sex riktiga anslutningar. Vänrum använder TV12. Kvar att provspela med riktiga spelare: om tolv sekunder räcker och om skiften känns lagom långa.

- **nya-varor-bana-11** (fortsättning) – 39 varor till på bana 12–24, totalt 72. Haverierna finns i `src/oddities.js` och modellerna i `src/props-late.js`. Säljmålen är satta efter simulerade sändningar med full bemanning där Host väljer rätt ton varannan gång. `test-oddities.js` kontrollerar att varje vara säljs på exakt en bana, att botlaget klarar alla 39 haverier och att de särskilda lösningarna fungerar. Vänrum använder TV11.

- **nya-varor-bana-11** – Prov inför tre nya varor per bana. Self-Dialing Phone, Coupon Cannon och Piggy Bank Alarm på bana 11, avsnittsval i lobbyn och sparningar som växer med katalogen. Nya varor har alla sina repliker i `src/host/NN.mp3`. Vänrum använder TV10.

- **krockar** – Spelarna går inte längre genom andra figurer (`src/crowd.js`). Bottarna krockar inte med varandra, eftersom de då stod längre i bild och sista karriärbanan blev för svår. `test-crowd.js` springer mot varje kamrat från sexton håll, provar två medspelare mot varandra, den en meter breda gången vid lastplatsen, vägen ut under razzian och åtta hela sändningar utan att någon fastnar.

- **nya-utseendet** – Studioljus, skuggor, skärpedjup, glöd och följande kamera i hela spelet (`src/cinema.js`). CLASSIC finns kvar i inställningarna. `test-look.js` kontrollerar åtta roller i bild, golvklick, sparat val och att bildvalet inte ändrar speltillståndet.

- **codex/title-music** – Ny original-MP3 för startskärmen. Testar spårbyte mellan startsida, hjälpmeny och studio. Övrig musik är oförändrad.

- **codex/studio-arcade** – Åtta frivilliga minispel under direktsändning med två knappar, egen grafik, ljudsignaler och rollbonusar. Vänrum använder TV9. 32 testomgångar per roll och webbläsartester för grafiken, handkontroll, mus och tangentbord. Även provspelat hela vägen till vinst i alla åtta minispel i det lokala Quick Show-bygget med Playwright utan spelets testläge. Prisändringen publicerad via #31.

- **codex/host-pricing** – Två prisbeslut per vara, fem nivåer, ordertakt utifrån förtroende och tre fria val i övningen. Testat 30 produkter, prisbyte med restorder, gäst som Host, övningsalternativen, mus och handkontroll. Vänrum använder TV8. Rollkorten finns på main via #30.

- **codex/crew-jobs** – Åtta rollkort med två bockar, automatisk förnyelse, orderbonus och 24 följdfrågor. Test för alla roller, prioriterade larm, bonus och placering i Chromium. Startmenyn publicerad via #29.

- **codex/live-title** – Tyst sändning i tv:n, försiktiga reflexer och fasta kontroller. Test av bildbyte, stillastående meny och minskad rörelse.

- **codex/host-microphone** – 240 syntetiska röstklipp för de åtta tonerna på alla 30 produkter, mixade med kort rumsklang. Repliken prioriteras vid kommentarer och haverier. Musik och effekter dämpas under tal. Munrörelsen använder ljudnivån. Alla 240 klipp är kontrollerade i Chromium. Samma fil för mixern har kunnat återskapas med `host_takes.py`. De gamla klippen ligger kvar.

- **codex/quiet-title** – Ny stilla startmeny i Channel 34:s färger. En bild från studion ritas en gång i tv:n. Inga hopp, pulser, pekareffekter, konfettiskurar eller rullande texter. Test av 11 menyval, förstagångsval, sparad repetition, musik, laddning och flera skärmstorlekar.

- **codex/studio-details** – Nya ytor på scengolv och disk, fyra steg i ljussättningen och 3D-detaljer på mixern, brödrosten och robotdammsugaren. Programledaren gestikulerar och höjer ögonbrynen efter tonvalet. Åtta olika poser kontrolleras i samma kameravinkel i test-scenic.js. Garderobstestet jämför pixlarna i figurens bildyta före och efter vridning.

- **codex/host-tones** – Åtta tonlägen och 240 nya engelska textrader för 30 produkter. Valen bedöms utifrån publik, vara, haveri och upprepning. Röstbanken är oförändrad. Vid simulering av premiären med frö 1–8, rätt pris och inga demonstrationer vann upprepad Be serious 2 av 8 gånger. Check in vann 5 av 8, bäst av de åtta tonlägena vid upprepning. Att välja det bästa eller näst bästa tonläget varje gång gav 8 av 8 vinster i båda fallen. I First Show får spelaren öva med tre tonlägen och sedan avslöja priset. TV7 skiljer vänrum från den förra uppsättningen repliker.

- **codex/sales-receipt** – Regissören förklarar vad den tionde leveransen gav. I First Show visar kvittot hur 13 mixrar à 39,99 dollar och 40 dollar i bonus ger 559,87 dollar. Övningen ger ingen karriärstjärna. På kontot i Career syns leverantörens avgift eller bidrag och hur mycket av förlusten som ströks när saldot nådde noll.

- **codex/versus-break** – Ett sent sändningsavbrott kunde visa OFF AIR under reklam. Med en halv sekund kvar och noll hype visade klockan förut OFF AIR 00:15 i segment två. Nu säger klockan AD BREAK, tv:n visar reklam och nästa produkt syns medan signalen återhämtar sig. Samma matchtid och försäljning som tidigare.

- **codex/crew-looks** – Garderoben gäller även i vänrum. Varje spelares val kontrolleras på båda sidor om anslutningen. Prov av rollbyte, bortkoppling, återinträde och två programledare i olika studior med egna kläder.

- **codex/pages** – Huvudadressen på GitHub Pages går till det aktuella spelet under `play/`. `test-pages.js` startar webbbygget på en lokal server med samma sökväg, går till First Show och provar ljud, bilder, typsnitt och rumslänkar.

- **codex/wardrobe** – Provrum med 3D-figur, Q/E, mus och handkontroll i The Office. Sex kategorier med 24 modeller och åtta färgval per kategori. Sparas lokalt. `test-wardrobe.js` täcker 192 modell- och färgval, stjärngränser, åtta roller, återställning och nekad lagring.

- **codex/playtest-invites** – Lokala testpaket delar bara de sex tecknen i rumskoden. Tidigare ledde länken till en utgåva utan de nya spellägena. Webben använder aktuellt spel och rum i länken. TV6 skiljer rummens nya format från äldre direktinbjudningar och rumskoder.

- **codex/versus-room** – Versus i vänrum. Gold och Teal har var sin studio, rolltavla och turordning. Lediga roller täcks av bottar. Prov i sex lokala webbläsarsessioner med ett avsiktligt gränsfall där Teal vinner med en cent trots bara 30 % av tittarna. Samma vinnare och rätt lagbesked hos alla sex.

- **codex/versus** – Två samtidiga sändningar. Högst försäljning vinner och större tittarandel ger fler kunder enligt Elias beslut. Spelaren möter bottar i solo. `test-versus.js` kontrollerar gemensam tablå och sluttid, avbrott, tittarfördelning, oavgjort, en cents marginal och returmatch. Två likadana botlag fick oavgjort i 15 av 15 simuleringar. En andra serie med 15 tablåer gav fyra vinster med åtta av tio rätt och inga demonstrationer, tolv vinster med samma svar och två tajmade demonstrationer per produkt.

- **codex/show-speed** – Valbart tempo i Career och Quick Show för en spelare. Hastigheten visas vid klockan, kan ändras i pausmenyn och sparas lokalt. `test-speed.js` jämför kompletta premiärer och kontrollerar att rekordlägena behåller sin klocka.

- **codex/steady-controls** – Tid, varning och NOW! uppdateras utan att byta ut knapparna. Före rättningen missades tre av tre repliker och tre av tre pausklick vid sekundskiftet. Samma sex klick gick igenom efteråt. `test-rehearsal.js` täcker även ett klick som går över till nästa replik och därför ska ignoreras.

- **codex/score-sync** – Behåll exakta resultatvärden i nätpaketen. Kontrollera båda spelarnas besked i The Garage Takeover när laget nått säljmålet och fått 49,9999 % av tittarna. Samma förlust ska synas hos värd och gäst och ingen stjärna ska sparas.

- **codex/crew-brief** – Rollkort för samtliga åtta roller i vänrum och pausmeny. Regissören förklarar stödrollerna i studion före sändning. Lagets mål följer läge och avsnitt i lobbyn, även på bossbanor. Testat rollbyten mellan olika webbläsarsessioner.

- **codex/telethon-room** – Telethon i vänrum för en till sex spelare. Roterande Host byter vid varje ny produkt. Värden kan bekräfta ett gemensamt avslut utan att stänga rummet. Resultat och sparningar skiljer på lag och solo.

- **codex/telethon** – Obegränsad solosändning med stigande hypetapp, leveransbonus, Sign Off och eget lokalt tidsrekord. `test-telethon.js` kontrollerar 60 produktbyten, försäljning, tid, avbrott, lagring och omspel. Tolv simulerade starter per spelstil gav i snitt 1 min 14 s utan knapptryck, 3 min 48 s med varannan replik, 6 min 42 s med alla repliker och 10 min 5 s med demonstrationer och publikpauser dessutom.

- **codex/price-cues** – Tre skilda priser i varje prisfråga, med ett entydigt rätt svar. Vid kontroll av 365 dygn från 20 december 2026 hade 22 dagar dubbletter före rättningen. `test-daily.js` jämför knappar, repliknycklar och poäng även när alla tre produkterna har samma pris och när programmet innehåller fyra produkter.

- **codex/loader-guide** – När Doris lämnat premiären får Host en genväg vid lågt lager. Loader går igenom hämtning, etikett och leverans. Knappen **L** växlar mellan rollerna i solo. `test-sets.js` spelar igenom kedjan med mus och tangentbord. `test-dispatch.js` täcker delleverans, fel etikett och specialleveranser.

- **codex/clear-stage** – Startar du direkt som Host i solo får Props gå ur tv-bilden innan direktsändningen börjar. Starttrycket köas i högst 3,5 sekunder. Automatisk nedräkning och nätspel behåller tidigare regler.

- **codex/daily-show** – Daily Show i solo med gemensamt UTC-schema och lokal topp fem. `test-daily.js` täcker spel över midnatt, omspel, avstängd lagring, omladdning och skilda karriärdata. Balansprov 19 december 2026–22 januari 2027, 35 dagar. Alla rätt med demonstrationer och skrotförsäljning gav minst två stjärnor alla dagar. Varannan rätt och resten obesvarade gav vinst 33 dagar. Passiv Host vann ingen dag.

- **codex/opening-night** – Doris täcker en ledig Loader-plats i solopremiären fram till första stjärnan. Ingen anställning, lön eller erfarenhet från vikariatet. Första produkten introducerar försäljning och närbild före sidouppdrag. Regissören förklarar vad som hände. `test-opening.js` jämför aktivt och passivt spel samt avgränsar hjälpen mot nätspel och omspel.

- **codex/first-show** – First Show är förvalt för nya spelare. Sex steg med regissören i Mom’s Garage. Paus, omtag och övergång till Career. Ett separat lokalt val kommer ihåg genomförd repetition. `test-rehearsal.js` provar simulering, tangentbord, mus och simulerad handkontroll.

- **codex/show-goals** – TV Guide, paus, studio och tv-vy visar försäljningsmål. Mätaren visar första stjärnan genom hela sändningen. MegaMart kräver dessutom minst 50 % av tittarna vid slutet. Resultatet visar seger eller förlust, varför och vad spelaren kan göra härnäst. Testfall täcker alla 24 mål, avrundning, uteblivna stjärnor och helskärm.

## Pågår

- Prestanda i nya bilden. Testad i Chromium med programvarurendering, inte på riktiga grafikkort. Kontrollera flyt på en vanlig bärbar dator och om den automatiska sänkningen (under cirka 20 bilder per sekund i tre sekunder) slår till för sent.

- Balans i minispelen. Kontrollera framför allt om spelare hinner svara på inkommande samtal under Party Line och om träfffönstret på ±0,36 sekunder i Groove Box känns bra på olika nätverk.

- Jämförelse av prisstrategier i Quick Show. Första produkten med 180 enheter i startlager och frö 1–12. Från första prisvalet till reklam, inklusive bonusar, gav Saver i båda valen i snitt 6 820 dollar mot 1 614 för Top shelf när Host bara träffade två tonval och hoppade över demonstrationerna. Med bra tonval och demonstrationer gav Saver 8 666 mot 10 425 för Top shelf. Detta är simuleringar.

- Balans efter prisändringen. Med fröna 1, 4, 9 och 12 gav passiv premiär 9 228–9 413 dollar och varannan lyckad replik 13 412–13 622 dollar. Nästa speltest bör jämföra högt pris med lågt förtroende och lågt pris med nästan tomt lager.

- Kontroll av Host efter #25. I en ny Chromium-session på GitHub Pages utan testläge gick det att göra ett omtag i First Show, slutföra övningen och välja bland åtta tonlägen i Career. Be serious gav +8 hype när tittarna bad om fakta. Kontrollerade även att inbjudan till ett vänrum öppnar rätt kod.

- Lyssningsprov och balans. Det automatiska testet mäter ljudnivå och klippgränser. Vid nästa speltest, lyssna efter övergångar mellan de nya tonvalen och de äldre jinglarna, öppningsreplikerna och priserna. Prova både högtalare och hörlurar.

- Publik kontroll efter #21. GitHub Pages visade v0.8.0 och filens kontrollsumma stämde med `main`. I en ny Chromium-session utan testläge fungerade omtag, demo, rollbyte, städning, pris och övergången till Career. En rumslänk från huvuddomänen fyllde i rätt kod.

- Test från uppackad ZIP i Chromium. En automatiserad realtidskörning utan spelets testläge klarade First Show med ett omtag, alla tre segmenten i premiären, resultat, omladdning och start av andra avsnittet. Med 30 rätta repliker och nio demonstrationer blev det 33 247 dollar. Kontrollen visar att flödet fungerar tekniskt. Den mäter inte hur lätt det är att förstå spelet.

- Uppföljning av premiären. Före ändringen gav frö 1–12 med startpersonal, perfekta repliker, demonstrationer och skrotförsäljning bara 5 409 dollar mot 10 500. Med lagerhjälp gav varannan replik rätt, resten obesvarade, 13 337–13 922 dollar utan demonstrationer. Inga knapptryck gav 9 198–9 418. Det är simuleringar, mänsklig provspelning återstår.

## Härnäst

1. Kontrollera om provspelare kan förutsäga hur priset påverkar ordertakten och hittar nästa kort efter ett rollbyte. Provspela med ovana spelare. Be dem förklara sin roll, första handlingen, vad som ger pengar och när banan är klar utan hjälp av testledaren. Se om de förstår skillnaden mellan produktens stjärna, publikens önskemål och symbolen för upprepning.
2. Spela Versus över olika internetanslutningar. Kontrollera försäljning, kundtakt och lagbyte med tre deltagare på varje sida.
3. I M4 återstår slagord och segerdans. En topplista för olika datorer skulle behöva gemensam lagring och ett separat beslut om vad som ska skickas.

## Granskningsordning

| Steg | Förändring | Kontrollera i spelet |
| --- | --- | --- |
| [4](https://github.com/Eliasjmark/SHOPTACULAR/pull/4) | Mål och resultat | Säljmål och tittarkrav i studio och tv-vy |
| [5](https://github.com/Eliasjmark/SHOPTACULAR/pull/5) | First Show | Fel replik, omtag, demo, rollbyte och pris |
| [6](https://github.com/Eliasjmark/SHOPTACULAR/pull/6) | Solopremiär | Doris hjälper till före första stjärnan |
| [7](https://github.com/Eliasjmark/SHOPTACULAR/pull/7) | Daily Show | Samma program under ett UTC-dygn |
| [8](https://github.com/Eliasjmark/SHOPTACULAR/pull/8) | Snabbstart | Fri bild vid tidig start |
| [9](https://github.com/Eliasjmark/SHOPTACULAR/pull/9) | Lagerhjälp | Väntande order, genvägen L och kvitto |
| [10](https://github.com/Eliasjmark/SHOPTACULAR/pull/10) | Prisfrågan | Ett enda rätt pris |
| [11](https://github.com/Eliasjmark/SHOPTACULAR/pull/11) | Telethon | Hype, tid, bonus och Sign Off |
| [12](https://github.com/Eliasjmark/SHOPTACULAR/pull/12) | Telethon med vänner | Samma lagtid i alla fönster |
| [13](https://github.com/Eliasjmark/SHOPTACULAR/pull/13) | Rollkort | Ny instruktion efter rollbyte |
| [14](https://github.com/Eliasjmark/SHOPTACULAR/pull/14) | Gemensamt resultat | Samma besked på båda sidor om en målgräns |
| [15](https://github.com/Eliasjmark/SHOPTACULAR/pull/15) | Klick under nedräkning | Paus, rätt och fel svar, NOW! samt ny fråga |
| [16](https://github.com/Eliasjmark/SHOPTACULAR/pull/16) | Lästid | Byt hastighet i paus, ladda om och prova en annan spelform |
| [17](https://github.com/Eliasjmark/SHOPTACULAR/pull/17) | Versus i solo | Följ båda lagens försäljning, jämför per produkt och spela om |
| [18](https://github.com/Eliasjmark/SHOPTACULAR/pull/18) | Versus i vänrum | Byt lag före start, byt roll i laget och jämför slutresultatet |
| [19](https://github.com/Eliasjmark/SHOPTACULAR/pull/19) | Inbjudningar | Kontrollera Copy Code från lokal fil och Copy Invite från webben |
| [20](https://github.com/Eliasjmark/SHOPTACULAR/pull/20) | Garderob i solo | Välj färg, vrid, spara, byt roll och återställ originalfigurerna |
| [21](https://github.com/Eliasjmark/SHOPTACULAR/pull/21) | Spela från GitHub | Öppna startsidan och följ en rumslänk |
| [22](https://github.com/Eliasjmark/SHOPTACULAR/pull/22) | Garderob i vänrum | Byt roll, lämna och anslut igen med eget utseende |
| [23](https://github.com/Eliasjmark/SHOPTACULAR/pull/23) | Reklam under avbrott | Klocka, tv-bild och nästa produkt efter noll hype |
| [24](https://github.com/Eliasjmark/SHOPTACULAR/pull/24) | Kvitto | Leveransbonus efter övningen och förändring på kontot i Career |
| [25](https://github.com/Eliasjmark/SHOPTACULAR/pull/25) | Host väljer ton | Prova Tell a story, jämför två tonlägen under haveri och upprepa ett val |
| [26](https://github.com/Eliasjmark/SHOPTACULAR/pull/26) | Studio och mimik | Tryck V, jämför Get mad med Tell a story och se vad som händer under en lyckad demo |
| [27](https://github.com/Eliasjmark/SHOPTACULAR/pull/27) | Stilla startmeny | Låt musiken spela, växla mellan knappar och öppna First Show |
| [28](https://github.com/Eliasjmark/SHOPTACULAR/pull/28) | Host i studion | Prova Tell a story och Bluff. Kontrollera rösten när en kund avbryter och testa Settings → Voices |
| [29](https://github.com/Eliasjmark/SHOPTACULAR/pull/29) | Tv i menyn | Jämför med minskad rörelse |
| [30](https://github.com/Eliasjmark/SHOPTACULAR/pull/30) | Rollkort | Växla mellan Sound och Cleanup, se båda bockarna och vänta på nästa kort |
| [31](https://github.com/Eliasjmark/SHOPTACULAR/pull/31) | Pris | Jämför fem priser vid 55 s och 88 s. Kontrollera priset på tv och en restorder |
| [32](https://github.com/Eliasjmark/SHOPTACULAR/pull/32) | Minispel | Välj Quick Show, gå live och spela med G/H. Byt roll mitt i en sekvens och gå tillbaka |
| `codex/title-music` | Startmusik | Klicka på musikknappen, öppna How to Play, gå tillbaka och starta Quick Show |
