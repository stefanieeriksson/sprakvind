// games/market-orders.js: generated Market orders for the goods shops (any item on the shelf, 1–3 things, numbers, colours).
//
// The hand-written orders in the language files stay; mkOrder (market.js) mixes in these generated ones so that every
// item can be ordered and a fixed 12-item shelf never runs short. Built per language from the item's own data:
// article and gender (w, g), plural (pl), the colours it comes in (col) and the number words (the num pack).
// Languages: es, de, fr, sv and en (English for Swedes). Japanese has no generator yet (it needs counters).
// Rules kept simple on purpose: colours only from the table below (with every form written out), sizes never
// (the furniture shop's hand-written orders ask for sizes), an item without a plural is only ordered one at a time,
// and an item whose article can't be read (plural-only things like scissors) is left to the hand-written orders.

// how many: 1 most often, rarely up to 6 (her rule: max 6, it is a lot of clicking)
const GEN_Q = [
  [1, 50],
  [2, 22],
  [3, 13],
  [4, 7],
  [5, 4],
  [6, 4]
];
// the share of orders that are generated when hand-written ones also fit the shelf
const GEN_SHARE = 0.6;

// colour forms: es/fr [m sg, f sg, m pl, f pl]; de [stem]; sv [en-word, ett-word, plural]; en [word]
const GEN_COL = {
  es: {
    rojo: ['rojo', 'roja', 'rojos', 'rojas'],
    azul: ['azul', 'azul', 'azules', 'azules'],
    verde: ['verde', 'verde', 'verdes', 'verdes'],
    amarillo: ['amarillo', 'amarilla', 'amarillos', 'amarillas'],
    negro: ['negro', 'negra', 'negros', 'negras'],
    blanco: ['blanco', 'blanca', 'blancos', 'blancas'],
    gris: ['gris', 'gris', 'grises', 'grises']
  },
  fr: {
    rouge: ['rouge', 'rouge', 'rouges', 'rouges'],
    bleu: ['bleu', 'bleue', 'bleus', 'bleues'],
    vert: ['vert', 'verte', 'verts', 'vertes'],
    jaune: ['jaune', 'jaune', 'jaunes', 'jaunes'],
    noir: ['noir', 'noire', 'noirs', 'noires'],
    blanc: ['blanc', 'blanche', 'blancs', 'blanches'],
    gris: ['gris', 'grise', 'gris', 'grises']
  },
  de: {
    rot: 'rot',
    blau: 'blau',
    grün: 'grün',
    gelb: 'gelb',
    schwarz: 'schwarz',
    weiß: 'weiß',
    grau: 'grau'
  },
  sv: {
    röd: ['röd', 'rött', 'röda'],
    blå: ['blå', 'blått', 'blå'],
    grön: ['grön', 'grönt', 'gröna'],
    gul: ['gul', 'gult', 'gula'],
    svart: ['svart', 'svart', 'svarta'],
    vit: ['vit', 'vitt', 'vita'],
    grå: ['grå', 'grått', 'grå']
  },
  en: {
    red: 'red',
    blue: 'blue',
    green: 'green',
    yellow: 'yellow',
    black: 'black',
    white: 'white',
    grey: 'grey'
  }
};
// Swedish colour forms for the Swedish translation of the English pack's orders (keys: the English colour)
const GEN_SVCOL = {
  red: ['röd', 'rött', 'röda'],
  blue: ['blå', 'blått', 'blå'],
  green: ['grön', 'grönt', 'gröna'],
  yellow: ['gul', 'gult', 'gula'],
  black: ['svart', 'svart', 'svarta'],
  white: ['vit', 'vitt', 'vita'],
  grey: ['grå', 'grått', 'grå']
};
const GEN_NUM_EN = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
const GEN_NUM_SV = ['', 'en', 'två', 'tre', 'fyra', 'fem', 'sex'];

// the frames: [order, translation]; {x} is the list of things (capitalised when it starts the sentence: {X})
const GEN_FRAMES = {
  es: [
    ['Quiero {x}, por favor.', 'I’d like {x}, please.'],
    ['Para mí, {x}, por favor.', 'For me, {x}, please.'],
    ['¿Me pone {x}, por favor?', 'Can I have {x}, please?'],
    ['Buenos días. {X}, por favor.', 'Good morning. {X}, please.'],
    ['Hola. {X}, por favor.', 'Hello. {X}, please.']
  ],
  de: [
    ['Ich hätte gern {x}.', 'I’d like {x}.'],
    ['Ich nehme {x}, bitte.', 'I’ll take {x}, please.'],
    ['Guten Tag! {X}, bitte.', 'Hello! {X}, please.'],
    ['{X}, bitte.', '{X}, please.']
  ],
  fr: [
    ['Je voudrais {x}, s’il vous plaît.', 'I’d like {x}, please.'],
    ['Bonjour. {X}, s’il vous plaît.', 'Hello. {X}, please.'],
    ['Pour moi, {x}, s’il vous plaît.', 'For me, {x}, please.'],
    ['Je prends {x}.', 'I’ll take {x}.']
  ],
  sv: [
    ['Jag skulle vilja ha {x}, tack.', 'I’d like {x}, please.'],
    ['Kan jag få {x}?', 'Can I have {x}?'],
    ['Hej! {X}, tack.', 'Hi! {X}, please.'],
    ['{X}, tack.', '{X}, please.']
  ],
  en: [
    ['I’d like {x}, please.', 'Jag skulle vilja ha {x}, tack.'],
    ['Can I have {x}, please?', 'Kan jag få {x}, tack?'],
    ['Hi! {X}, please.', 'Hej! {X}, tack.'],
    ['{X}, please.', '{X}, tack.']
  ]
};
// German nouns that take -n/-en after 'einen' (einen Löwen, einen Affen)
const GEN_DE_WEAK = { Löwe: 'Löwen', Affe: 'Affen', Elefant: 'Elefanten', Bär: 'Bären', Krake: 'Kraken' };
const GEN_AND = { es: 'y', de: 'und', fr: 'et', sv: 'och', en: 'and' };

// translations of the things, matched by picture (made by tools/make-order-gloss.py; don't edit by hand)
// GLOSS:start
const GLOSS_EN = {"⌚": ["a watch", "watches"], "⌨": ["a keyboard", "keyboards"], "⏰": ["an alarm clock", "alarm clocks"], "☂": ["an umbrella", "umbrellas"], "☎": ["a phone", "phones"], "☕": ["a coffee", "coffees"], "♟": ["a chess set", "chess sets"], "✂": ["scissors", ""], "✉": ["an envelope", "envelopes"], "✏": ["a pencil", "pencils"], "🃏": ["a pack of cards", "packs of cards"], "🌭": ["a sausage", "sausages"], "🌰": ["a chestnut", "chestnuts"], "🌶": ["a chilli", "chillies"], "🍄": ["a mushroom", "mushrooms"], "🍅": ["a tomato", "tomatoes"], "🍆": ["an aubergine", "aubergines"], "🍈": ["a melon", "melons"], "🍉": ["a watermelon", "watermelons"], "🍊": ["an orange", "oranges"], "🍋": ["a lemon", "lemons"], "🍌": ["a banana", "bananas"], "🍍": ["a pineapple", "pineapples"], "🍎": ["an apple", "apples"], "🍐": ["a pear", "pears"], "🍑": ["a peach", "peaches"], "🍒": ["a cherry", "cherries"], "🍓": ["a strawberry", "strawberries"], "🍔": ["a hamburger", "hamburgers"], "🍕": ["a pizza", "pizzas"], "🍞": ["a loaf of bread", "loaves of bread"], "🍠": ["a sweet potato", "sweet potatoes"], "🍥": ["a cinnamon bun", "cinnamon buns"], "🍦": ["an ice cream", "ice creams"], "🍪": ["a biscuit", "biscuits"], "🍰": ["a cake", "cakes"], "🍲": ["a soup", "soups"], "🍴": ["a fork", "forks"], "🍵": ["a tea", "teas"], "🍽": ["a plate", "plates"], "🎀": ["a bow", "bows"], "🎒": ["a backpack", "backpacks"], "🎩": ["a top hat", "top hats"], "🎮": ["a video game", "video games"], "🎯": ["a dartboard", "dartboards"], "🎲": ["a dice", "dice"], "🏷": ["a label", "labels"], "🏺": ["a vase", "vases"], "🐁": ["a mouse", "mice"], "🐂": ["a bull", "bulls"], "🐄": ["a cow", "cows"], "🐅": ["a tiger", "tigers"], "🐇": ["a rabbit", "rabbits"], "🐈": ["a cat", "cats"], "🐊": ["a crocodile", "crocodiles"], "🐋": ["a whale", "whales"], "🐌": ["a snail", "snails"], "🐍": ["a snake", "snakes"], "🐎": ["a horse", "horses"], "🐐": ["a goat", "goats"], "🐑": ["a sheep", "sheep"], "🐒": ["a monkey", "monkeys"], "🐓": ["a rooster", "roosters"], "🐔": ["a hen", "hens"], "🐕": ["a dog", "dogs"], "🐖": ["a pig", "pigs"], "🐘": ["an elephant", "elephants"], "🐙": ["an octopus", "octopuses"], "🐝": ["a bee", "bees"], "🐞": ["a ladybird", "ladybirds"], "🐟": ["a goldfish", "goldfish"], "🐢": ["a tortoise", "tortoises"], "🐤": ["a chick", "chicks"], "🐦": ["a bird", "birds"], "🐧": ["a penguin", "penguins"], "🐨": ["a koala", "koalas"], "🐫": ["a camel", "camels"], "🐬": ["a dolphin", "dolphins"], "🐸": ["a frog", "frogs"], "🐺": ["a wolf", "wolves"], "🐻": ["a bear", "bears"], "🐼": ["a panda", "pandas"], "🐿": ["a squirrel", "squirrels"], "👒": ["a hat", "hats"], "👔": ["a shirt", "shirts"], "👕": ["a T-shirt", "T-shirts"], "👗": ["a dress", "dresses"], "👚": ["a blouse", "blouses"], "👜": ["a handbag", "handbags"], "👞": ["a shoe", "shoes"], "👟": ["a trainer", "trainers"], "👠": ["a high heel", "high heels"], "👡": ["a sandal", "sandals"], "👢": ["a boot", "boots"], "💍": ["a ring", "rings"], "💡": ["a lamp", "lamps"], "💺": ["an armchair", "armchairs"], "💻": ["a computer", "computers"], "📁": ["a folder", "folders"], "📄": ["paper", ""], "📅": ["a calendar", "calendars"], "📌": ["a drawing pin", "drawing pins"], "📎": ["a paper clip", "paper clips"], "📏": ["a ruler", "rulers"], "📓": ["a notebook", "notebooks"], "📕": ["a book", "books"], "📚": ["a bookcase", "bookcases"], "📦": ["a box", "boxes"], "📰": ["a newspaper", "newspapers"], "📺": ["a TV", "TVs"], "🔋": ["a battery", "batteries"], "🔑": ["a key", "keys"], "🔖": ["a bookmark", "bookmarks"], "🔦": ["a torch", "torches"], "🔪": ["a knife", "knives"], "🕯": ["a candle", "candles"], "🕰": ["a wall clock", "wall clocks"], "🕷": ["a spider", "spiders"], "🖊": ["a pen", "pens"], "🖌": ["a paintbrush", "paintbrushes"], "🖍": ["a marker pen", "marker pens"], "🖨": ["a printer", "printers"], "🖼": ["a picture", "pictures"], "🗜": ["a stapler", "staplers"], "🗺": ["a map", "maps"], "🚀": ["a rocket", "rockets"], "🚁": ["a helicopter", "helicopters"], "🛋": ["a sofa", "sofas"], "🛏": ["a bed", "beds"], "🛴": ["a scooter", "scooters"], "🛷": ["a sledge", "sledges"], "🥁": ["a drum", "drums"], "🥃": ["a glass", "glasses"], "🥄": ["a spoon", "spoons"], "🥐": ["a croissant", "croissants"], "🥑": ["an avocado", "avocados"], "🥒": ["a cucumber", "cucumbers"], "🥔": ["a potato", "potatoes"], "🥕": ["a carrot", "carrots"], "🥗": ["a salad", "salads"], "🥚": ["an egg", "eggs"], "🥝": ["a kiwi", "kiwis"], "🥞": ["a pancake", "pancakes"], "🥥": ["a coconut", "coconuts"], "🥪": ["a sandwich", "sandwiches"], "🥭": ["a mango", "mangoes"], "🥯": ["a scone", "scones"], "🦀": ["a crab", "crabs"], "🦁": ["a lion", "lions"], "🦃": ["a turkey", "turkeys"], "🦄": ["a unicorn", "unicorns"], "🦆": ["a duck", "ducks"], "🦇": ["a bat", "bats"], "🦈": ["a shark", "sharks"], "🦉": ["an owl", "owls"], "🦊": ["a fox", "foxes"], "🦋": ["a butterfly", "butterflies"], "🦌": ["a deer", "deer"], "🦏": ["a rhino", "rhinos"], "🦒": ["a giraffe", "giraffes"], "🦓": ["a zebra", "zebras"], "🦔": ["a hedgehog", "hedgehogs"], "🦖": ["a dinosaur", "dinosaurs"], "🦘": ["a kangaroo", "kangaroos"], "🦙": ["a llama", "llamas"], "🦚": ["a peacock", "peacocks"], "🦛": ["a hippo", "hippos"], "🦢": ["a swan", "swans"], "🦦": ["an otter", "otters"], "🦩": ["a flamingo", "flamingos"], "🦭": ["a seal", "seals"], "🧁": ["a muffin", "muffins"], "🧃": ["a juice", "juices"], "🧅": ["an onion", "onions"], "🧢": ["a cap", "caps"], "🧣": ["a scarf", "scarves"], "🧤": ["a glove", "gloves"], "🧥": ["a coat", "coats"], "🧦": ["a sock", "socks"], "🧩": ["a jigsaw puzzle", "jigsaw puzzles"], "🧮": ["a calculator", "calculators"], "🧵": ["a reel of thread", "reels of thread"], "🧷": ["a safety pin", "safety pins"], "🧹": ["a broom", "brooms"], "🧺": ["a basket", "baskets"], "🧼": ["a bar of soap", "bars of soap"], "🩰": ["a ballet shoe", "ballet shoes"], "🩱": ["a swimsuit", "swimsuits"], "🪀": ["a yo-yo", "yo-yos"], "🪁": ["a kite", "kites"], "🪄": ["a magic wand", "magic wands"], "🪅": ["a piñata", "piñatas"], "🪆": ["a nesting doll", "nesting dolls"], "🪑": ["a chair", "chairs"], "🪞": ["a mirror", "mirrors"], "🪡": ["a needle", "needles"], "🪣": ["a bucket", "buckets"], "🪥": ["a toothbrush", "toothbrushes"], "🪴": ["a plant", "plants"], "🫑": ["a pepper", "peppers"], "🫒": ["an olive", "olives"], "🫙": ["a jar", "jars"]};
const GLOSS_SV = {"⌚": ["en klocka", "klockor", "c"], "⌨": ["ett tangentbord", "tangentbord", "n"], "⏰": ["en väckarklocka", "väckarklockor", "c"], "☂": ["ett paraply", "paraplyer", "n"], "☎": ["en telefon", "telefoner", "c"], "☕": ["en kaffe", "", "c"], "♟": ["ett schackspel", "schackspel", "n"], "✂": ["en sax", "saxar", "c"], "✉": ["ett kuvert", "kuvert", "n"], "✏": ["en blyertspenna", "blyertspennor", "c"], "🃏": ["en kortlek", "kortlekar", "c"], "🌭": ["en korv", "korvar", "c"], "🌰": ["en kastanj", "kastanjer", "c"], "🌶": ["en chilifrukt", "chilifrukter", "c"], "🍄": ["en svamp", "svampar", "c"], "🍅": ["en tomat", "tomater", "c"], "🍆": ["en aubergine", "auberginer", "c"], "🍈": ["en melon", "meloner", "c"], "🍉": ["en vattenmelon", "vattenmeloner", "c"], "🍊": ["en apelsin", "apelsiner", "c"], "🍋": ["en citron", "citroner", "c"], "🍌": ["en banan", "bananer", "c"], "🍍": ["en ananas", "ananasar", "c"], "🍎": ["ett äpple", "äpplen", "n"], "🍐": ["ett päron", "päron", "n"], "🍑": ["en persika", "persikor", "c"], "🍒": ["ett körsbär", "körsbär", "n"], "🍓": ["en jordgubbe", "jordgubbar", "c"], "🍔": ["en hamburgare", "hamburgare", "c"], "🍕": ["en pizza", "pizzor", "c"], "🍞": ["ett bröd", "bröd", "n"], "🍠": ["en sötpotatis", "sötpotatisar", "c"], "🍥": ["en kanelbulle", "kanelbullar", "c"], "🍦": ["en glass", "glassar", "c"], "🍪": ["en kaka", "kakor", "c"], "🍰": ["en tårta", "tårtor", "c"], "🍲": ["en soppa", "soppor", "c"], "🍴": ["en gaffel", "gafflar", "c"], "🍵": ["ett te", "", "n"], "🍽": ["en tallrik", "tallrikar", "c"], "🎀": ["en rosett", "rosetter", "c"], "🎒": ["en ryggsäck", "ryggsäckar", "c"], "🎩": ["en cylinderhatt", "cylinderhattar", "c"], "🎮": ["ett tv-spel", "tv-spel", "n"], "🎯": ["en darttavla", "darttavlor", "c"], "🎲": ["en tärning", "tärningar", "c"], "🏷": ["en etikett", "etiketter", "c"], "🏺": ["en vas", "vaser", "c"], "🐁": ["en mus", "möss", "c"], "🐂": ["en tjur", "tjurar", "c"], "🐄": ["en ko", "kor", "c"], "🐅": ["en tiger", "tigrar", "c"], "🐇": ["en kanin", "kaniner", "c"], "🐈": ["en katt", "katter", "c"], "🐊": ["en krokodil", "krokodiler", "c"], "🐋": ["en val", "valar", "c"], "🐌": ["en snigel", "sniglar", "c"], "🐍": ["en orm", "ormar", "c"], "🐎": ["en häst", "hästar", "c"], "🐐": ["en get", "getter", "c"], "🐑": ["ett får", "får", "n"], "🐒": ["en apa", "apor", "c"], "🐓": ["en tupp", "tuppar", "c"], "🐔": ["en höna", "hönor", "c"], "🐕": ["en hund", "hundar", "c"], "🐖": ["en gris", "grisar", "c"], "🐘": ["en elefant", "elefanter", "c"], "🐙": ["en bläckfisk", "bläckfiskar", "c"], "🐝": ["ett bi", "bin", "n"], "🐞": ["en nyckelpiga", "nyckelpigor", "c"], "🐟": ["en guldfisk", "guldfiskar", "c"], "🐢": ["en sköldpadda", "sköldpaddor", "c"], "🐤": ["en kyckling", "kycklingar", "c"], "🐦": ["en fågel", "fåglar", "c"], "🐧": ["en pingvin", "pingviner", "c"], "🐨": ["en koala", "koalor", "c"], "🐫": ["en kamel", "kameler", "c"], "🐬": ["en delfin", "delfiner", "c"], "🐸": ["en groda", "grodor", "c"], "🐺": ["en varg", "vargar", "c"], "🐻": ["en björn", "björnar", "c"], "🐼": ["en panda", "pandor", "c"], "🐿": ["en ekorre", "ekorrar", "c"], "👒": ["en hatt", "hattar", "c"], "👔": ["en skjorta", "skjortor", "c"], "👕": ["en t-shirt", "t-shirtar", "c"], "👗": ["en klänning", "klänningar", "c"], "👚": ["en blus", "blusar", "c"], "👜": ["en handväska", "handväskor", "c"], "👞": ["en sko", "skor", "c"], "👟": ["en gympasko", "gympaskor", "c"], "👠": ["en pumps", "pumps", "c"], "👡": ["en sandal", "sandaler", "c"], "👢": ["en stövel", "stövlar", "c"], "💍": ["en ring", "ringar", "c"], "💡": ["en lampa", "lampor", "c"], "💺": ["en fåtölj", "fåtöljer", "c"], "💻": ["en dator", "datorer", "c"], "📁": ["en pärm", "pärmar", "c"], "📄": ["papper", "", "n"], "📅": ["en kalender", "kalendrar", "c"], "📌": ["ett häftstift", "häftstift", "n"], "📎": ["ett gem", "gem", "n"], "📏": ["en linjal", "linjaler", "c"], "📓": ["en anteckningsbok", "anteckningsböcker", "c"], "📕": ["en bok", "böcker", "c"], "📚": ["en bokhylla", "bokhyllor", "c"], "📦": ["en låda", "lådor", "c"], "📰": ["en tidning", "tidningar", "c"], "📺": ["en tv", "", "c"], "🔋": ["ett batteri", "batterier", "n"], "🔑": ["en nyckel", "nycklar", "c"], "🔖": ["ett bokmärke", "bokmärken", "n"], "🔦": ["en ficklampa", "ficklampor", "c"], "🔪": ["en kniv", "knivar", "c"], "🕯": ["ett ljus", "ljus", "n"], "🕰": ["en väggklocka", "väggklockor", "c"], "🕷": ["en spindel", "spindlar", "c"], "🖊": ["en penna", "pennor", "c"], "🖌": ["en pensel", "penslar", "c"], "🖍": ["en tuschpenna", "tuschpennor", "c"], "🖨": ["en skrivare", "skrivare", "c"], "🖼": ["en tavla", "tavlor", "c"], "🗜": ["en häftapparat", "häftapparater", "c"], "🗺": ["en karta", "kartor", "c"], "🚀": ["en raket", "raketer", "c"], "🚁": ["en helikopter", "helikoptrar", "c"], "🛋": ["en soffa", "soffor", "c"], "🛏": ["en säng", "sängar", "c"], "🛴": ["en sparkcykel", "sparkcyklar", "c"], "🛷": ["en pulka", "pulkor", "c"], "🥁": ["en trumma", "trummor", "c"], "🥃": ["ett glas", "glas", "n"], "🥄": ["en sked", "skedar", "c"], "🥐": ["en croissant", "croissanter", "c"], "🥑": ["en avokado", "avokador", "c"], "🥒": ["en gurka", "gurkor", "c"], "🥔": ["en potatis", "potatisar", "c"], "🥕": ["en morot", "morötter", "c"], "🥗": ["en sallad", "sallader", "c"], "🥚": ["ett ägg", "ägg", "n"], "🥝": ["en kiwi", "", "c"], "🥞": ["en pannkaka", "pannkakor", "c"], "🥥": ["en kokosnöt", "kokosnötter", "c"], "🥪": ["en smörgås", "smörgåsar", "c"], "🥭": ["en mango", "", "c"], "🦀": ["en krabba", "krabbor", "c"], "🦁": ["ett lejon", "lejon", "n"], "🦃": ["en kalkon", "kalkoner", "c"], "🦄": ["en enhörning", "enhörningar", "c"], "🦆": ["en anka", "ankor", "c"], "🦇": ["en fladdermus", "fladdermöss", "c"], "🦈": ["en haj", "hajar", "c"], "🦉": ["en uggla", "ugglor", "c"], "🦊": ["en räv", "rävar", "c"], "🦋": ["en fjäril", "fjärilar", "c"], "🦌": ["en hjort", "hjortar", "c"], "🦏": ["en noshörning", "noshörningar", "c"], "🦒": ["en giraff", "giraffer", "c"], "🦓": ["en zebra", "zebror", "c"], "🦔": ["en igelkott", "igelkottar", "c"], "🦖": ["en dinosaurie", "dinosaurier", "c"], "🦘": ["en känguru", "kängurur", "c"], "🦙": ["en lama", "lamor", "c"], "🦚": ["en påfågel", "påfåglar", "c"], "🦛": ["en flodhäst", "flodhästar", "c"], "🦢": ["en svan", "svanar", "c"], "🦦": ["en utter", "uttrar", "c"], "🦩": ["en flamingo", "flamingor", "c"], "🦭": ["en säl", "sälar", "c"], "🧁": ["en muffin", "muffins", "c"], "🧃": ["en juice", "juicer", "c"], "🧅": ["en lök", "lökar", "c"], "🧢": ["en keps", "kepsar", "c"], "🧣": ["en halsduk", "halsdukar", "c"], "🧤": ["en handske", "handskar", "c"], "🧥": ["en rock", "rockar", "c"], "🧦": ["en strumpa", "strumpor", "c"], "🧩": ["ett pussel", "pussel", "n"], "🧮": ["en miniräknare", "miniräknare", "c"], "🧵": ["en tråd", "trådar", "c"], "🧷": ["en säkerhetsnål", "säkerhetsnålar", "c"], "🧹": ["en kvast", "kvastar", "c"], "🧺": ["en korg", "korgar", "c"], "🧼": ["en tvål", "tvålar", "c"], "🩰": ["en balettsko", "balettskor", "c"], "🩱": ["en baddräkt", "baddräkter", "c"], "🪀": ["en jojo", "jojor", "c"], "🪁": ["en drake", "drakar", "c"], "🪄": ["ett trollspö", "trollspön", "n"], "🪅": ["en piñata", "piñator", "c"], "🪆": ["en babusjkadocka", "babusjkadockor", "c"], "🪑": ["en stol", "stolar", "c"], "🪞": ["en spegel", "speglar", "c"], "🪡": ["en nål", "nålar", "c"], "🪣": ["en hink", "hinkar", "c"], "🪥": ["en tandborste", "tandborstar", "c"], "🪴": ["en växt", "växter", "c"], "🫑": ["en paprika", "paprikor", "c"], "🫒": ["en oliv", "oliver", "c"], "🫙": ["en burk", "burkar", "c"], "🫛": ["en ärta", "ärtor", "c"]};
// GLOSS:end

// a gloss word without its note in brackets or its alternatives: "biscuit (cookie)" -> "biscuit"
const genBare = w =>
  String(w || '')
    .replace(/\s*\(.*?\)/g, '')
    .split(/[\/,]/)[0]
    .trim()
    .toLowerCase();
const genCap = s => s.charAt(0).toUpperCase() + s.slice(1);
const genList = (xs, and) =>
  xs.length < 2 ? xs[0] : xs.slice(0, -1).join(', ') + ' ' + and + ' ' + xs[xs.length - 1];
const genNum = q => (C.find(c => c.o === 'num' && c.en === String(q)) || {}).es || String(q);
const genPick = ws => {
  let r = Math.random() * ws.reduce((a, [, w]) => a + w, 0);
  for (const [v, w] of ws) if ((r -= w) < 0) return v;
  return ws[0][0];
};
// an item's bare noun and article information, or null when the generator should leave it alone
function genNoun(c, lang) {
  const w = c.es,
    m = {
      es: /^(el|la) (.+)$/,
      de: /^(der|die|das) (.+)$/,
      fr: /^(le|la|l’|l')\s?(.+)$/,
      sv: /^(en|ett) (.+)$/,
      en: /^(a|an) (.+)$/
    }[lang],
    x = m && w.match(m);
  if (!x) return null;
  const g =
    lang === 'es' || lang === 'fr'
      ? c.g === 'f'
        ? 'f'
        : 'm'
      : lang === 'de'
        ? c.g
        : lang === 'sv'
          ? x[1]
          : '';
  if (lang === 'de' && !['m', 'f', 'n'].includes(g)) return null;
  const pl = String(c.pl || '').replace(lang === 'de' ? /^die / : /^$/, '');
  return { n: x[2], art: x[1], g, pl };
}
// one thing in the target language: "dos manzanas rojas", "einen roten Apfel", "ett rött ljus", "a red apple"
function genNP(lang, c, q, col) {
  const N = genNoun(c, lang),
    F = col ? GEN_COL[lang][col] : null;
  if (q > 1 && !N.pl) q = 1;
  if (lang === 'es' || lang === 'fr') {
    const f = N.g === 'f',
      adj = F ? ' ' + F[(q > 1 ? 2 : 0) + (f ? 1 : 0)] : '';
    if (q === 1) return `${lang === 'es' ? (f ? 'una' : 'un') : f ? 'une' : 'un'} ${N.n}${adj}`;
    return `${genNum(q)} ${N.pl}${adj}`;
  }
  if (lang === 'de') {
    if (q > 1) return `${genNum(q)} ${F ? F + 'e ' : ''}${N.pl}`;
    const n1 = N.g === 'm' && GEN_DE_WEAK[N.n] ? GEN_DE_WEAK[N.n] : N.n,
      art = { m: 'einen', f: 'eine', n: 'ein' }[N.g],
      adj = F ? F + { m: 'en', f: 'e', n: 'es' }[N.g] + ' ' : '';
    return `${art} ${adj}${n1}`;
  }
  if (lang === 'sv') {
    if (q > 1) return `${genNum(q)} ${F ? F[2] + ' ' : ''}${N.pl}`;
    return `${N.art} ${F ? F[N.art === 'ett' ? 1 : 0] + ' ' : ''}${N.n}`;
  }
  // en: the article follows the next word's sound (all the colours start with a consonant)
  if (q > 1) return `${genNum(q)} ${F ? F + ' ' : ''}${N.pl}`;
  return F ? `a ${F} ${N.n}` : `${N.art} ${N.n}`;
}
// the same thing in the translation: English (for es/de/fr/sv), Swedish (for en)
function genGloss(lang, c, q, col) {
  const e = (c.e || '').replace('️', '');
  if (lang === 'en') {
    let t = GLOSS_SV[e];
    if (t && c.en && t[0] !== c.en) t = null; // the picture matched a different thing: use the card's own words
    const cw = col ? GEN_SVCOL[col] : null;
    if (!t) return (q > 1 ? q + ' × ' : '') + String(c.en || '').replace(q > 1 ? /^(en|ett) / : /^$/, '');
    const [w, pl, g] = t,
      m = w.match(/^(en|ett) (.+)$/);
    if (q > 1 && pl) return `${GEN_NUM_SV[q]} ${cw ? cw[2] + ' ' : ''}${pl}`;
    if (!m) return w;
    return `${m[1]} ${cw ? cw[m[1] === 'ett' ? 1 : 0] + ' ' : ''}${m[2]}`;
  }
  const ce = col && COLS[col] ? COLS[col].en : '';
  let t = GLOSS_EN[e];
  const own = genBare(c.en),
    tb = t ? genBare(t[0].replace(/^(a|an) /, '')) : '';
  // a different thing with the same picture: use the card's own words ("2 × light bulb")
  if (
    t &&
    own &&
    !(tb === own || tb.includes(own) || own.includes(tb) || tb.split(' ')[0] === own.split(' ')[0])
  )
    t = null;
  if (!t) return q > 1 ? `${q} × ${ce ? ce + ' ' : ''}${own}` : `a ${ce ? ce + ' ' : ''}${own}`;
  const [w, pl] = t,
    m = w.match(/^(a|an) (.+)$/);
  if (q > 1 && pl) return `${GEN_NUM_EN[q]} ${ce ? ce + ' ' : ''}${pl}`;
  if (!m) return w;
  return ce ? `a ${ce} ${m[2]}` : w;
}
const genLang = () => (GEN_FRAMES[LANG.code] && LANG.script !== 'kana' ? LANG.code : null);
// can this card be ordered by the generator in this language?
const genOk = c => {
  const L = genLang();
  return !!(L && c && c.e && genNoun(c, L));
};
// a generated order from the shelf: n things (1–3), weaker words a bit more likely. Same shape as mkOrder's picks.
function genOrder(shelf, n) {
  const L = genLang();
  if (!L) return null;
  const pool = shelf.filter(genOk);
  if (!pool.length) return null;
  const take = [];
  n = Math.min(n, pool.length);
  while (take.length < n) {
    const left = pool.filter(c => !take.includes(c)),
      c = genPick(left.map(c => [c, 6 - Math.min(5, box(c.id).b || 0)]));
    take.push(c);
  }
  const lines = take.map(c => {
    const cols = (c.col || []).filter(k => GEN_COL[L][k] && COLS[k]),
      col = cols.length && Math.random() < 0.5 ? cols[Math.floor(Math.random() * cols.length)] : null,
      q = genNoun(c, L).pl ? genPick(GEN_Q) : 1;
    return { c, q, col, size: null, alts: [] };
  });
  const [ft, fe] = GEN_FRAMES[L][Math.floor(Math.random() * GEN_FRAMES[L].length)],
    xt = genList(
      lines.map(l => genNP(L, l.c, l.q, l.col)),
      GEN_AND[L]
    ),
    xe = genList(
      lines.map(l => genGloss(L, l.c, l.q, l.col)),
      L === 'en' ? 'och' : 'and'
    ),
    fill = (f, x) => f.replace('{x}', x).replace('{X}', genCap(x)),
    t = fill(ft, xt),
    en = genCap(fill(fe, xe));
  return {
    o: { t, en, items: lines.map(l => ({ w: l.c.es, q: l.q, col: l.col || undefined })), gen: 1 },
    lines
  };
}
