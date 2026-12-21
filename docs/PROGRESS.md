# SHOPTACULAR – utvecklingslogg

Arbetet utgår från `main` vid `d716431` (v0.7.0 med ElevenLabs). Funktionerna nedan gäller källbygget. Starta det med `npm ci`, `npm run build` och öppna `dist/index.html`. Kör `npm test` efter bygget med Playwright Chromium eller miljövariabeln `CHROMIUM`. Versionsarkivet, Pages och röstbanken lämnas orörda.

## Klart

- **codex/opening-night** – Doris täcker en ledig Loader-plats i solopremiären fram till första stjärnan. Ingen anställning, lön eller erfarenhet från vikariatet. Första produkten introducerar försäljning och närbild före sidouppdrag. Regissören förklarar vad som hände. `test-opening.js` jämför aktivt och passivt spel samt avgränsar hjälpen mot nätspel och omspel.

- **codex/first-show** – First Show är förvalt för nya spelare. Sex steg med regissören i Mom’s Garage. Paus, omtag och övergång till Career. Ett separat lokalt val kommer ihåg genomförd repetition. `test-rehearsal.js` provar simulering, tangentbord, mus och simulerad handkontroll.

- **codex/show-goals** – TV Guide, paus, studio och tv-vy visar försäljningsmål. Mätaren visar första stjärnan genom hela sändningen. MegaMart kräver dessutom minst 50 % av tittarna vid slutet. Resultatet visar seger eller förlust, varför och vad spelaren kan göra härnäst. Testfall täcker alla 24 mål, avrundning, uteblivna stjärnor och helskärm.

## Pågår

- Uppföljning av premiären. Före ändringen gav frö 1–12 med startpersonal, perfekta repliker, demonstrationer och skrotförsäljning bara 5 409 dollar mot 10 500. Med lagerhjälp gav varannan replik rätt, resten obesvarade, 13 337–13 922 dollar utan demonstrationer. Inga knapptryck gav 9 198–9 418. Det är simuleringar, mänsklig provspelning återstår.

## Härnäst

1. M4 – Daily Show med gemensamt dagsprogram och lokal topplista. Ingen ny server.
2. Provspela med ovana spelare. Be dem förklara sin roll, första handlingen, vad som ger pengar och när banan är klar utan hjälp av testledaren.
