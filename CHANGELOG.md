# Ändringslogg

## Kommande

**Rollbyte i vänrum**

- Rumsvärden väljer **Job Swap → All Jobs** i lobbyn. Rollerna delas mellan spelarna och byts tills alla har spelat alla åtta. Fungerar för 2–6 spelare i alla fyra spelformer.
- Sändningen stannar vid varje byte. En helskärm visar nya roller, vem du tar över från och hur långt alla har kommit. Den fortsätter efter tolv sekunder eller när alla är redo.
- Den som lämnar lämnar sina roller fria. Den som kommer in mitt i får en del av rollerna direkt.
- Det tidigare **Rotating Host** finns kvar som **Job Swap → Host Only**.
- Nya vänrum använder TV12.

**Tre egna varor på varje bana**

- 39 nya varor på bana 12–24. Katalogen har 72 varor och alla 24 banor säljer tre som ingen annan bana har.
- Varje ny vara har egen modell, 23 egna repliker och ett eget haveri. Reglerna blir konstigare för varje bana. Lampan hittas bara med kameran, gurkorna måste tystas av Sound och roboten tar repliken om Host dröjer.
- Äldre varor har flyttats så att även bana 2–10 får egna. Sparade finaler som inte är ändrade följer med till den nya tablån.
- Säljmålen är höjda från bana 3 och stiger för varje bana från bana 10. Finalbanan kräver 38 000, 50 000 och 62 000 dollar.
- Kontorets katalog är uppdelad på fem sidor.
- Nya vänrum använder TV11.

**Tre nya varor på bana 11**

- **Dial for Dollars** säljer nu Self-Dialing Phone, Coupon Cannon och Piggy Bank Alarm. Alla tre har egna modeller och egna haverier.
- Telefonen busringer den egna växeln tills Cleanup lägger på. Busringningar ger inga order. Riktiga kunder får svar först.
- Kanonen skjuter kuponger över scenen tills någon tömmer den. Grisen flyr från närmaste kamrat och tröttnar efter sju sekunder.
- Säljmålen på banan är höjda till 21 000, 31 000 och 40 000 dollar.
- 78 nya repliker med Kokoro. Öppning, pris, publik och kunder för de nya varorna ligger i varans egen ljudfil och hämtas först när varan visas.
- Kontorets katalog har en egen sida för de nya varorna. Sparade karriärer behåller allt. Varorna kan även dyka upp i Quick Show, Daily Show, Telethon och Versus.

**Välj bana i lobbyn**

- Rumsvärden bläddrar bland sina upplåsta karriärbanor direkt i **Play with Friends**. Alla i rummet ser banans nummer, namn och varor.

**Mer naturliga röster**

- Röstklippen från ElevenLabs behandlas mjukare. Den mjuka distorsionen är borttagen, och volymen jämnas ut med ren förstärkning. Andetaget före en replik och efterklangen efter den behålls.
- Rösterna har högre ljudkvalitet: 32 kHz och 40 kbit/s i stället för 24 kHz och 32 kbit/s. Röstbanken är 10,7 MB.

## 0.8.0 på GitHub Pages

Huvudadressen öppnar `play/`, som byggs från samma källa som den fristående versionen. Rumskoder och webblänkar använder den aktuella versionen. Det befintliga arkivet ligger kvar i `docs/`.

**Ingen går genom någon annan**

- Du kan inte längre gå genom kamrater, medspelare i vänrum, kunder, passerande eller poliser. Går du in i någon glider du runt.
- Bottarna går runt spelarna. Står någon i vägen i en trång gång kan du sakta knuffa undan dem, så ingen blir instängd.
- Klickar du på en plats där någon redan står stannar du bredvid.

**Ny bild i hela spelet**

- Studioljus med strålkastare, mjuka skuggor, skärpedjup och glöd i alla studior, sändningar, startmenyn, TV Guide och garderoben. Eld, explosioner, disco och polisrazzian lyser upp scenen. Garaget, Channel 34, gallerian och MegaMart har egna färgtoner.
- Kameran sitter närmare och följer din roll. Den lyfts när du går bakom kulissen, zoomar in vid demonstrationer och åker upp från golvet när en sändning börjar. Reglerna är oförändrade, och klick på golvet fungerar som förut.
- **PICTURE** i inställningarna växlar mellan **CINEMA** och **CLASSIC**, den fasta vyn uppifrån. Valet sparas. Om datorn inte hinner med sänks bilden automatiskt under sändningen.
- Med Minskad rörelse i datorns inställningar står kameran still mellan rollbytena.
- Rättat: golv, scen och programledare saknade skuggor i den klassiska bilden efter besök i startmenyn. Hörlursbygeln låg tvärs över ansiktet.
- Nya porträtt av personalen på kontoret.

**Startmusik**

- På startskärmen spelas nu den nya inspelningen av *Shoptacular!* från Hearth of the Hollow med Treblo. Övriga menyer, lobbyn och sändningarna har kvar sin musik.

**Minispel i studion**

- Var och en av de åtta rollerna får ett eget spel i en liten tv mellan rollpanelen och sändningsbilden. Spela med G/H, mus eller RT och styrkorset. Vanliga rolluppgifter, försäljning och tid fortsätter.
- Vinster ger en bonus som passar rollen. Minispelens slumpval påverkar inte vilka händelser som inträffar i programmet. Rumsvärden avgör resultaten och synkar dem till spelarna. Använd samma uppdaterade bygge i hela vänrummet.
- First Show är oförändrad. I premiären börjar Host med det första tonvalet före minispelet.

**Egen prissättning**

- Host väljer mellan fem prisnivåer två gånger per produkt. Tonval och demonstrationer bygger förtroende och påverkar hur känsliga tittarna är för höga priser. Spelaren ser pris och ordertakt före beslutet.
- Tv:n, nya beställningar och leveransbonusar följer valt pris. Restorder behåller priset från köptillfället. Vid andra priser än ordinarie används varans inspelade köpuppmaning.
- I First Show får spelaren välja mellan tre erbjudanden. Alla kan nå övningens mål. Kvittot visar hur många mixrar som såldes till varje pris.

**Rollkort**

- Åtta roller får egna uppgifter i direktsändning. Två bockar ger högre ordertakt och ett nytt kort. Bonusen löper minst åtta sekunder och förlänger en aktiv bonus med fyra sekunder upp till 16 sekunder kvar.
- Extra uppgifter på studiogolvet, kamerahållning och 24 situationer för ljud, telefon, medvärd och lager.

**Startmenyn**

- Tv:n rör sig sakta och visar programledaren med tre olika varor. Diskreta reflexer runt menyn. Minskad rörelse ger stillbild.

- Fast logotyp, studioscen från Mom’s Garage och tydlig markering av det valda programmet. Knapparna ligger kvar när man för pekaren över dem. Laddningsbilden ryms även i små fönster före spelstart.

**Studion**

- Nya färgsteg, trägolv, scendekor och Channel 34-disk. Programledaren använder mimik och olika gester för de åtta tonlägena.
- I närbild syns mixerns rörliga vred och skum, brödrostens spak och robotdammsugarens lysande ögon. Vid en stark replik eller perfekt demonstration glimmar det kring produkten.

**Host**

- Alla 240 tonrepliker har nu ljud. Programledaren har företräde vid haverier och samtidiga kundkommentarer. Ljudnivån styr munnen och musiken dämpas under tal. Med trasig mikrofon hör spelaren repliken i studion som OFF MIC. De befintliga ElevenLabs-klippen ligger kvar.
- Välj ett av åtta tonlägen. Publikens önskemål, produktens karaktär och haverier påverkar vilka repliker som ger hype. Den som använder samma ton igen får färre nya beställningar tills nästa replik.
- Den valda repliken, responsen och ett råd syns efter valet. First Show lär ut tonvalet med tre knappar.
- Alla åtta valen fungerar med mus, tangentbord och handkontroll i solo och vänrum. Nya vänrum använder TV9.

**Wardrobe**

- Prova 70-talskläder i 3D i The Office. Sex kategorier, fyra modeller i varje, färgval och upplåsning med stjärnor. Ditt utseende sparas separat och följer med vid rollbyten i solo.
- Vänner ser ditt val i lobbyn och i studion, även efter lagbyte, roterande programledare och återanslutning.

**Inbjudningar**

- **Copy Code** kopierar rumskoden när spelet körs från en lokal fil. På webben kopierar **Copy Invite** en länk till samma bygge. Källbyggets rum och direktinbjudningar hålls åtskilda från v0.7.0.

**Versus**

- Team Gold möter ett datorstyrt Team Teal i två studior med gemensam publik. Högst försäljning vinner. Se båda beloppen och tittarandelen under hela matchen och jämför försäljningen per produkt efteråt.
- Versus i vänrum med upp till tre personer per lag. Egen rolltavla, programledare och utmärkelser för varje studio. Byt lag i lobbyn när det finns plats.
- Klockan, tv-bilden och nästa produkt följer reklampausen i båda studiorna även om en av dem tappade signalen precis före pausen.
- Esc på resultatskärmen går tillbaka till rätt läge i Versus, Daily Show och Telethon.

**Lästid i solo**

- Välj 75 eller 50 procent i **Show Speed** för mer tid att läsa och agera i Career och Quick Show. Det går att växla under paus och återgå till 100 procent utan att starta om sändningen.

**Musstyrning**

- Ett klick på paus, en replik eller en demonstration registreras även när klockan, regissörens varning eller NOW! ändras medan musknappen är nere. Håller du inne en gammal replik väljs inget svar på nästa fråga.

**Telethon**

- Nytt överlevnadsläge i solo. Håll sändningen i gång så länge som möjligt genom att sälja och hålla tittarnas hype över noll. Alla 30 varor är med innan tablån blandas på nytt.
- Egen tidsmätare, varning vid låg hype, bonus för skickade paket, frivilligt avslut och lokalt rekord. Reklampaus och förberedelser räknas bort.
- Spela Telethon med upp till sex personer i ett vänrum. Gemensam tid, roterande programledare och möjlighet för rumsvärden att avsluta sändningen men hålla rummet öppet. Lagtider påverkar inga solorekord.

**Prisfrågan**

- Reveal the Price ger alltid tre skilda belopp, även när två eller tre varor i sändningen har samma pris. Knapp och replik använder samma belopp.

**Nätspel**

- Gäster ser nu samma resultat som värden även precis vid sälj- och tittargränsen. Exempelvis kan 49,9999 procent av tittarna inte längre avrundas till en seger på gästens skärm.

**Daily Show**

- Ny soloutmaning med samma produkter och schemalagda händelser för hela UTC-dygnet. Säljmålen anpassas till produkterna. De fem bästa resultaten per dag sparas lokalt i webbläsarprofilen. Karriären påverkas inte.

**Första sändningen**

- First Show låter dig öva i garaget med regissören. Välj replik, tajma närbilden, städa i bild och avslöja priset. Ingen tidspress eller påverkan på din karriär.
- Efter repetitionen ser du ett kvitto med antal mixrar, pris, leveransbonus och avrundning. I Career visar kanalkontot hur försäljning, kostnader och intäkter påverkar saldot. Nollbelopp saknar plus- och minustecken.
- Mål och mätare följer laget genom sändningen. Resultatet visar seger eller förlust med förklaring, även när MegaMart tar hem tittarkampen.
- Solopremiären har tillfällig lagerhjälp, färre sidouppdrag och lägre ordertakt efter sex sekunders tystnad. Repliker och demonstrationer visar hur de påverkade hype. NOW följer det faktiska tidsfönstret även när kameran zoomar in tidigt.
- Startar du som Host i solo precis när produkten kommer på plats hinner Props gå ur bild innan sändningen börjar. Du behöver bara trycka en gång.
- Lågt lager utan personal ger en genväg till Loader i solo. Tre steg visar hur du fyller på. Du ser hur många väntande beställningar som skickades och hur mycket de gav. I andra soloprogrammet utan anställd Loader får du öva en vanlig leverans före den första felmärkta lådan.
- Varje roll har en egen kort instruktion i vänrummet och i pausmenyn. Lagets gemensamma mål syns redan innan spelarna gör sig redo. Regissören hjälper stödrollerna under förberedelserna.

**ElevenLabs-röster**

- Alla Kokoro-klipp är ersatta med 646 nya engelska klipp från ElevenLabs Eleven v4. Varje karaktär har en egen röst, totalt 19: programledaren, lagerchefen, regissören, kylskåpet, polisen, MegaMart, Royal Hotel, sex personer på första raden och sex kunder i telefon.
- Programledaren presenterar varje produkt med ett eget intro och kommer tillbaka med en egen räddningsreplik när ett haveri är löst. Priset läses i tre varianter.
- Varje produkt har två klagande kunder och en tackande kund i olika röster. Reaktionerna på första raden finns i tre tagningar, och publikens utrop i åtta röster.
- Vilken tagning som spelas styrs av händelsens tidpunkt, så alla datorer hör samma röst och ser samma textremsa.
- Röstbanken är 8 MB (32 kbit/s mono). Manuset finns i `voices/script.json`.

## v0.7.0

**19 december 2026 · M3 · Kampen om tittarna**

[Spela v0.7.0](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.7.0/) · [Röstprov](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.7.0/voices-sample.mp3) · [Garaget](docs/v0.7.0/garage.jpg) · [Gallerian](docs/v0.7.0/atrium.jpg) · [Rivalen](docs/v0.7.0/duel.jpg) · [Polisinsatsen](docs/v0.7.0/raid.jpg)

- Tre studior med åtta avsnitt var och totalt 72 stjärnor. MegaMart utmanar laget i tre bossändningar med en gemensam tittarmätare och leveranssabotage.
- Tio nya modeller med egna demonstrationer, repliker och följdfel tar katalogen till 30 produkter. Den animerade menyn från v0.6.1 visar hela sortimentet.
- Tre leverantörer, tre valbara sponsorer och ett alternativ utan sponsor. Egenskaper, erfarenhet, automatisk befordran, stress, kaffepaus och uppsägningar påverkar karriären. Äldre sparningar stöds.
- Alla gamla röstklipp ersatta. 227 nya syntetiska klipp genererade lokalt med Kokoro. Uppspelningen fungerar utan rösttjänst och textningen finns kvar.
- Hopp, snabbare löpning, trögare rörelser på halt golv och nya kroppsanimationer. Knuffar och slag mot demonstranter räknas när de syns i sändningen. Tre filmade ingripanden utlöser en polisinsats.
- Testat alla 24 avsnitt och 30 produktkedjor, både filmade och ofilmade ingripanden, sparning, kontrakt, startmeny och sex webbläsarsessioner via lokal PeerServer och TURN. Spel mellan olika hushåll återstår att prova.

HTML-filens SHA-256 är `54d536a63de47bc8543eef8a74d1218f26a48137a43f5c5cb139dd80228b8a3a`.

## v0.6.1

**19 december 2026 · Levande startmeny**

[Spela v0.6.1](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.6.1/) · [Startmenyn](docs/v0.6.1/title.jpg)

- Startmenyn pulserar i takt med basen i Shop-tacular!. Ljuset, strålkastarna, ljuskedjorna och loggan följer låten. Utan musik slår studion en lugn takt.
- Solstrålarna snurrar och studion förskjuts när musen rör sig. Loggans bokstäver faller in med en konfettismäll, tv:n slås på och knapparna glider in.
- Programledaren byter pose med ett hopp och kompisen studsar. Personal springer förbi eller tittar upp och vinkar. Konfetti med $ och ★ faller hela tiden och extra när man byter knapp.
- En ON AIR-remsa visar alla 20 produkter med pris. Tv-rutan i menyn visar 20 bilder per sekund. Minskad rörelse i systemet stänger av animationerna.
- Spelet i övrigt är oförändrat. Testat med hela testsviten i Chrome for Testing 141 med mjukvarurendering.

HTML-filens SHA-256 är `06d502f5b2abc2697afad08ae3be4949e0f883447232f4c34cd4340d822533b4`.

## v0.6.0

**19 december 2026 · Studio Mayhem**

[Spela v0.6.0](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.6.0/) · [Kund på scen](docs/v0.6.0/customer.jpg) · [Kedjereaktion](docs/v0.6.0/chain.jpg) · [Dagens anställd](docs/v0.6.0/team-results.jpg)

- Välj **8** i Quick Show för Studio Mayhem. Sändningen börjar med en felmärkt låda, tomt lager och åtta väntande beställningar. Händelserna finns också i vanliga sändningar.
- Alla 20 produkter kan starta en kedjereaktion. Studion visar vad Cleanup behöver få bort, hur lång tid som återstår och vem som kan reparera följdfelet. Sex typer av följdfel påverkar olika roller.
- Mystery Delivery låter Loader returnera en felmärkt låda eller packa om den till ett specialerbjudande för Host. Missnöjda kunder kan avbryta sändningen med en skylt. Loader och Co-host kan rädda situationen.
- Skandal-TV ger bonus för två sekunders bilder av en olycka. När Royal Hotel ringer kan Host, Camera och Phones tillsammans vinna 100 beställningar.
- Dagens anställd räknar personliga insatser över flera roller. Vid 18 poäng får laget en extra karriärbonus på 150 dollar.
- Testat med alla 20 kedjor i tre förlopp, en hel Studio Mayhem-sändning, fem karriäravsnitt och sex lokalt anslutna Chromium-sessioner. Kontrollerat inbjudningslänkar på en lokal kopia av Pages, röstuppspelning i uppackad ZIP och versionsmenyn. Spel mellan olika hushåll återstår att prova.

HTML-filens SHA-256 är `dabb81272e3ba991ac4caf77d3440b65105339d8a2b9d812e462d8efea0279de`.

## v0.5.0

**19 december 2026 · Publiken, produkterna och paketen**

[Spela v0.5.0](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.5.0/) · [Larm i studion](docs/v0.5.0/alarm.jpg) · [Tomt lager](docs/v0.5.0/stockout.jpg) · [Resultat](docs/v0.5.0/results.jpg)

- Katalogen har 20 produkter. Åtta nya modeller har egna haverier. Quick Show får Backyard Panic, Pet Parade, Future Living och Lucky Dip. Både åtta och tolv produkter i äldre sparningar stöds.
- 150 syntetiska engelska röstklipp med textning, volymeffekter, utrop och en separat inställning för tal. Nya effekter, publikanimationer och larm i båda vyerna gör olyckorna tydligare.
- 16 sekunders Comeback ger tolv beställningar när tre roller hjälper varandra. Nya tidsbegränsade uppdrag, reparationer, samtal och rollbonusar påverkar ordertakten.
- Lagerhanteringen kopplar försäljning till leverans. Restorder kan räddas av telefonisten och lagerpersonalen. Avbokningar, bonus och skickade paket visas vid slutet av varje sändning.
- Testat med alla tjugo produktolyckor, sju Quick Show-val, fem karriäravsnitt, båda äldre sparformaten, röstuppspelning i Chromium och sex webbläsare anslutna via lokal PeerServer och TURN. Använd samma version för hela gruppen. Nät mellan olika hushåll har inte testats.

HTML-filens SHA-256 är `6d44f13bfafdea264efecdb8c540d88a39a9723af4f80c0392571237f3546720`.

## v0.4.0

**18 december 2026 · Handkamera och studiomusik**

[Spela v0.4.0](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.4.0/) · [Handkamera](docs/v0.4.0/camera.jpg) · [Publiken](docs/v0.4.0/crowd.jpg) · [Kontoret](docs/v0.4.0/office.jpg)

- Kameramannen kan gå genom studion, filma fritt, zooma och följa scen eller publik. Tv-bilden, synlig röra och försäljningen utgår från samma kameravinkel i solo och online.
- Treblos båda låtar växlar med spelläget. Musiken loopar, tonas in och ut, och kan tystas eller justeras separat. Uppackade spel behöver mappen `music` bredvid HTML-filen.
- Rörliga roller kan gripa tag i varandra och lösa föremål, knuffa, kasta och bryta sig loss. Studion har fått en axelkamera, fler kulisser, taklampor, scengolv med ljuseffekter och kontaktskuggor.
- **Disco Mop**, **Self-Stirring Pot**, **Glow Paint** och **Karaoke Mic** har egna modeller, repliker, demonstrationer och olyckor. Programledaren kan välja tema i Quick Show och välja mellan att dubbla ordertempot och att ge plats åt publiken.
- Karriären läser in sparfiler med åtta produkter och utökar katalogen till tolv. Spela vidare i samma webbläsarprofil.
- Testat med alla fem karriäravsnitt, båda låtarna, handkameran, föremål och grepp samt sex lokala Chromium-sessioner med WebRTC. Publik signalering och nät mellan olika hushåll återstår att provspela.

HTML-filens SHA-256 är `8dd8e2ea44b70843715b7c412a48d9906f4c05847cff0f457abb4621129ab011`.

## v0.3.0

**18 december 2026 · M2 · Spela med vänner**

[Spela v0.3.0](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.3.0/) · [Lobby](docs/v0.3.0/lobby.jpg) · [Sändning](docs/v0.3.0/online.jpg) · [Lagresultat](docs/v0.3.0/team-results.jpg)

- WebRTC för 1–6 personer, sexställiga rumskoder, inbjudningslänkar och manuell parkoppling. Värden kör en gemensam sändning med åtta roller.
- Spelare kan ansluta mitt i sändningen, byta jobb med varandras godkännande och lämna över till anställda bottar. Värden kan låsa roller och låta programledarjobbet rotera. Svårighet och antal produkter anpassas till gruppen.
- Quick Show och värdens karriär stöds. Tidigare sparformat och arkiverade spelversioner finns kvar.
- Testat lokalt med sex Chromium-sessioner, en sjunde som nekades plats, frånkoppling, återinträde, rollbyten, gemensamt resultat, ny lobby, direkt parkoppling och separat sparning. Den publika PeerJS-anslutningen kunde inte verifieras från testmiljön.

HTML-filens SHA-256 är `25c09944e44f1e0b18a9624d98d2ed52e5d4fef47024d2dd5fcbc05fc2e369be`.

## v0.2.0

**18 december 2026 · M1 · Fem kvällar på Channel 34**

[Spela v0.2.0](https://eliasjmark.github.io/SHOPTACULAR/docs/v0.2.0/) · [Kontoret](docs/v0.2.0/office.jpg) · [Sändningen](docs/v0.2.0/studio.jpg) · [Resultatet](docs/v0.2.0/results.jpg)

- Alla åtta roller är spelbara. Fem nya produkter har egna repliker, demonstrationer och haverier. Fyra typer av händelser tillkommer. Insamlade föremål går att sälja i finalen.
- Fem avsnitt med stjärnor och bonusmål. Kontor för anställning, utbildning, produktval och ekonomi. Automatisk lokal sparning med versionsnummer.
- Testerna spelade igenom alla fem avsnitten i följd med startbemanningen. De gav 2, 2, 2, 2 och 1 stjärna med slumpfrö 13 och rätt svar fyra sekunder in i varje replik. Det visar att avsnitten går att klara och säger inget om en ny spelares svårighetsgrad.
- Chromium och Playwright kontrollerade köp, karriärresultat, omladdning, upplåsning, omspel och snabbspel. Testerna omfattar även styrning av roller, kamerans synlighet, lokal server och simulerad handkontroll i menyn.
- GitHub Pages öppnar v0.2.0 från rotadressen. Prototypen v0.1.0 ligger kvar oförändrad.

HTML-filens SHA-256 är `843eae5d4939dd1f7a1fe3bf312d83fd28e38ab937fc210a81d4d5f555d348bb`.

## v0.1.0

**18 december 2026 · M0 · Channel 34**

Första spelbara soloversionen. Välj repliker, tajma produktdemonstrationer, byt mellan tre roller och rädda sändningen. Tre produkter har var sitt haveri. Kameran påverkar hype och försäljning. En sändning avslutas med resultat, stjärnor och möjlighet att spela igen.

- [Provspela ZIP](https://github.com/Eliasjmark/SHOPTACULAR/raw/refs/heads/main/docs/v0.1.0/SHOPTACULAR-v0.1.0.zip)
- [Studio](docs/v0.1.0/studio.jpg) · [TV-bild](docs/v0.1.0/broadcast.jpg) · [Resultat](docs/v0.1.0/results.jpg)
- Testad i Chromium med Playwright. I den reproducerbara botsändningen med slumpfrö 1 blev det 664 beställningar, 23 973 dollar avrundat och två stjärnor. Spelaren kan få andra resultat.
- Testerna omfattar också sikt bakom disken, röra utanför bild, nödsändning, manuell rekvisita och städning, simulerad handkontroll i menyn samt lokal server med två anslutningar.
- Kvar att testa på fysisk utrustning är handkontrollens känsla, prestanda och balans vid mänskligt spel. Inget publikt flerspelarläge eller karriärsparande i denna version.

HTML-filens SHA-256 är `83e2769bb3460afdae11785ceb67dff7b2c53ed14f355867cc3709d7e7dd9d5f`.
