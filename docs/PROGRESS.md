# SHOPTACULAR – utvecklingslogg

Arbetet utgår från `main` vid `d716431` (v0.7.0 med ElevenLabs). Funktionerna nedan gäller källbygget. Starta det med `npm ci`, `npm run build` och öppna `dist/index.html`. Kör `npm test` efter bygget med Playwright Chromium eller miljövariabeln `CHROMIUM`. Versionsarkivet, Pages och röstbanken lämnas orörda.

## Klart

- **codex/first-show** – First Show är förvalt för nya spelare. Sex steg med regissören i Mom’s Garage. Paus, omtag och övergång till Career. Ett separat lokalt val kommer ihåg genomförd repetition. `test-rehearsal.js` provar simulering, tangentbord, mus och simulerad handkontroll.

- **codex/show-goals** – TV Guide, paus, studio och tv-vy visar försäljningsmål. Mätaren visar första stjärnan genom hela sändningen. MegaMart kräver dessutom minst 50 % av tittarna vid slutet. Resultatet visar seger eller förlust, varför och vad spelaren kan göra härnäst. Testfall täcker alla 24 mål, avrundning, uteblivna stjärnor och helskärm.

## Pågår

- Första spelstunden. Med standardpersonalen, perfekta repliker, demonstrationer och skrotförsäljning gav frö 1–12 som Host bara 5 409 dollar mot 10 500. Utan Loader tar de 90 varorna slut. Det befintliga genomspelningstestet anställer Doris före första sändningen.

## Härnäst

1. Följ upp steget från repetition till en riktig sändning. Tydligare besked vid fel och rätt replik.
2. Gör premiären spelbar som Host med startbemanningen. Kontrollera också passivt spel och hur lageransvaret lämnas över.
3. M4 – Daily Show med gemensamt dagsprogram och lokal topplista. Ingen ny server.
4. Provspela med ovana spelare. Be dem förklara sin roll, första handlingen, vad som ger pengar och när banan är klar utan hjälp av testledaren.
