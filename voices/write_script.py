"""Builds the full SHOPTACULAR voice script: key, voice, prompt (with v4 audio tags) and subtitle."""
import json, re, sys

show = json.load(open(sys.argv[1]))
P = show["products"]

V = dict(
    host="dHd5gvgSOzSfduK4CvEg",      # Ed - Late Night Announcer
    fridge="54Cze5LrTSyLgbO6Fhlc",    # Cat - Droll and Dry
    loader="y3UNfL9XC5Bb5htg8B0q",    # Beth - bold western
    police="TxWZERZ5Hc6h9dGxVmXa",    # Jerry B. - Military Commander
    director="si0svtk05vPEuvwAW93c",  # Blondie - Intense Woman
    rival="zYcjlYFOd3taleS0gkk3",     # Inferno - Arrogant Villain
    hotel="7cOBG34AiHrAzs842Rdi",     # Tarquin - Distinguished Gentleman
)
FRONT = [  # front row audience
    ("jen", "a5zfmqTslZJBP0jutmVY"),
    ("terry", "wo6udizrrtpIxWGp2qJk"),
    ("amanda", "QzgYVYSNBgksoEWDkpKt"),
    ("jimbo", "YLbQE9U7P1K6rBNJWNSv"),
    ("bob", "KTPVrSVAEUSJRClDzBw7"),
    ("gigi", "n7Wi4g1bhpw4Bs8HK5ph"),
]
CALLERS = [  # customers on the phone
    ("bubba", "YEkUdc7PezGaXaRslSHB"),
    ("morganna", "7NsaqHdLuKNFvEfjpUno"),
    ("lyan", "tnVKC6NjwhdRxoQIfKue"),
    ("vinnie", "QzTKubutNn9TjrB7Xb2Q"),
    ("surfer", "rHWSYoq8UlV0YIBKMryp"),
    ("chloe", "xNtG3W2oqJs0cJZuTyBc"),
]
out = []
def add(key, voice, prompt):
    text = re.sub(r"\[[^\]]*\]\s*", "", prompt).strip()
    out.append(dict(key=key, voice=voice, prompt=prompt, text=text))

# ---------- Host: product pitches, three price reads, intros and comebacks ----------
TAGS = ["[excited]", "[dramatically]", "[mischievously]", "[warmly]", "[shouting]"]
SPECIAL = {(2, 2): "[laughs]", (12, 2): "[panicked]", (16, 2): "[trembling voice]", (18, 2): "[sarcastic]",
           (20, 2): "[panicked]", (23, 2): "[shouting]", (27, 2): "[nervous]", (29, 2): "[nervous]",
           (13, 1): "[softly]", (26, 2): "[panicked]", (25, 2): "[surprised]", (22, 2): "[laughs]"}
for i, p in enumerate(P):
    for j, line in enumerate(p["lines"]):
        add(f"p{i}.{j}", V["host"], SPECIAL.get((i, j), TAGS[j]) + " " + line)
    price = f"${p['price']:.2f}"
    add(f"p{i}.5", V["host"], f"[excited] Tonight only, {price}!")
    add(f"p{i}.5~1", V["host"], f"[dramatically] All of this... for just {price}!")
    add(f"p{i}.5~2", V["host"], f"[shouting] Only {price}! Operators are standing by!")

INTRO = [
    ("Good evening, Channel 34! Tonight, the Ultra Blender 3000!", "Who's thirsty? Say hello to the Ultra Blender 3000!"),
    ("Rise and shine, America! It's the Turbo Toast!", "Breakfast lovers, this one's for you. The Turbo Toast!"),
    ("Put your feet up, folks. The Robo-Vac Deluxe is here!", "Tired of vacuuming? Meet the Robo-Vac Deluxe!"),
    ("Ladies and gentlemen... the Hair-O-Matic!", "Bad hair day? Not anymore! Here's the Hair-O-Matic!"),
    ("Hold on to your hats. It's Bouncy Boots!", "Feeling a little flat? Try Bouncy Boots!"),
    ("Is it hot in here? It's time for the Chill-O-Fan!", "Beat the heat with the Chill-O-Fan!"),
    ("Chocolate lovers, gather round. The Fondue Fountain!", "Get your strawberries ready. It's the Fondue Fountain!"),
    ("Is everybody ready to party? The Foam Party 9000!", "Bath time will never be the same. Foam Party 9000!"),
    ("Get down and clean up! It's the Disco Mop!", "Housework just got groovy. Meet the Disco Mop!"),
    ("Something smells good. It's the Self-Stirring Pot!", "Put down that spoon, folks. The Self-Stirring Pot!"),
    ("Lights off, folks. Here comes Glow Paint!", "Make your walls shine with Glow Paint!"),
    ("Is this thing on? It's the Karaoke Mic!", "Calling all superstars. The Karaoke Mic!"),
    ("Stand back, everyone. The Walk-Behind-Me Mower!", "Lawn day just got easier. The Walk-Behind-Me Mower!"),
    ("Please welcome the most loyal pet in America. The Pet Rock Pro!", "Sit. Stay. Behold the Pet Rock Pro!"),
    ("Pack your sleeping bags. It's the Instant Tent!", "Camping in one second flat? The Instant Tent!"),
    ("Here kitty, kitty! It's the Laser Cat Toy!", "Bored cat? Meet the Laser Cat Toy!"),
    ("Relax, America. The Massage Chair 70 is here!", "Take a load off with the Massage Chair 70!"),
    ("Your breakfast has wings! It's the Hover Tray!", "Room service, anyone? The Hover Tray!"),
    ("The future is cold. The Smart Fridge 1977!", "It talks. It chills. It's the Smart Fridge 1977!"),
    ("Protect your petunias with the Garden Gnome Guard!", "Small guard, big heart. The Garden Gnome Guard!"),
    ("Movie night starts now. The Pop Star Popper!", "Who wants popcorn? Pop Star Popper!"),
    ("Good morning, sunshine! The Sunrise Juicer!", "Squeeze the day with the Sunrise Juicer!"),
    ("Say cheese, America! The Instant Portrait!", "Every moment, in your hand. The Instant Portrait!"),
    ("Wakey wakey, folks! It's Rise and Shine!", "Sleepyheads, beware. Rise and Shine!"),
    ("Brr! Grab your scarves. The Snow Cone King!", "Summer's coolest treat. The Snow Cone King!"),
    ("Money talks, and tonight it counts. The Cash Commander!", "Small business owners, listen up! The Cash Commander!"),
    ("New hair, who dis? The Wig Whirler!", "A new hairdo at the flick of a switch. The Wig Whirler!"),
    ("Mission control, we are go! The Orbit Junior!", "Little astronauts, this one's for you. Orbit Junior!"),
    ("Dim the lights, baby. The Lava Lounge!", "Groovy vibes, coming right up. The Lava Lounge!"),
    ("Sweet news, America! It's the Honey Express!", "Buzz on over for the Honey Express!"),
]
SAVE = [
    ("And that's why we include a spare lid!", "A little foam never hurt anybody!"),
    ("See? Toast that comes to YOU!", "Breakfast is served... everywhere!"),
    ("It just wanted to show you the whole studio!", "Back in its dock. What a good little robot!"),
    ("Now THAT is volume, folks!", "Static is just extra personality!"),
    ("Those springs have a lifetime warranty!", "Ha! Everybody's bouncing tonight!"),
    ("Who needs a script anyway?", "Fresh air, fresh deals!"),
    ("Chocolate on the floor means it works!", "We'll call that a free sample!"),
    ("Now that's what I call a bubble bath!", "The party never stops at Channel 34!"),
    ("Records cleaned, floor polished!", "That's what we call a dance floor!"),
    ("Soup's on... and on, and on!", "A little extra seasoning for the crew!"),
    ("Look at that floor shine!", "Glowing results, guaranteed!"),
    ("Back on the stand. What a voice!", "Feedback means it loves you!"),
    ("He's just very enthusiastic about grass!", "Mower back in the garage. Nobody panic!"),
    ("You see? They're THAT popular!", "Phone lines are on fire for this rock!"),
    ("Camping indoors is the new camping outdoors!", "Folds back up in seconds!"),
    ("That cat has excellent taste!", "Nine lives, zero regrets!"),
    ("My spine has never been happier!", "Okay... I can feel my teeth again!"),
    ("Every cup accounted for!", "Clear for landing, folks!"),
    ("It's not rude, it's honest!", "Please excuse my fridge. It's had a long day!"),
    ("He's guarding a different garden now!", "There he is! Back on duty!"),
    ("Free popcorn for the front row!", "Pop goes the profit!"),
    ("Fresh juice for the whole studio!", "Vitamin C, delivered at high speed!"),
    ("Now THAT is a photo opportunity!", "Flash, flash, hooray!"),
    ("I've never been more awake in my life!", "Silence! Beautiful, beautiful silence!"),
    ("Ice to see you, folks!", "Skating rink included at no extra charge!"),
    ("Don't worry, it's all accounted for!", "Money can't buy happiness, but this sure counts it!"),
    ("Wig found, crisis averted!", "Hair today, back tomorrow!"),
    ("We have lift off... and we have landed!", "Houston, we've fixed the problem!"),
    ("Hot wax, cool vibes!", "Mood lighting restored!"),
    ("The bees love it, and so will you!", "Sweet, sweet success!"),
]
INTROTAG = ["[excited]", "[dramatically]"]
SAVETAG = ["[laughs] ", "[excited] "]
for i in range(30):
    for v in range(2):
        add(f"intro{i}" + ("~1" if v else ""), V["host"], INTROTAG[v] + " " + INTRO[i][v])
        add(f"save{i}" + ("~1" if v else ""), V["host"], SAVETAG[v] + SAVE[i][v])

# ---------- Front row reactions: three per product ----------
OOPS = [
    ("My dress! It's covered in foam!", "Somebody grab a mop!"),
    ("Did it just fire a bagel at me?", "Duck! Incoming toast!"),
    ("It's heading for the exit!", "Come back here, you little rascal!"),
    ("My hair is standing straight up!", "I just got a shock off my own chair!"),
    ("I've been hit by a spring!", "Watch out, it's bouncing everywhere!"),
    ("Where are my notes going?", "I can't hold on to my hat!"),
    ("There's chocolate on my shoes!", "Is it raining fondue?"),
    ("I've lost my husband in the suds!", "I've got bubbles up my nose!"),
    ("That record nearly took my head off!", "Someone stop the music!"),
    ("Hot soup! Hot soup!", "That's my good blouse!"),
    ("Are my hands glowing?", "Don't step in the puddle!"),
    ("My ears are ringing!", "Somebody unplug it!"),
    ("Run for your lives!", "It's eating the carpet!"),
    ("Is that the phone ringing again?", "I want a rock too!"),
    ("I can't see a thing!", "Who put a tent on my head?"),
    ("That cat's got the merchandise!", "Here kitty, kitty, kitty!"),
    ("He's vibrating right out of his chair!", "Is it an earthquake?"),
    ("Coffee coming in hot!", "There goes my cup!"),
    ("[sarcastic] Is that a tie or a napkin?", "[sarcastic] I've seen better ratings in the vegetable drawer."),
    ("Where did the gnome go?", "That gnome is staring at me!"),
    ("Popcorn in my hair!", "It's raining popcorn!"),
    ("I just got hit by an orange!", "Fresh juice, all over me!"),
    ("I'm seeing spots!", "My eyes! My eyes!"),
    ("Make it stop ringing!", "I'm awake, I'm awake!"),
    ("I can't feel my feet!", "Whoa! Whoa! It's so slippery!"),
    ("It's raining dollars!", "Finders keepers!"),
    ("That wig just landed on me!", "Is that a hairpiece or a squirrel?"),
    ("Houston, we have a problem!", "It went right through the ceiling!"),
    ("It's dripping everywhere!", "Ow! That's hot!"),
    ("Bees! Bees!", "Something just buzzed in my ear!"),
]
OOPSTAG = ["[shocked]", "[surprised]", "[shouting]"]
for i, p in enumerate(P):
    lines = [p["reaction"], *OOPS[i]]
    for v, line in enumerate(lines):
        key = f"oops{i}" + (f"~{v}" if v else "")
        if i == 18:  # the fridge heckles in its own voice
            add(key, V["fridge"], line if line.startswith("[") else "[sarcastic] " + line)
        else:
            add(key, FRONT[(i + v * 2) % 6][1], OOPSTAG[v] + " " + line)

# ---------- Customers on the phone ----------
GENERIC = dict(
    missing=["[angry] Where is my order? I paid for express delivery!",
             "[annoyed] Hello? I ordered three weeks ago!",
             "[frustrated] I've been on hold for an hour. Where's my package?",
             "[angry] My mailman says there's nothing for me. Again!",
             "[whining] I ordered it for my birthday. My birthday was Tuesday!",
             "[annoyed] Excuse me, but my box never came."],
    late=["[frustrated] My package still has not arrived!",
          "[angry] It's late. Very, very late!",
          "[sighs] Still waiting. Still waiting. Still waiting.",
          "[annoyed] Your delivery truck drove right past my house!",
          "[frustrated] You said two days. It's been two weeks!",
          "[angry] I want to speak to your manager!"],
    cancel=["[angry] Forget it. Cancel my order!",
            "[frustrated] That's it. I'm done. Cancel it!",
            "[angry] I'm switching channels. Cancel everything!",
            "[sighs] You know what? Never mind. Cancel.",
            "[angry] I'll buy it at the mall. Cancel!",
            "[annoyed] Cancel the order and lose my number!"],
    saved=["[happy] Oh, my parcel is here. Thank you!",
           "[excited] It's here! It's finally here!",
           "[relieved] Oh, thank goodness. The box just arrived!",
           "[happy] The delivery man is at my door. You're the best!",
           "[excited] Got it! I'm telling all my friends!",
           "[warmly] Everything arrived. You've got a customer for life!"],
    calm=["[sighs] I can wait a little longer.",
          "[calmly] Okay, okay. I'll hold.",
          "[relieved] Well, since you asked so nicely...",
          "[sighs] Fine. But only because I like the show.",
          "[calmly] Take your time. I'm not going anywhere.",
          "[softly] Alright, dear. I'll be patient."],
    protest=["[angry] Hey! Keep your hands off me!",
             "[shouting] Don't you push me!",
             "[angry] I'm calling my lawyer!",
             "[shouting] I'm a paying customer!",
             "[angry] Watch it, buddy!",
             "[shouting] Get your hands off my coat!"],
)
for key, lines in GENERIC.items():
    for v, line in enumerate(lines):
        add(key + (f"~{v}" if v else ""), CALLERS[v][1], line)

ASK = [  # product-specific complaint, then product-specific thank you
    ("Where is my Ultra Blender? My smoothies are getting warm!", "My blender's here! Smoothies for everyone!"),
    ("I've been waiting all week for my Turbo Toast!", "The toaster came! Breakfast is saved!"),
    ("My Robo-Vac never showed up. Did it run away too?", "My Robo-Vac is here, and it's already cleaning!"),
    ("Where's my Hair-O-Matic? I have a date tonight!", "My Hair-O-Matic arrived just in time!"),
    ("I ordered Bouncy Boots, not a bouncing delivery date!", "My boots arrived! Boing, boing!"),
    ("My house is roasting. Where's my Chill-O-Fan?", "Ah, the fan is here. Sweet, cool air!"),
    ("My guests are here, and my Fondue Fountain isn't!", "The fountain arrived! Dessert is saved!"),
    ("Where's my Foam Party? The party's tonight!", "The Foam Party is here! Let's get bubbly!"),
    ("No Disco Mop yet, and my floors are filthy!", "My Disco Mop is here! Let's boogie!"),
    ("I'm hungry, and my Self-Stirring Pot is still missing!", "The pot came! Soup's on!"),
    ("Where's my Glow Paint? It's getting dark in here!", "My Glow Paint's here. The bedroom will glow!"),
    ("My karaoke night is ruined. Where's my mic?", "My mic is here! Mic check, one, two!"),
    ("My lawn is a jungle. Where is my mower?", "The mower's here, and it's already following me!"),
    ("I've been waiting for my rock for days!", "My rock arrived. I'm naming him Rocky!"),
    ("We leave for camping tomorrow. Where's my tent?", "The tent came! It popped up in the hallway!"),
    ("My cat is bored, and so am I!", "The laser came! The cat is going crazy!"),
    ("My back hurts. Where's my Massage Chair?", "My chair came! Ahhh, that's the spot!"),
    ("Breakfast in bed is waiting on my Hover Tray!", "The Hover Tray came! It's floating!"),
    ("My new fridge hasn't shown up. My milk is getting warm!", "My fridge is here. It already insulted me!"),
    ("My garden is unguarded! Where's my gnome?", "My gnome is here. He's watching the roses!"),
    ("Movie starts in ten minutes. Where's my popper?", "Popper's here! Pass the butter!"),
    ("My oranges are waiting for that juicer!", "The juicer came! Fresh juice every morning!"),
    ("Grandma's birthday is tomorrow. Where's my camera?", "The camera came! Say cheese, Grandma!"),
    ("I overslept, because my alarm clock never came!", "My alarm clock came! I'll never be late again!"),
    ("It's ninety degrees. Where's my Snow Cone King?", "Snow cones for the whole block!"),
    ("My cash register is waiting for that Cash Commander!", "The Cash Commander is here! Let's count!"),
    ("My wig whirler is missing, and so is my hair!", "The Wig Whirler came! New hair, new me!"),
    ("My son wants his rocket. He's counting down!", "The rocket came! Three, two, one!"),
    ("My living room needs that Lava Lounge!", "The lava lamp is here. Very groovy!"),
    ("Where's my honey? My tea is getting cold!", "The honey came! Sweet!"),
]
for i, (a, b) in enumerate(ASK):
    add(f"ask{i}", CALLERS[i % 6][1], "[frustrated] " + a)
    add(f"thanks{i}", CALLERS[(i + 3) % 6][1], "[happy] " + b)

ASK2 = [  # a second caller per product complains in another voice
    "I paid for a blender, not a waiting list!",
    "Still no toaster. I'm eating cold bread!",
    "My floors are a mess. Where's that Robo-Vac?",
    "My hair is a disaster. Send the Hair-O-Matic!",
    "My kids want to bounce. Where are the boots?",
    "I'm melting over here! Where's the fan?",
    "I've got melted cheese and no fountain!",
    "The neighbours are waiting. Where's the foam?",
    "I want to dance and clean. Where's my mop?",
    "I've been stirring this soup for an hour!",
    "I can't find my bed in the dark. Where's the paint?",
    "I've been practising all week. Where's my mic?",
    "The grass is taller than my dog!",
    "Where's my Pet Rock? He's late for his walk!",
    "We'll sleep in the car unless that tent shows up!",
    "My cat keeps staring at me. Where's the laser?",
    "My shoulders are in knots. Where's my chair?",
    "My toast is cold, and my tray is missing!",
    "My old fridge just died. Where's the new one?",
    "My roses are nervous. Where's the gnome?",
    "Movie night is ruined. Where's the popcorn?",
    "I'm squeezing oranges by hand like an animal!",
    "Family photo's tomorrow. Where's that camera?",
    "I missed work again! Where's my alarm clock?",
    "The kids are melting. Where's the Snow Cone King?",
    "My till is a shoebox. Where's the Cash Commander?",
    "Wedding's tomorrow, and no Wig Whirler!",
    "My son built a launch pad. Where's the rocket?",
    "My living room is so boring. Where's the lamp?",
    "My toast is naked! Where's my honey?",
]
for i, a in enumerate(ASK2):
    add(f"ask{i}~1", CALLERS[(i + 2) % 6][1], "[annoyed] " + a)

# ---------- Studio and outside characters ----------
ONE = dict(
    packed=(V["loader"], ["[confident] Orders out. Keep them coming!", "[excited] Truck's loaded. Ship it!",
                          "[confident] Another batch on the road!", "[laughs] That's a full truck. Sell me some more!"]),
    police=(V["police"], ["[shouting] Police! Step away from the customer!", "[shouting] Freeze! Nobody touches the merchandise!",
                          "[shouting] This is the police. Hands where I can see them!", "[stern] Alright, show's over. Everybody calm down!"]),
    warning=(V["director"], ["[panicked] We're still on the air! Cut away!", "[shouting] Camera two, get off that! Now!",
                             "[panicked] Not on live television! Cut! Cut!", "[angry] Somebody get that off my screen!"]),
    rival=(V["rival"], ["[smugly] Still watching Channel Thirty Four? Try Mega Mart!",
                        "[smugly] Why wait for delivery? Mega Mart has it in stock!",
                        "[laughs] Mega Mart. Cheaper, faster, and nothing ever explodes.",
                        "[smugly] Tired of dead air? Switch to Mega Mart!",
                        "[mischievously] Mega Mart prices are so low, it's almost criminal.",
                        "[smugly] Channel Thirty Four? Never heard of them."]),
    signed=(V["hotel"], ["[warmly] We'll take a hundred. Can you deliver?", "[warmly] The Royal Hotel would like to place a rather large order.",
                         "[pleased] Splendid. Send two hundred to the Royal Hotel.", "[warmly] Our guests simply adore it. We'll take the lot!"]),
)
for key, (voice, lines) in ONE.items():
    for v, line in enumerate(lines):
        add(key + (f"~{v}" if v else ""), voice, line)

# ---------- Crowd one-shots, eight voices each ----------
CROWD = dict(oh="[surprised] Oh!", wow="[amazed] Wow!", hey="[shouting] Hey!", yay="[excited] Yeah!",
             cheer="[cheering] Woo hoo!", gasp="[gasps] Oh, no!")
crowd_voices = [v for _, v in FRONT] + [CALLERS[1][1], CALLERS[2][1]]
for key, line in CROWD.items():
    for v, voice in enumerate(crowd_voices):
        add(key + (f"~{v}" if v else ""), voice, line)

keys = [e["key"] for e in out]
assert len(keys) == len(set(keys))
json.dump(out, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
chars = sum(len(e["prompt"]) for e in out)
print(len(out), "clips", chars, "chars", chars / 2, "credits")
