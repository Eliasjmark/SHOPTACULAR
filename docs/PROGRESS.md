# SHOPTACULAR – utvecklingslogg

Arbetet utgår från `main` vid `d716431` (v0.7.0 med ElevenLabs). Funktionerna nedan gäller källbygget. Starta det med `npm ci`, `npm run build` och öppna `dist/index.html`. Kör `npm test` efter bygget med Playwright Chromium eller miljövariabeln `CHROMIUM`. Versionsarkivet, Pages och röstbanken lämnas orörda.

## Klart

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

- Uppföljning av premiären. Före ändringen gav frö 1–12 med startpersonal, perfekta repliker, demonstrationer och skrotförsäljning bara 5 409 dollar mot 10 500. Med lagerhjälp gav varannan replik rätt, resten obesvarade, 13 337–13 922 dollar utan demonstrationer. Inga knapptryck gav 9 198–9 418. Det är simuleringar, mänsklig provspelning återstår.

## Härnäst

1. Provspela med ovana spelare. Be dem förklara sin roll, första handlingen, vad som ger pengar och när banan är klar utan hjälp av testledaren.
2. Granska [mål och resultat](https://github.com/Eliasjmark/SHOPTACULAR/pull/4), [repetitionen](https://github.com/Eliasjmark/SHOPTACULAR/pull/5), [premiären](https://github.com/Eliasjmark/SHOPTACULAR/pull/6), [Daily Show](https://github.com/Eliasjmark/SHOPTACULAR/pull/7), [snabbstart](https://github.com/Eliasjmark/SHOPTACULAR/pull/8), [lagerhjälpen](https://github.com/Eliasjmark/SHOPTACULAR/pull/9), [prisfrågan](https://github.com/Eliasjmark/SHOPTACULAR/pull/10), [Telethon](https://github.com/Eliasjmark/SHOPTACULAR/pull/11) och `codex/telethon-room`. Varje gren bygger på föregående. Kontrollera basgrenen efter respektive sammanfogning.
3. I M4 återstår bland annat Versus och garderob. En topplista för olika datorer skulle behöva gemensam lagring och ett separat beslut om vad som ska skickas.
