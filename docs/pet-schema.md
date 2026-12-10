# Pocket pet: the `pet` part of a language file

What your pet says, and the care verbs that answer it. The game is in `js/games/pet.js`;
`checkPack` in `js/core/languages.js` checks this format when a file loads (`node tools/check.js`).

## The shape

```json
"pet": {
  "say":   "¡Hola!",
  "verbs": { "<key>": {"w": "comer", "en": "to eat", "lv": 1, "m": "food", "face": "eat", "act": "eat"}, ... },
  "lines": [ {"n": "<verb key>", "t": "Tengo hambre.", "en": "I'm hungry.", "w": [], "k": "...", "tf": "..."}, ... ],
  "did":   [ {"n": "play", "t": "...", "en": "...", "yes": "{name} ...", "no": "{name} ...", "w": []}, ... ],
  "near":  [ ["eat", "cook", "snack"], ... ]
}
```

### `verbs`: the care verbs (the answers)

The key is a short English id; the same key in every language means the same care action.

| field | required | meaning |
|---|---|---|
| `w` | yes | The verb exactly as it is written in `words` (a card must exist, e.g. in `verb` or `verb2`). It is the answer tile and is recorded as practice for that card. |
| `en` | yes | English meaning, `to …`. Shown after answering ("Fini wanted to …" uses it without "to"). |
| `lv` | no (1) | Difficulty level that adds this verb: 1, 2, 3 or 4. Levels are cumulative: level 3 uses every verb with `lv` 1–3. |
| `m` | yes for new keys | The meter it fills: `food`, `energy`, `fun`, `clean`, or `wish` (the fifth meter, levels 3–4 only). The nine original keys (`eat drink sleep play run swim wash read listen`) have built-in meters and need no `m`. |
| `face` | no | `sleep` (eyes closed while asking and after), `eat` (munching face after a right answer). |
| `act` | no | Which animation plays after a right answer: `eat`, `drink` or `play` (the only three that exist). Without it the pet just looks happy. |

Level sizes used by Spanish and German: level 1 = 9 verbs, level 2 = 18, level 3 = 27, level 4 = 40
(new verbs per level: 9, 9, 9, 13). Any language may use other sizes.

### `lines`: what the pet says (the questions)

| field | required | meaning |
|---|---|---|
| `n` | yes | The verb key it asks for. Every verb needs at least one line, ideally 2–3. |
| `t` | yes | The sentence in the language, A1–A2, natural, spoken by the pet ("I", present tense). It must point clearly to its verb (or to a verb in the same `near` group). Avoid writing the answer verb itself or another pool verb into the sentence. |
| `en` | yes | English translation, shown after answering and as a hint. |
| `w` | yes (may be `[]`) | Card words in the sentence (exact `w` from `words`) that are recorded as practice. |
| `tf` | no | The same sentence when the pet is a "she", for languages where adjectives agree (es `cansado` → `cansada`, fr `fatigué` → `fatiguée`). Without it `t` is used for both. |
| `k` | no | The word whose memory hook is offered as the hint. |

### `did`: bonus true/false questions (unchanged)

The pet tells you about its day; the player says whether `yes`/`no` (with `{name}`) matches.

### `near`: verbs that could both be right

Each group lists verb keys that could sensibly answer the same line (e.g. "Tengo frío" could be
*abrigarse* or *vestirse*). A verb is never offered as a wrong option for a line whose verb shares a
group with it, so sensible alternatives can never be marked wrong. Built-in groups
`[play, run, swim]` and `[swim, drink, wash]` always apply.

## How the levels work in the game

- "How tricky?" sits next to "How long a visit?" on the set-up screen.
- Levels 1 and 2 are open from day 1. Level 3 opens on day 3 (baby), level 4 on day 7 (small); before
  that the step shows a lock and "opens on day N".
- A level is offered only if the language has at least one verb (with a line) for every level up to it;
  otherwise it shows "coming soon for this language". A saved level that is no longer open falls back
  to the highest open one.
- Each round picks a need, weighted towards the emptiest meter, from the level's pool; the three wrong
  options come from the same pool, minus anything in the right verb's `near` groups.
- Levels 3 and 4 show the fifth meter, **Wishes** (star). It drifts down like the others.

## Writing content

Write it, then do a separate review pass (grammar, agreement, does the line clearly ask for its
verb, could a distractor also be right → add a `near` group). Add any missing verb to the END of the
right `words` group with `f1`, `x`, `hk` (containing `[en]`) and `nt`, then run
`python3 tests/smoke.py --update-ids`.

## The full Spanish example

Spanish (`languages/es/language.json`), all four levels: 9 + 9 + 9 + 13 verbs, 89 lines.

```json
"pet": {
  "say": "¡Hola!",
  "verbs": {
   "eat": {"w": "comer", "en": "to eat"},
   "drink": {"w": "beber", "en": "to drink"},
   "sleep": {"w": "dormir", "en": "to sleep"},
   "play": {"w": "jugar", "en": "to play"},
   "run": {"w": "correr", "en": "to run"},
   "swim": {"w": "nadar", "en": "to swim"},
   "wash": {"w": "lavarse", "en": "to wash yourself"},
   "read": {"w": "leer", "en": "to read"},
   "listen": {"w": "escuchar", "en": "to listen (to music)"},
   "rest": {"w": "descansar", "en": "to rest", "lv": 2, "m": "energy", "face": "sleep"},
   "dance": {"w": "bailar", "en": "to dance", "lv": 2, "m": "fun", "act": "play"},
   "walk": {"w": "pasear", "en": "to go for a walk", "lv": 2, "m": "fun"},
   "shower": {"w": "ducharse", "en": "to have a shower", "lv": 2, "m": "clean"},
   "teeth": {"w": "cepillarse los dientes", "en": "to brush your teeth", "lv": 2, "m": "clean"},
   "cook": {"w": "cocinar", "en": "to cook", "lv": 2, "m": "food", "face": "eat", "act": "eat"},
   "draw": {"w": "dibujar", "en": "to draw", "lv": 2, "m": "fun"},
   "sing": {"w": "cantar", "en": "to sing", "lv": 2, "m": "fun"},
   "warm": {"w": "abrigarse", "en": "to wrap up warm", "lv": 2, "m": "energy"},
   "snack": {"w": "merendar", "en": "to have an afternoon snack", "lv": 3, "m": "food", "face": "eat", "act": "eat"},
   "nap": {"w": "echarse la siesta", "en": "to take a nap", "lv": 3, "m": "energy", "face": "sleep"},
   "comb": {"w": "peinarse", "en": "to comb your hair", "lv": 3, "m": "clean"},
   "photo": {"w": "hacer una foto", "en": "to take a photo", "lv": 3, "m": "wish"},
   "call": {"w": "llamar", "en": "to call", "lv": 3, "m": "wish"},
   "plant": {"w": "plantar", "en": "to plant", "lv": 3, "m": "wish"},
   "story": {"w": "contar", "en": "to tell (a story)", "lv": 3, "m": "wish"},
   "water": {"w": "regar", "en": "to water (plants)", "lv": 3, "m": "wish"},
   "dress": {"w": "vestirse", "en": "to get dressed", "lv": 3, "m": "clean"},
   "sunbathe": {"w": "tomar el sol", "en": "to sunbathe", "lv": 4, "m": "energy", "face": "sleep"},
   "stretch": {"w": "estirarse", "en": "to stretch", "lv": 4, "m": "energy"},
   "hug": {"w": "abrazar", "en": "to hug", "lv": 4, "m": "wish"},
   "write": {"w": "escribir", "en": "to write", "lv": 4, "m": "wish"},
   "bike": {"w": "montar en bici", "en": "to ride a bike", "lv": 4, "m": "fun", "act": "play"},
   "jump": {"w": "saltar", "en": "to jump", "lv": 4, "m": "fun", "act": "play"},
   "hide": {"w": "esconderse", "en": "to hide", "lv": 4, "m": "fun", "act": "play"},
   "tidy": {"w": "limpiar", "en": "to clean", "lv": 4, "m": "clean"},
   "nose": {"w": "sonarse la nariz", "en": "to blow your nose", "lv": 4, "m": "clean"},
   "taste": {"w": "probar", "en": "to taste (to try)", "lv": 4, "m": "food", "face": "eat", "act": "eat"},
   "relax": {"w": "relajarse", "en": "to relax", "lv": 4, "m": "energy", "face": "sleep"},
   "paint": {"w": "pintar", "en": "to paint", "lv": 4, "m": "wish"},
   "breakfast": {"w": "desayunar", "en": "to have breakfast", "lv": 4, "m": "food", "face": "eat", "act": "eat"}
  },
  "lines": [
   {"n": "eat", "t": "Tengo hambre.", "en": "I'm hungry.", "w": []},
   {"n": "eat", "t": "Tengo mucha hambre.", "en": "I'm very hungry.", "w": []},
   {"n": "eat", "t": "Siempre tengo hambre por la mañana.", "en": "I'm always hungry in the morning.", "w": ["siempre"]},
   {"n": "drink", "t": "Tengo sed.", "en": "I'm thirsty.", "w": []},
   {"n": "drink", "t": "Tengo mucha sed.", "en": "I'm very thirsty.", "w": []},
   {"n": "drink", "t": "Ahora tengo bastante sed.", "en": "I'm quite thirsty now.", "w": ["ahora", "bastante"]},
   {"n": "sleep", "t": "Estoy muy cansado.", "en": "I'm very tired.", "w": ["muy", "cansado/a"], "tf": "Estoy muy cansada.", "k": "cansado/a"},
   {"n": "sleep", "t": "Ya estoy cansado.", "en": "I'm already tired.", "w": ["ya", "cansado/a"], "tf": "Ya estoy cansada.", "k": "cansado/a"},
   {"n": "sleep", "t": "Siempre estoy cansado por la noche.", "en": "I'm always tired in the evening.", "w": ["siempre", "cansado/a"], "tf": "Siempre estoy cansada por la noche.", "k": "cansado/a"},
   {"n": "play", "t": "Tengo una pelota nueva.", "en": "I have a new ball.", "w": ["nuevo/a"], "k": "nuevo/a"},
   {"n": "play", "t": "Estoy aburrido. ¿Dónde está mi pelota?", "en": "I'm bored. Where's my ball?", "w": ["aburrido/a"], "tf": "Estoy aburrida. ¿Dónde está mi pelota?", "k": "aburrido/a"},
   {"n": "play", "t": "Mi pelota está aquí. ¡Estoy muy aburrido!", "en": "My ball is here. I'm so bored!", "w": ["aquí", "muy", "aburrido/a"], "tf": "Mi pelota está aquí. ¡Estoy muy aburrida!", "k": "aburrido/a"},
   {"n": "run", "t": "Tengo mucha energía.", "en": "I have lots of energy.", "w": []},
   {"n": "run", "t": "Mis piernas son rápidas y fuertes.", "en": "My legs are fast and strong.", "w": ["rápido/a", "fuerte"], "k": "fuerte"},
   {"n": "run", "t": "¡Hoy soy muy rápido!", "en": "Today I'm really fast!", "w": ["hoy", "muy", "rápido/a"], "tf": "¡Hoy soy muy rápida!", "k": "rápido/a"},
   {"n": "swim", "t": "Tengo mucho calor.", "en": "I'm very hot.", "w": []},
   {"n": "swim", "t": "Hace calor. El agua está fría.", "en": "It's hot. The water is cold.", "w": ["frío/a"], "k": "frío/a"},
   {"n": "swim", "t": "Hoy hace mucho calor.", "en": "It's very hot today.", "w": ["hoy"]},
   {"n": "wash", "t": "Estoy sucio.", "en": "I'm dirty.", "w": ["sucio/a"], "tf": "Estoy sucia.", "k": "sucio/a"},
   {"n": "wash", "t": "Estoy muy sucio.", "en": "I'm very dirty.", "w": ["muy", "sucio/a"], "tf": "Estoy muy sucia.", "k": "sucio/a"},
   {"n": "wash", "t": "Mis manos no están limpias.", "en": "My hands aren't clean.", "w": ["limpio/a"], "k": "limpio/a"},
   {"n": "read", "t": "Quiero un cuento.", "en": "I'd like a story.", "w": []},
   {"n": "read", "t": "Tengo un libro nuevo.", "en": "I have a new book.", "w": ["nuevo/a"], "k": "nuevo/a"},
   {"n": "read", "t": "Me gustan mucho los libros.", "en": "I really like books.", "w": ["mucho"]},
   {"n": "listen", "t": "Quiero música.", "en": "I'd like some music.", "w": []},
   {"n": "listen", "t": "Me gusta mucho la música.", "en": "I really like music.", "w": ["mucho"]},
   {"n": "listen", "t": "Hay una canción nueva en la radio.", "en": "There's a new song on the radio.", "w": ["nuevo/a"], "k": "nuevo/a"},
   {"n": "rest", "t": "Estoy un poco cansado, pero no tengo sueño.", "en": "I'm a bit tired, but I'm not sleepy.", "w": [], "tf": "Estoy un poco cansada, pero no tengo sueño."},
   {"n": "rest", "t": "He trabajado mucho hoy. Necesito una pausa.", "en": "I've worked a lot today. I need a break.", "w": []},
   {"n": "dance", "t": "¡Me encanta esta canción! Quiero moverme.", "en": "I love this song! I want to move.", "w": []},
   {"n": "dance", "t": "Hay una fiesta y suena música latina.", "en": "There's a party and Latin music is playing.", "w": []},
   {"n": "walk", "t": "Hace buen tiempo. Quiero salir a la calle un rato.", "en": "The weather's nice. I want to go out for a while.", "w": []},
   {"n": "walk", "t": "Llevo todo el día en casa.", "en": "I've been at home all day.", "w": []},
   {"n": "shower", "t": "Estoy muy sucio después del partido de fútbol.", "en": "I'm really dirty after the football match.", "w": [], "tf": "Estoy muy sucia después del partido de fútbol."},
   {"n": "shower", "t": "Tengo barro por todo el cuerpo.", "en": "I've got mud all over my body.", "w": []},
   {"n": "teeth", "t": "Acabo de comer mucho chocolate. ¡Qué asco de boca!", "en": "I've just eaten lots of chocolate. My mouth feels yucky!", "w": []},
   {"n": "teeth", "t": "Tengo mal aliento.", "en": "I have bad breath.", "w": []},
   {"n": "cook", "t": "Tengo hambre, pero en la nevera solo hay verduras crudas.", "en": "I'm hungry, but there are only raw vegetables in the fridge.", "w": []},
   {"n": "cook", "t": "Quiero hacer una tortilla de patatas para todos.", "en": "I want to make a Spanish omelette for everyone.", "w": []},
   {"n": "draw", "t": "Tengo papel y lápices de colores.", "en": "I've got paper and coloured pencils.", "w": []},
   {"n": "draw", "t": "Quiero hacer un retrato de ti con un lápiz.", "en": "I want to do a portrait of you with a pencil.", "w": []},
   {"n": "sing", "t": "Tengo una canción en la cabeza. ¡La, la, la!", "en": "I've got a song in my head. La, la, la!", "w": []},
   {"n": "sing", "t": "Quiero usar mi voz bonita.", "en": "I want to use my lovely voice.", "w": []},
   {"n": "warm", "t": "Tengo mucho frío.", "en": "I'm very cold.", "w": []},
   {"n": "warm", "t": "Hace frío y estoy temblando.", "en": "It's cold and I'm shivering.", "w": []},
   {"n": "snack", "t": "Son las cinco de la tarde y me apetece algo dulce.", "en": "It's five in the afternoon and I fancy something sweet.", "w": []},
   {"n": "snack", "t": "Todavía falta mucho para la cena.", "en": "There's still a long time until dinner.", "w": []},
   {"n": "nap", "t": "Después de comer siempre me entra sueño.", "en": "After lunch I always get sleepy.", "w": []},
   {"n": "nap", "t": "Solo quiero cerrar los ojos un ratito.", "en": "I just want to close my eyes for a little while.", "w": []},
   {"n": "comb", "t": "Tengo el pelo muy despeinado.", "en": "My hair is really messy.", "w": []},
   {"n": "comb", "t": "Con este viento tengo el pelo fatal.", "en": "With this wind my hair is a mess.", "w": []},
   {"n": "photo", "t": "¡Qué bonito está el jardín hoy! Quiero recordarlo siempre.", "en": "The garden looks so lovely today! I want to remember it forever.", "w": []},
   {"n": "photo", "t": "Llevo mi sombrero nuevo. ¡Sonríe!", "en": "I'm wearing my new hat. Smile!", "w": []},
   {"n": "call", "t": "Echo de menos a mi abuela.", "en": "I miss my grandma.", "w": []},
   {"n": "call", "t": "Hoy es el cumpleaños de mi tío.", "en": "It's my uncle's birthday today.", "w": []},
   {"n": "plant", "t": "Tengo una semilla nueva y una maceta vacía.", "en": "I have a new seed and an empty pot.", "w": []},
   {"n": "plant", "t": "Quiero tener flores en el balcón.", "en": "I want to have flowers on the balcony.", "w": []},
   {"n": "story", "t": "Quiero oír una historia de piratas.", "en": "I want to hear a pirate story.", "w": []},
   {"n": "story", "t": "¿Qué pasó con el lobo y los tres cerditos?", "en": "What happened with the wolf and the three little pigs?", "w": []},
   {"n": "water", "t": "Las plantas del balcón tienen sed.", "en": "The plants on the balcony are thirsty.", "w": []},
   {"n": "water", "t": "La tierra de la maceta está muy seca.", "en": "The soil in the pot is very dry.", "w": []},
   {"n": "dress", "t": "Todavía estoy en pijama y mis amigos llegan ya.", "en": "I'm still in my pyjamas and my friends are arriving now.", "w": []},
   {"n": "dress", "t": "No puedo ir al colegio en pijama.", "en": "I can't go to school in my pyjamas.", "w": []},
   {"n": "sunbathe", "t": "Hace sol y quiero estar tumbado en la terraza.", "en": "It's sunny and I want to lie on the terrace.", "w": [], "tf": "Hace sol y quiero estar tumbada en la terraza."},
   {"n": "sunbathe", "t": "Estoy muy blanco después del invierno.", "en": "I'm very pale after the winter.", "w": [], "tf": "Estoy muy blanca después del invierno."},
   {"n": "stretch", "t": "Llevo horas sentado y me duele la espalda.", "en": "I've been sitting for hours and my back hurts.", "w": [], "tf": "Llevo horas sentada y me duele la espalda."},
   {"n": "stretch", "t": "Antes de hacer deporte, tengo que preparar los músculos.", "en": "Before doing sport, I have to get my muscles ready.", "w": []},
   {"n": "hug", "t": "Estoy un poco triste. Necesito cariño.", "en": "I'm a bit sad. I need some affection.", "w": []},
   {"n": "hug", "t": "¡Te he echado mucho de menos!", "en": "I've missed you so much!", "w": []},
   {"n": "write", "t": "Quiero mandar una carta a mi amigo de Japón.", "en": "I want to send a letter to my friend in Japan.", "w": []},
   {"n": "write", "t": "Tengo un diario nuevo y un bolígrafo.", "en": "I have a new diary and a pen.", "w": []},
   {"n": "bike", "t": "Tengo una bici nueva y un casco rojo.", "en": "I have a new bike and a red helmet.", "w": []},
   {"n": "bike", "t": "Quiero ir al parque sobre dos ruedas.", "en": "I want to go to the park on two wheels.", "w": []},
   {"n": "jump", "t": "¡Tengo mucha energía! Soy como una pelota.", "en": "I've got so much energy! I'm like a ball.", "w": []},
   {"n": "jump", "t": "¡Mira, un charco enorme!", "en": "Look, an enormous puddle!", "w": []},
   {"n": "hide", "t": "¡Viene el gato del vecino y me da miedo!", "en": "The neighbour's cat is coming and I'm scared!", "w": []},
   {"n": "hide", "t": "Uno, dos, tres… ¡Voy a buscarte!", "en": "One, two, three… I'm coming to find you!", "w": []},
   {"n": "tidy", "t": "Mi habitación está muy desordenada.", "en": "My room is really messy.", "w": []},
   {"n": "tidy", "t": "Hay polvo por todas partes.", "en": "There's dust everywhere.", "w": []},
   {"n": "nose", "t": "Estoy resfriado y tengo mocos.", "en": "I've got a cold and a runny nose.", "w": [], "tf": "Estoy resfriada y tengo mocos."},
   {"n": "nose", "t": "¡Achís! ¿Tienes un pañuelo?", "en": "Atchoo! Have you got a tissue?", "w": []},
   {"n": "taste", "t": "La sopa huele muy bien. ¿Está buena?", "en": "The soup smells really good. Is it nice?", "w": []},
   {"n": "taste", "t": "Nunca he comido mango.", "en": "I've never eaten mango.", "w": []},
   {"n": "relax", "t": "Hoy he tenido un día muy estresante.", "en": "I've had a very stressful day today.", "w": []},
   {"n": "relax", "t": "Estoy muy nervioso por el examen de mañana.", "en": "I'm very nervous about tomorrow's exam.", "w": [], "tf": "Estoy muy nerviosa por el examen de mañana."},
   {"n": "paint", "t": "Quiero colores bonitos en la pared de mi cuarto.", "en": "I want pretty colours on my bedroom wall.", "w": []},
   {"n": "paint", "t": "Tengo un pincel y tres botes de colores.", "en": "I have a brush and three pots of paint.", "w": []},
   {"n": "breakfast", "t": "Acabo de despertarme y todavía no he comido nada.", "en": "I've just woken up and I haven't eaten anything yet.", "w": []},
   {"n": "breakfast", "t": "Son las ocho de la mañana. ¿Hay tostadas?", "en": "It's eight in the morning. Is there any toast?", "w": []}
  ],
  "did": [
   {"n": "play", "t": "Hoy he jugado en el jardín.", "en": "Today I played in the garden.", "yes": "{name} played in the garden today.", "no": "{name} slept in the garden today.", "w": ["hoy"]},
   {"n": "read", "t": "Ayer leí un libro muy bonito.", "en": "Yesterday I read a very nice book.", "yes": "{name} read a book yesterday.", "no": "{name} wrote a book yesterday.", "w": ["ayer", "muy", "bonito/a"]},
   {"n": "swim", "t": "Ayer nadé mucho en el mar.", "en": "Yesterday I swam a lot in the sea.", "yes": "{name} swam in the sea yesterday.", "no": "{name} swam in the sea today.", "w": ["ayer", "mucho"]},
   {"n": "sleep", "t": "Hoy he dormido mucho.", "en": "Today I slept a lot.", "yes": "{name} slept a lot today.", "no": "{name} hardly slept today.", "w": ["hoy", "mucho"]},
   {"n": "eat", "t": "Hoy he comido una manzana.", "en": "Today I ate an apple.", "yes": "{name} ate an apple today.", "no": "{name} ate a banana today.", "w": ["hoy", "la manzana"]},
   {"n": "run", "t": "Esta mañana he corrido en el parque.", "en": "This morning I ran in the park.", "yes": "{name} ran in the park this morning.", "no": "{name} ran in the park this evening.", "w": ["el parque"]},
   {"n": "listen", "t": "Ayer escuché música con mi amigo.", "en": "Yesterday I listened to music with my friend.", "yes": "{name} listened to music with a friend yesterday.", "no": "{name} listened to music alone yesterday.", "w": ["ayer", "el amigo"]},
   {"n": "drink", "t": "Hoy he bebido mucha agua.", "en": "Today I drank a lot of water.", "yes": "{name} drank a lot of water today.", "no": "{name} drank a lot of milk today.", "w": ["hoy"]}
  ],
  "near": [
   ["eat", "cook", "snack", "taste", "breakfast"],
   ["drink", "water"],
   ["sleep", "rest", "nap", "relax", "sunbathe"],
   ["rest", "stretch", "relax"],
   ["play", "run", "dance", "jump", "hide", "bike", "walk"],
   ["listen", "sing", "dance", "story"],
   ["read", "story", "write"],
   ["draw", "paint", "write", "photo"],
   ["wash", "shower", "swim", "teeth", "comb", "nose", "tidy"],
   ["warm", "sunbathe", "dress"],
   ["call", "hug", "write"],
   ["plant", "water"]
  ]
}
```
