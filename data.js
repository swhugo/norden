// Course content. Add a unit or a language here and the app picks it up.
const LANGS = {
    sv: { name: 'Swedish',   native: 'Svenska', speech: ['sv-SE', 'sv'], chars: ['å', 'ä', 'ö'] },
    no: { name: 'Norwegian', native: 'Norsk',   speech: ['nb-NO', 'no-NO', 'nb', 'no'], chars: ['æ', 'ø', 'å'] },
    da: { name: 'Danish',    native: 'Dansk',   speech: ['da-DK', 'da'], chars: ['æ', 'ø', 'å'] }
};

const UNITS = [
    { id: 'basics', name: 'Basics', icon: '👋', kind: 'words', items: [
        { en: 'yes', sv: 'ja', no: 'ja', da: 'ja' },
        { en: 'no', sv: 'nej', no: 'nei', da: 'nej' },
        { en: 'hello', sv: 'hej', no: 'hei', da: 'hej' },
        { en: 'thank you', sv: 'tack', no: 'takk', da: 'tak' },
        { en: 'goodbye', sv: 'hejdå', no: 'ha det', da: 'farvel' },
        { en: 'sorry', sv: 'förlåt', no: 'unnskyld', da: 'undskyld' },
        { en: 'good morning', sv: 'god morgon', no: 'god morgen', da: 'godmorgen' },
        { en: 'good night', sv: 'god natt', no: 'god natt', da: 'godnat' },
        { en: 'welcome', sv: 'välkommen', no: 'velkommen', da: 'velkommen' }
    ] },
    { id: 'food', name: 'Food', icon: '🍞', kind: 'words', items: [
        { en: 'bread', sv: 'bröd', no: 'brød', da: 'brød' },
        { en: 'water', sv: 'vatten', no: 'vann', da: 'vand' },
        { en: 'milk', sv: 'mjölk', no: 'melk', da: 'mælk' },
        { en: 'apple', sv: 'äpple', no: 'eple', da: 'æble' },
        { en: 'fish', sv: 'fisk', no: 'fisk', da: 'fisk' },
        { en: 'cheese', sv: 'ost', no: 'ost', da: 'ost' },
        { en: 'egg', sv: 'ägg', no: 'egg', da: 'æg' },
        { en: 'butter', sv: 'smör', no: 'smør', da: 'smør' },
        { en: 'potato', sv: 'potatis', no: 'potet', da: 'kartoffel' },
        { en: 'meat', sv: 'kött', no: 'kjøtt', da: 'kød' }
    ] },
    { id: 'people', name: 'People', icon: '👪', kind: 'words', items: [
        { en: 'mother', sv: 'mor', no: 'mor', da: 'mor' },
        { en: 'father', sv: 'far', no: 'far', da: 'far' },
        { en: 'sister', sv: 'syster', no: 'søster', da: 'søster' },
        { en: 'brother', sv: 'bror', no: 'bror', da: 'bror' },
        { en: 'child', sv: 'barn', no: 'barn', da: 'barn' },
        { en: 'friend', sv: 'vän', no: 'venn', da: 'ven' },
        { en: 'man', sv: 'man', no: 'mann', da: 'mand' },
        { en: 'woman', sv: 'kvinna', no: 'kvinne', da: 'kvinde' },
        { en: 'boy', sv: 'pojke', no: 'gutt', da: 'dreng' },
        { en: 'girl', sv: 'flicka', no: 'jente', da: 'pige' }
    ] },
    { id: 'numbers', name: 'Numbers', icon: '🔢', kind: 'words', items: [
        { en: 'one', sv: 'ett', no: 'en', da: 'en' },
        { en: 'two', sv: 'två', no: 'to', da: 'to' },
        { en: 'three', sv: 'tre', no: 'tre', da: 'tre' },
        { en: 'four', sv: 'fyra', no: 'fire', da: 'fire' },
        { en: 'five', sv: 'fem', no: 'fem', da: 'fem' },
        { en: 'six', sv: 'sex', no: 'seks', da: 'seks' },
        { en: 'seven', sv: 'sju', no: 'sju', da: 'syv' },
        { en: 'eight', sv: 'åtta', no: 'åtte', da: 'otte' },
        { en: 'nine', sv: 'nio', no: 'ni', da: 'ni' },
        { en: 'ten', sv: 'tio', no: 'ti', da: 'ti' }
    ] },
    { id: 'nature', name: 'Nature', icon: '🌲', kind: 'words', items: [
        { en: 'dog', sv: 'hund', no: 'hund', da: 'hund' },
        { en: 'cat', sv: 'katt', no: 'katt', da: 'kat' },
        { en: 'horse', sv: 'häst', no: 'hest', da: 'hest' },
        { en: 'bird', sv: 'fågel', no: 'fugl', da: 'fugl' },
        { en: 'house', sv: 'hus', no: 'hus', da: 'hus' },
        { en: 'tree', sv: 'träd', no: 'tre', da: 'træ' },
        { en: 'sun', sv: 'sol', no: 'sol', da: 'sol' },
        { en: 'sea', sv: 'hav', no: 'hav', da: 'hav' },
        { en: 'snow', sv: 'snö', no: 'snø', da: 'sne' },
        { en: 'forest', sv: 'skog', no: 'skog', da: 'skov' }
    ] },
    { id: 'phrases', name: 'Phrases', icon: '💬', kind: 'phrases', items: [
        { en: 'My name is Anna', sv: 'Jag heter Anna', no: 'Jeg heter Anna', da: 'Jeg hedder Anna' },
        { en: 'I am hungry', sv: 'Jag är hungrig', no: 'Jeg er sulten', da: 'Jeg er sulten' },
        { en: 'I do not understand', sv: 'Jag förstår inte', no: 'Jeg forstår ikke', da: 'Jeg forstår ikke' },
        { en: 'I love you', sv: 'Jag älskar dig', no: 'Jeg elsker deg', da: 'Jeg elsker dig' },
        { en: 'Do you speak English?', sv: 'Pratar du engelska?', no: 'Snakker du engelsk?', da: 'Taler du engelsk?' },
        { en: 'How are you?', sv: 'Hur mår du?', no: 'Hvordan har du det?', da: 'Hvordan har du det?' },
        { en: 'Thank you very much', sv: 'Tack så mycket', no: 'Tusen takk', da: 'Mange tak' },
        { en: 'Where is the toilet?', sv: 'Var är toaletten?', no: 'Hvor er toalettet?', da: 'Hvor er toilettet?' },
        { en: 'The water is cold', sv: 'Vattnet är kallt', no: 'Vannet er kaldt', da: 'Vandet er koldt' },
        { en: 'I would like a coffee', sv: 'Jag skulle vilja ha en kaffe', no: 'Jeg vil gjerne ha en kaffe', da: 'Jeg vil gerne have en kaffe' }
    ] }
];

// Finnish is Nordic but not Scandinavian (it is not a Germanic language), so it is kept as an add-on.
LANGS.fi = { name: 'Finnish', native: 'Suomi', speech: ['fi-FI', 'fi'], chars: ['ä', 'ö', 'å'] };

const FINNISH = {
    'yes': 'kyllä', 'no': 'ei', 'hello': 'hei', 'thank you': 'kiitos', 'goodbye': 'näkemiin',
    'sorry': 'anteeksi', 'good morning': 'hyvää huomenta', 'good night': 'hyvää yötä', 'welcome': 'tervetuloa',
    'bread': 'leipä', 'water': 'vesi', 'milk': 'maito', 'apple': 'omena', 'fish': 'kala', 'cheese': 'juusto',
    'egg': 'muna', 'butter': 'voi', 'potato': 'peruna', 'meat': 'liha',
    'mother': 'äiti', 'father': 'isä', 'sister': 'sisko', 'brother': 'veli', 'child': 'lapsi', 'friend': 'ystävä',
    'man': 'mies', 'woman': 'nainen', 'boy': 'poika', 'girl': 'tyttö',
    'one': 'yksi', 'two': 'kaksi', 'three': 'kolme', 'four': 'neljä', 'five': 'viisi', 'six': 'kuusi',
    'seven': 'seitsemän', 'eight': 'kahdeksan', 'nine': 'yhdeksän', 'ten': 'kymmenen',
    'dog': 'koira', 'cat': 'kissa', 'horse': 'hevonen', 'bird': 'lintu', 'house': 'talo', 'tree': 'puu',
    'sun': 'aurinko', 'sea': 'meri', 'snow': 'lumi', 'forest': 'metsä',
    'My name is Anna': 'Nimeni on Anna', 'I am hungry': 'Minulla on nälkä', 'I do not understand': 'En ymmärrä',
    'I love you': 'Rakastan sinua', 'Do you speak English?': 'Puhutko englantia?', 'How are you?': 'Mitä kuuluu?',
    'Thank you very much': 'Kiitos paljon', 'Where is the toilet?': 'Missä on vessa?',
    'The water is cold': 'Vesi on kylmää', 'I would like a coffee': 'Haluaisin kahvin'
};
UNITS.forEach(u => u.items.forEach(it => { it.fi = FINNISH[it.en]; }));

// How the special letters sound, with English words as a guide
LANGS.sv.sounds = [['å', 'like “aw” in “law”'], ['ä', 'like “air” (short: “e” in “bed”)'], ['ö', 'like “ur” in “fur”, but without the r'], ['sj, stj, skj', 'a hushed “sh”-like sound'], ['y', 'like “ee” with rounded lips']];
LANGS.no.sounds = [['å', 'like “aw” in “law”'], ['æ', 'like “a” in “cat” (long: “air”)'], ['ø', 'like “ur” in “fur”, but without the r'], ['kj', 'like a soft “sh”/“ch”'], ['y', 'like “ee” with rounded lips']];
LANGS.da.sounds = [['å', 'like “aw” in “raw”'], ['æ', 'like “e” in “bed” (long: “air”)'], ['ø', 'like “ur” in “fur”, but without the r'], ['d (after a vowel)', 'soft, like the “th” in “the”'], ['r', 'made in the throat']];
LANGS.fi.sounds = [['ä', 'like “a” in “cat”'], ['ö', 'like “ur” in “fur”, but without the r'], ['doubled letters', 'held longer: tuli ≠ tuuli'], ['stress', 'always on the first syllable'], ['y', 'like “ee” with rounded lips']];
LANGS.sv.sounds.unshift(['o', 'often like “oo” in “moon” (mor, sol, skog); short before a double consonant (kommen, ost)']);
LANGS.no.sounds.unshift(['o', 'often like “oo” in “moon” (mor, sol, bok); short before a double consonant (komme)']);

// ---- More units. One row per item: English | Swedish | Norwegian | Danish | Finnish ----
function unitFrom(id, name, icon, kind, rows) {
    return { id, name, icon, kind, items: rows.trim().split('\n').map(r => {
        const [en, sv, no, da, fi, de] = r.split('|').map(s => s.trim());
        return { en, sv, no, da, fi, de };
    }) };
}
const MORE = [
unitFrom('colours', 'Colours', '🎨', 'words', `
red|röd|rød|rød|punainen
blue|blå|blå|blå|sininen
green|grön|grønn|grøn|vihreä
yellow|gul|gul|gul|keltainen
black|svart|svart|sort|musta
white|vit|hvit|hvid|valkoinen
brown|brun|brun|brun|ruskea
grey|grå|grå|grå|harmaa
pink|rosa|rosa|lyserød|vaaleanpunainen
orange|orange|oransje|orange|oranssi`),
unitFrom('clothes', 'Clothes', '👕', 'words', `
shirt|skjorta|skjorte|skjorte|paita
trousers|byxor|bukse|bukser|housut
shoe|sko|sko|sko|kenkä
hat|hatt|hatt|hat|hattu
jacket|jacka|jakke|jakke|takki
dress|klänning|kjole|kjole|mekko
sock|strumpa|sokk|sok|sukka
glove|handske|hanske|handske|hanska
scarf|halsduk|skjerf|halstørklæde|huivi
winter hat|mössa|lue|hue|pipo`),
unitFrom('days', 'Days', '📅', 'words', `
Monday|måndag|mandag|mandag|maanantai
Tuesday|tisdag|tirsdag|tirsdag|tiistai
Wednesday|onsdag|onsdag|onsdag|keskiviikko
Thursday|torsdag|torsdag|torsdag|torstai
Friday|fredag|fredag|fredag|perjantai
Saturday|lördag|lørdag|lørdag|lauantai
Sunday|söndag|søndag|søndag|sunnuntai
today|idag|i dag|i dag|tänään
tomorrow|imorgon|i morgen|i morgen|huomenna
yesterday|igår|i går|i går|eilen`),
unitFrom('places', 'Places', '🏙️', 'words', `
school|skola|skole|skole|koulu
shop|butik|butikk|butik|kauppa
station|station|stasjon|station|asema
airport|flygplats|flyplass|lufthavn|lentokenttä
hospital|sjukhus|sykehus|hospital|sairaala
street|gata|gate|gade|katu
park|park|park|park|puisto
library|bibliotek|bibliotek|bibliotek|kirjasto
restaurant|restaurang|restaurant|restaurant|ravintola
church|kyrka|kirke|kirke|kirkko`),
unitFrom('body', 'Body', '🧍', 'words', `
head|huvud|hode|hoved|pää
hand|hand|hånd|hånd|käsi
foot|fot|fot|fod|jalka
eye|öga|øye|øje|silmä
ear|öra|øre|øre|korva
nose|näsa|nese|næse|nenä
mouth|mun|munn|mund|suu
heart|hjärta|hjerte|hjerte|sydän
hair|hår|hår|hår|hiukset
tooth|tand|tann|tand|hammas`),
unitFrom('adjectives', 'Describing', '✨', 'words', `
big|stor|stor|stor|suuri
small|liten|liten|lille|pieni
good|bra|bra|god|hyvä
bad|dålig|dårlig|dårlig|huono
warm|varm|varm|varm|lämmin
cold|kall|kald|kold|kylmä
new|ny|ny|ny|uusi
old|gammal|gammel|gammel|vanha
beautiful|vacker|vakker|smuk|kaunis
happy|glad|glad|glad|iloinen`),
unitFrom('verbs', 'Verbs', '🏃', 'words', `
to eat|äta|spise|spise|syödä
to drink|dricka|drikke|drikke|juoda
to sleep|sova|sove|sove|nukkua
to read|läsa|lese|læse|lukea
to write|skriva|skrive|skrive|kirjoittaa
to go|gå|gå|gå|mennä
to speak|prata|snakke|tale|puhua
to live|bo|bo|bo|asua
to love|älska|elske|elske|rakastaa
to buy|köpa|kjøpe|købe|ostaa`),
unitFrom('transport', 'Travel', '🚆', 'words', `
car|bil|bil|bil|auto
train|tåg|tog|tog|juna
bus|buss|buss|bus|bussi
boat|båt|båt|båd|vene
plane|flygplan|fly|fly|lentokone
bicycle|cykel|sykkel|cykel|polkupyörä
ticket|biljett|billett|billet|lippu
road|väg|vei|vej|tie
map|karta|kart|kort|kartta
luggage|bagage|bagasje|bagage|matkatavarat`),
unitFrom('weather', 'Weather', '🌦️', 'words', `
rain|regn|regn|regn|sade
wind|vind|vind|vind|tuuli
cloud|moln|sky|sky|pilvi
spring|vår|vår|forår|kevät
summer|sommar|sommer|sommer|kesä
autumn|höst|høst|efterår|syksy
winter|vinter|vinter|vinter|talvi
ice|is|is|is|jää
storm|storm|storm|storm|myrsky
sky|himmel|himmel|himmel|taivas`),
unitFrom('phrases2', 'Phrases 2', '🗣️', 'phrases', `
What is your name?|Vad heter du?|Hva heter du?|Hvad hedder du?|Mikä sinun nimesi on?
Where do you live?|Var bor du?|Hvor bor du?|Hvor bor du?|Missä asut?
I live here|Jag bor här|Jeg bor her|Jeg bor her|Asun täällä
I am tired|Jag är trött|Jeg er trøtt|Jeg er træt|Olen väsynyt
I like coffee|Jag gillar kaffe|Jeg liker kaffe|Jeg kan lide kaffe|Pidän kahvista
How much does it cost?|Hur mycket kostar det?|Hvor mye koster det?|Hvor meget koster det?|Paljonko se maksaa?
Can you help me?|Kan du hjälpa mig?|Kan du hjelpe meg?|Kan du hjælpe mig?|Voitko auttaa minua?
The train is delayed|Tåget är försenat|Toget er forsinket|Toget er forsinket|Juna on myöhässä
See you tomorrow|Vi ses imorgon|Vi ses i morgen|Vi ses i morgen|Nähdään huomenna
I am a student|Jag är student|Jeg er student|Jeg er studerende|Olen opiskelija`)
];

// Course order: easy things first, phrases spread between the word units
const ORDER = ['basics', 'food', 'people', 'numbers', 'colours', 'nature', 'phrases', 'clothes', 'days', 'places',
    'body', 'adjectives', 'verbs', 'transport', 'weather', 'phrases2'];
UNITS.push(...MORE);
UNITS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

// German translations, shown under each answer
const GERMAN = {
    'yes': 'Ja', 'no': 'Nein', 'hello': 'Hallo', 'thank you': 'Danke', 'goodbye': 'Auf Wiedersehen', 'sorry': 'Entschuldigung',
    'good morning': 'Guten Morgen', 'good night': 'Gute Nacht', 'welcome': 'Willkommen',
    'bread': 'das Brot', 'water': 'das Wasser', 'milk': 'die Milch', 'apple': 'der Apfel', 'fish': 'der Fisch', 'cheese': 'der Käse',
    'egg': 'das Ei', 'butter': 'die Butter', 'potato': 'die Kartoffel', 'meat': 'das Fleisch',
    'mother': 'die Mutter', 'father': 'der Vater', 'sister': 'die Schwester', 'brother': 'der Bruder', 'child': 'das Kind',
    'friend': 'der Freund', 'man': 'der Mann', 'woman': 'die Frau', 'boy': 'der Junge', 'girl': 'das Mädchen',
    'one': 'eins', 'two': 'zwei', 'three': 'drei', 'four': 'vier', 'five': 'fünf', 'six': 'sechs', 'seven': 'sieben',
    'eight': 'acht', 'nine': 'neun', 'ten': 'zehn',
    'dog': 'der Hund', 'cat': 'die Katze', 'horse': 'das Pferd', 'bird': 'der Vogel', 'house': 'das Haus', 'tree': 'der Baum',
    'sun': 'die Sonne', 'sea': 'das Meer', 'snow': 'der Schnee', 'forest': 'der Wald',
    'My name is Anna': 'Ich heiße Anna', 'I am hungry': 'Ich habe Hunger', 'I do not understand': 'Ich verstehe nicht',
    'I love you': 'Ich liebe dich', 'Do you speak English?': 'Sprichst du Englisch?', 'How are you?': 'Wie geht es dir?',
    'Thank you very much': 'Vielen Dank', 'Where is the toilet?': 'Wo ist die Toilette?', 'The water is cold': 'Das Wasser ist kalt',
    'I would like a coffee': 'Ich möchte einen Kaffee',
    'red': 'rot', 'blue': 'blau', 'green': 'grün', 'yellow': 'gelb', 'black': 'schwarz', 'white': 'weiß', 'brown': 'braun',
    'grey': 'grau', 'pink': 'rosa', 'orange': 'orange',
    'shirt': 'das Hemd', 'trousers': 'die Hose', 'shoe': 'der Schuh', 'hat': 'der Hut', 'jacket': 'die Jacke', 'dress': 'das Kleid',
    'sock': 'die Socke', 'glove': 'der Handschuh', 'scarf': 'der Schal', 'winter hat': 'die Mütze',
    'Monday': 'Montag', 'Tuesday': 'Dienstag', 'Wednesday': 'Mittwoch', 'Thursday': 'Donnerstag', 'Friday': 'Freitag',
    'Saturday': 'Samstag', 'Sunday': 'Sonntag', 'today': 'heute', 'tomorrow': 'morgen', 'yesterday': 'gestern',
    'school': 'die Schule', 'shop': 'das Geschäft', 'station': 'der Bahnhof', 'airport': 'der Flughafen', 'hospital': 'das Krankenhaus',
    'street': 'die Straße', 'park': 'der Park', 'library': 'die Bibliothek', 'restaurant': 'das Restaurant', 'church': 'die Kirche',
    'head': 'der Kopf', 'hand': 'die Hand', 'foot': 'der Fuß', 'eye': 'das Auge', 'ear': 'das Ohr', 'nose': 'die Nase',
    'mouth': 'der Mund', 'heart': 'das Herz', 'hair': 'das Haar', 'tooth': 'der Zahn',
    'big': 'groß', 'small': 'klein', 'good': 'gut', 'bad': 'schlecht', 'warm': 'warm', 'cold': 'kalt', 'new': 'neu', 'old': 'alt',
    'beautiful': 'schön', 'happy': 'glücklich',
    'to eat': 'essen', 'to drink': 'trinken', 'to sleep': 'schlafen', 'to read': 'lesen', 'to write': 'schreiben', 'to go': 'gehen',
    'to speak': 'sprechen', 'to live': 'wohnen', 'to love': 'lieben', 'to buy': 'kaufen',
    'car': 'das Auto', 'train': 'der Zug', 'bus': 'der Bus', 'boat': 'das Boot', 'plane': 'das Flugzeug', 'bicycle': 'das Fahrrad',
    'ticket': 'die Fahrkarte', 'road': 'die Straße', 'map': 'die Karte', 'luggage': 'das Gepäck',
    'rain': 'der Regen', 'wind': 'der Wind', 'cloud': 'die Wolke', 'spring': 'der Frühling', 'summer': 'der Sommer',
    'autumn': 'der Herbst', 'winter': 'der Winter', 'ice': 'das Eis', 'storm': 'der Sturm', 'sky': 'der Himmel',
    'What is your name?': 'Wie heißt du?', 'Where do you live?': 'Wo wohnst du?', 'I live here': 'Ich wohne hier',
    'I am tired': 'Ich bin müde', 'I like coffee': 'Ich mag Kaffee', 'How much does it cost?': 'Wie viel kostet das?',
    'Can you help me?': 'Kannst du mir helfen?', 'The train is delayed': 'Der Zug hat Verspätung', 'See you tomorrow': 'Bis morgen',
    'I am a student': 'Ich bin Student'
};
UNITS.forEach(u => u.items.forEach(it => { it.de = GERMAN[it.en]; }));

// ---- Chapter 2: more units (the last column is German) ----
const CHAPTER2 = [
unitFrom('home', 'Home', '🏠', 'words', `
door|dörr|dør|dør|ovi|die Tür
window|fönster|vindu|vindue|ikkuna|das Fenster
room|rum|rom|værelse|huone|das Zimmer
kitchen|kök|kjøkken|køkken|keittiö|die Küche
bed|säng|seng|seng|sänky|das Bett
table|bord|bord|bord|pöytä|der Tisch
chair|stol|stol|stol|tuoli|der Stuhl
key|nyckel|nøkkel|nøgle|avain|der Schlüssel
garden|trädgård|hage|have|puutarha|der Garten
roof|tak|tak|tag|katto|das Dach`),
unitFrom('jobs', 'Jobs', '💼', 'words', `
teacher|lärare|lærer|lærer|opettaja|der Lehrer
doctor|läkare|lege|læge|lääkäri|der Arzt
nurse|sjuksköterska|sykepleier|sygeplejerske|sairaanhoitaja|die Krankenschwester
driver|förare|sjåfør|chauffør|kuljettaja|der Fahrer
cook|kock|kokk|kok|kokki|der Koch
farmer|bonde|bonde|landmand|maanviljelijä|der Landwirt
police|polis|politi|politi|poliisi|die Polizei
artist|konstnär|kunstner|kunstner|taiteilija|der Künstler
student|student|student|studerende|opiskelija|der Student
worker|arbetare|arbeider|arbejder|työntekijä|der Arbeiter`),
unitFrom('time', 'Time', '🕒', 'words', `
hour|timme|time|time|tunti|die Stunde
minute|minut|minutt|minut|minuutti|die Minute
day|dag|dag|dag|päivä|der Tag
week|vecka|uke|uge|viikko|die Woche
month|månad|måned|måned|kuukausi|der Monat
year|år|år|år|vuosi|das Jahr
morning|morgon|morgen|morgen|aamu|der Morgen
evening|kväll|kveld|aften|ilta|der Abend
night|natt|natt|nat|yö|die Nacht
now|nu|nå|nu|nyt|jetzt`),
unitFrom('hobbies', 'Hobbies', '⚽', 'words', `
music|musik|musikk|musik|musiikki|die Musik
book|bok|bok|bog|kirja|das Buch
film|film|film|film|elokuva|der Film
football|fotboll|fotball|fodbold|jalkapallo|der Fußball
swimming|simning|svømming|svømning|uinti|das Schwimmen
dance|dans|dans|dans|tanssi|der Tanz
game|spel|spill|spil|peli|das Spiel
painting|målning|maleri|maleri|maalaus|das Gemälde
to sing|sjunga|synge|synge|laulaa|singen
guitar|gitarr|gitar|guitar|kitara|die Gitarre`),
unitFrom('shopping', 'Shopping', '🛒', 'words', `
money|pengar|penger|penge|raha|das Geld
price|pris|pris|pris|hinta|der Preis
cheap|billig|billig|billig|halpa|billig
expensive|dyr|dyr|dyr|kallis|teuer
bag|påse|pose|pose|pussi|die Tüte
market|marknad|marked|marked|tori|der Markt
to pay|betala|betale|betale|maksaa|bezahlen
to sell|sälja|selge|sælge|myydä|verkaufen
receipt|kvitto|kvittering|kvittering|kuitti|die Quittung
gift|gåva|gave|gave|lahja|das Geschenk`),
unitFrom('feelings', 'Feelings', '😊', 'words', `
tired|trött|trøtt|træt|väsynyt|müde
angry|arg|sint|vred|vihainen|wütend
afraid|rädd|redd|bange|peloissaan|ängstlich
hungry|hungrig|sulten|sulten|nälkäinen|hungrig
thirsty|törstig|tørst|tørstig|janoinen|durstig
surprised|förvånad|overrasket|overrasket|yllättynyt|überrascht
lonely|ensam|ensom|ensom|yksinäinen|einsam
proud|stolt|stolt|stolt|ylpeä|stolz
calm|lugn|rolig|rolig|rauhallinen|ruhig
sick|sjuk|syk|syg|sairas|krank`),
unitFrom('phrases3', 'Phrases 3', '🧳', 'phrases', `
Nice to meet you|Trevligt att träffas|Hyggelig å møte deg|Rart at møde dig|Hauska tavata|Schön, dich kennenzulernen
I am from Germany|Jag kommer från Tyskland|Jeg kommer fra Tyskland|Jeg kommer fra Tyskland|Tulen Saksasta|Ich komme aus Deutschland
The menu, please|Menyn, tack|Menyen, takk|Menuen, tak|Ruokalista, kiitos|Die Speisekarte, bitte
I would like to pay|Jag vill gärna betala|Jeg vil gjerne betale|Jeg vil gerne betale|Haluaisin maksaa|Ich möchte bezahlen
Where is the station?|Var är stationen?|Hvor er stasjonen?|Hvor er stationen?|Missä asema on?|Wo ist der Bahnhof?
I am lost|Jag har gått vilse|Jeg har gått meg vill|Jeg er faret vild|Olen eksyksissä|Ich habe mich verirrt
I need help|Jag behöver hjälp|Jeg trenger hjelp|Jeg har brug for hjælp|Tarvitsen apua|Ich brauche Hilfe
What time is it?|Vad är klockan?|Hvor mye er klokka?|Hvad er klokken?|Paljonko kello on?|Wie spät ist es?
The weather is nice|Vädret är fint|Været er fint|Vejret er fint|Sää on kaunis|Das Wetter ist schön
Have a nice day|Ha en bra dag|Ha en fin dag|Hav en god dag|Mukavaa päivää|Einen schönen Tag`)
];
UNITS.push(...CHAPTER2);
