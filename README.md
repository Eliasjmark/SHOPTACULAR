# SHOPTACULAR!

**[▶ Spela direkt i webbläsaren](https://eliasjmark.github.io/SHOPTACULAR/)** · [Alla spelversioner](https://eliasjmark.github.io/SHOPTACULAR/docs/)

GitHub Pages öppnar den senaste versionen. Klicka på **GO LIVE** för att börja. Du behöver en datorwebbläsare med WebGL 2.

Ett TV-shopspel i 3D för dator. Du säljer prylar i direktsändning på Channel 34. En mixer kan fylla scenen med skum, men tittarna bryr sig först när skummet hamnar i bild.

### Spela offline

**[Ladda ner och provspela v0.1.0 (ZIP)](https://github.com/Eliasjmark/SHOPTACULAR/raw/refs/heads/main/docs/v0.1.0/SHOPTACULAR-v0.1.0.zip)**

1. Packa upp ZIP-filen och dubbelklicka på `SHOPTACULAR-v0.1.0.html`. Använd en datorwebbläsare med WebGL 2. Ingen installation eller inloggning behövs.
2. Välj **GO LIVE**. Du börjar som Host. Låt rekvisitören hämta mixern. När **GO LIVE** dyker upp igen kan du trycka Enter för att hoppa över resten av förberedelserna.
3. Välj rätt replik med 1, 2 eller 3. Spara demonstrationen till närbilden och tryck E när det står **NOW!**. Första stjärnan kräver 15 000 dollar.
4. När locket flyger av, jämför studion med tv-rutan. Hoppa till Cleanup med Tab två gånger med en sekund mellan bytena, eller klicka på **CLEANUP**. Gå fram till skummet och tryck E. En bot sköter programledaren under tiden.

![Spelbild med skum i sändningen](docs/v0.1.0/studio.jpg)

## Versionsarkiv

Varje rad länkar till en fryst, komplett spelversion. ZIP innehåller spelet och en kort startguide. För en enskild HTML-fil öppnar du filen på GitHub och väljer **Download raw file**. GitHubs kodvy kör inte spelet.

| Version | Provspela | Bilder | Ändringar |
| --- | --- | --- | --- |
| M0 · v0.1.0 · 2026-12-18 | [ZIP](https://github.com/Eliasjmark/SHOPTACULAR/raw/refs/heads/main/docs/v0.1.0/SHOPTACULAR-v0.1.0.zip) · [HTML](docs/v0.1.0/index.html) | [Start](docs/v0.1.0/title.jpg) · [Sändning](docs/v0.1.0/broadcast.jpg) · [Resultat](docs/v0.1.0/results.jpg) | [Första prototypen](CHANGELOG.md#v010) |

## Vad är nytt i M0?

- En spelare och fem bemannade roller i den förenklade Channel 34-studion. Du kan styra Host, Props och Cleanup. Sara tar samtalen och kameraboten väljer utsnitt. **WATCH THE CREW** kör alla roller automatiskt. Klicka på en roll för att hoppa in.
- 60 sekunders förberedelse, tre segment på 110 sekunder och två reklampauser på 15 sekunder. Ett avbrott vid noll hype tar tio sekunder och kostar tittare.
- Ultra Blender 3000 sprutar skum, Turbo Toast skjuter bröd och Robo-Vac Deluxe rymmer. När presenterad produkt och replik passar ihop får du mer hype. Titta efter de ljusa punkterna på golvet. De visar den del av scenens golv som kameran ser. Även en figur utanför markeringen kan sticka in i bild.
- Tv-ruta och studio renderas från samma scen. Kamerans synfält och ett siktprov mot disken och väggen avgör vilka missar som påverkar tittarna.
- Försäljning per produkt, stjärnor vid 15 000, 20 000 och 25 000 dollar och omspel. Engelska speltexter, 70-talsstil C, tre grafiklägen och ljud skapade med Web Audio.

## Kontroller

| Gör detta | Tangentbord eller mus | Standardhandkontroll |
| --- | --- | --- |
| Välj i menyn | Piltangenter, Enter eller klick | Styrkors, A |
| Gå eller spring | WASD eller klick på golvet, Shift | Vänster spak, RT |
| Välj replik | 1, 2, 3 eller klick | X, Y, B |
| Visa produkt, hämta, förbered, leverera eller städa | E eller klick på åtgärden | A |
| Byt roll | Tab, eller klick på rollnamnet | LB / RB |
| Lämna tillbaka lådan | Q | LT |
| Växla till tv-bilden | V eller klick på bilden | View |
| Pausa, gå tillbaka | Esc | Menu, B i menyer |

Ett rollbyte tar en sekund. Som Props följer du den gula ringen från lagret till arbetsbordet och sedan till scenen. Använd E vid varje stopp. Som Cleanup kan du även fånga roboten. Vid låg bildfrekvens väljer du **SETTINGS → QUALITY → LOW**.

## Hjälp till att provspela

Första frågan är om det är roligt att välja mellan att fortsätta sälja och att själv rädda sändningen. Anteckna gärna version, produkt, roll, försäljning och vad som hände. [Rapportera ett problem eller en idé](https://github.com/Eliasjmark/SHOPTACULAR/issues).

## Utveckling

Källan finns i `src/`. Tre viktiga filer är `game.js` för den fasta simuleringen i 30 steg per sekund, `shot.js` för kameran och synligheten och `show.json` för produkterna och målen. `studio.js` bygger Three.js-scenen och `main.js` sköter inmatning, ljud och menyer.

Med Node.js 22.12 eller senare och npm kör du följande i projektmappen.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
```

Bygget skapar `dist/index.html`. Testet använder Playwright med ett styrt spelur, spelar en hel botsändning, kontrollerar rollbyten, synlig röra, försäljning, omstart och sparar bilder i `.test/`. Miljövariabeln `CHROMIUM` kan ange en befintlig Chromium-fil. Det går också att välja **WATCH THE CREW** för att se en sändning i normal hastighet.

### Nätverkstest för utvecklare

Efter bygget, kör `npm run studio` och öppna [den lokala studion](http://127.0.0.1:8090/#studio) i två flikar. Välj **GO LIVE** i båda. Den första klienten styr, den andra tittar. Node-servern räknar spelets tillstånd. När spelaren kopplar från fortsätter bottarna. En ny anslutning kan ta över. Servern lyssnar enbart på den egna datorn. Den fristående HTML-filen kör spelet helt lokalt.

### Lägg till en ny provversion

1. Ändra versionsnumret med exempelvis `npm version patch --no-git-tag-version`. Uppdatera ändringsloggen.
2. Kör `npm run build` och `npm test`. Kontrollera skärmbilderna och provspela.
3. Kör `python3 release.py` med Python 3.10 eller senare. Skriptet skapar en ny versionsmapp, kontrollerar ZIP-filen mot bygget och uppdaterar både `index.html` och `docs/index.html`. Det avbryter om mappen redan finns.
4. Lägg till en rad överst i versionsarkivet, uppdatera länken till senaste versionen och checka in kod, dokumentation och den nya mappen. Behåll tidigare versioner oförändrade.

Versionsmenyn i `docs/index.html` fungerar även efter nedladdning av hela repot. GitHub Pages publicerar från `main` och `/(root)`. Öppna [Settings → Pages](https://github.com/Eliasjmark/SHOPTACULAR/settings/pages) och välj **Visit site**. Rotens `index.html` öppnar den senaste versionen och `docs/index.html` visar hela arkivet.

## Vad återstår?

- **M0** behöver mänsklig återkoppling om tempot och svårighetsgraden. Figurerna bygger på skisserna. Olyckorna kommer vid fasta tidpunkter. Fullständig fysik, fler uttryck, verktyg och varierad kameraregi återstår. Telefon och kamera styrs av enkla regler.
- **M1** utökar till åtta produkter, fler roller, fem banor, kontor, personal, sparning och händelser. OOPS SALE-lådan är än så länge dekor.
- **M2** ger online för 1–6 spelare med egna roller och in- och uthopp.
- **M3–M5** omfattar karriär, rival, fler studior, extralägen, garderob, musik, röster, balans och mobilstöd.

## Material och licenser

- Spelidé, referensmaterial, figurbilder och ursprunglig studioskiss kommer från Elias SHOPTACULAR-paket. Nya spelmodeller, animationer, gränssnitt, effekter och ljud skapas i projektet med kod. Ingen fri licens för själva spelet eller dess grafik har angivits. Rättigheterna förbehålls respektive rättighetshavare.
- Three.js, MIT. Se [licenstext](lib/THREE-LICENSE).
- Barlow Semi Condensed 500 och 700, SIL Open Font License 1.1. Se [licenstext](fonts/barlow-semi-condensed-LICENSE.txt). Båda licenstexterna är även inbäddade i spelbygget.
- Utvecklingsberoenden är esbuild (MIT), Playwright (Apache-2.0) och ws (MIT) för den valfria utvecklingsservern. De ingår inte som körbara bibliotek i den fristående filen. Inga externa musikspår, ljudinspelningar eller röster ingår.
