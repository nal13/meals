'use strict';

// ---- Constants --------------------------------------------------------------

var DEFAULT_ICONS = ['🍝','🍜','🍲','🥘','🍛','🍣','🥗','🍕','🥩','🍗','🍖','🐟','🥚','🥞','🧀','🥓','🌮','🌯','🥙','🫕','🍱','🥣','🧆','🍤','🍳','🥐','🥖','🫔','🍅','🥦','🥕','🍰','🧁','🍩','🍪','🍦','🎂','🥧','🫐','🍓'];

var ICON_RULES = [
    [/pasta|esparguete|spaghetti|penne|rigatoni|fettuccine|linguine|lasanha|lasagna|bolognese|carbonara|macarr/i, '🍝'],
    [/sopa|soup|caldo|broth|bisque|chowder|stew|guisado|cozido|ensopado/i,                                       '🍲'],
    [/salad|salada|coleslaw|caesar/i,                                                                             '🥗'],
    [/curry|tikka|masala|vindaloo/i,                                                                              '🍛'],
    [/sushi|maki|nigiri|temaki/i,                                                                                 '🍣'],
    [/pizza/i,                                                                                                    '🍕'],
    [/pad.?thai|noodle|ramen|pho|yakisoba|stir.?fry|wok/i,                                                       '🍜'],
    [/taco|burrito|fajita|quesadilla/i,                                                                           '🌮'],
    [/wrap|pita|flatbread/i,                                                                                      '🌯'],
    [/frango|chicken|galinha/i,                                                                                   '🍗'],
    [/porco|pork|entrecosto|ribs|sausage|salsichas|chourico|linguica/i,                                           '🍖'],
    [/beef|vaca|borrego|lamb|steak|bife|ground beef|carne\s*(picada|assada|de vaca)/i,                            '🥩'],
    [/peixe|fish|salmao|salmon|atum|tuna|bacalhau|cod|camarao|shrimp|marisco|seafood/i,                           '🐟'],
    [/hamburguer|burger/i,                                                                                         '🍔'],
    [/bacon|presunto|\bham\b/i,                                                                                   '🥓'],
    [/ovo|egg|ovos|omelette|frittata|quiche/i,                                                                    '🥚'],
    [/panqueca|pancake|waffle/i,                                                                                   '🥞'],
    [/brownie|muffin|bolinho/i,                                                                                   '🧁'],
    [/bolo|cake|tarte|torta|cheesecake/i,                                                                         '🎂'],
    [/queijo|cheese|feta|mozzarella|parmesao|parmesan/i,                                                          '🧀'],
    [/arroz|rice|paella|risotto/i,                                                                                 '🍚'],
    [/feijao|bean|lentilha|lentil|grao|chickpea|tofu|vegano|vegan/i,                                              '🫕'],
];  // hamburguer is now handled above the ham rule

// Shopping order: heavy/durable first, fresh/fragile last (also loosely follows the store layout).
var CATEGORIAS = [
    'Lacticínios',
    'Mercadoria Seca',
    'Legumes e Vegetais',
    'Fruta',
    'Outros',
    'Casa e Higiene',
    'Congelados',
    'Carne',
    'Peixe',
    'Charcutaria, Queijos e Massa Fresca',
    'Pão e Bolos'
];

var CATEGORIA_ICONS = {
    'Lacticínios':                         '🥛',
    'Mercadoria Seca':                     '🍚',
    'Legumes e Vegetais':                  '🥦',
    'Fruta':                               '🍎',
    'Outros':                              '🛒',
    'Casa e Higiene':                      '🧴',
    'Congelados':                          '❄️',
    'Carne':                               '🥩',
    'Peixe':                               '🐟',
    'Charcutaria, Queijos e Massa Fresca': '🥓',
    'Pão e Bolos':                         '🍞'
};

var INGREDIENT_ICONS = [
    '🥛','🥚','🧀','🧈','🥩','🍗','🥓','🐟','🦐','🦑','🐙',
    '🍝','🍚','🍞','🥫','🫘','🥦','🥕','🥔','🍅','🧅','🧄','🍄',
    '🍎','🍌','🍋','🍓','🧂','🫒','🍯','🌿','❄️','🧴','🧻','🧽','🛒'
];

var INGREDIENT_UNITS = ['un.', 'g', 'kg', 'ml', 'L', 'embalagem', 'lata', 'pacote', 'colher', 'colher de chá', 'chávena'];

var CATEGORIA_RULES = [
    // Household items first: "pasta de dentes" must not fall into Massas, "sal" in "sabonete liquido", etc.
    [/papel|guardanapo|rolo de cozinha|detergente|lixivia|amaciador|lava.?(loica|tudo|vidros)|esfregao|esponja|sacos? (do|de) lixo|sacos? congela|pelicula|aluminio|sabonete|gel de banho|champo|shampoo|condicionador|pasta (de|dos) dentes|escova de dentes|fio dental|elixir|desodorizante|toalhitas|fraldas?|pensos|tampoes|cotonetes|algodao|lenco|pilhas|lampada|ambientador|limpa|insecticida|tissue|napkin|toilet|detergent|bleach|sponge|trash bag|bin bag|soap|toothpaste|deodorant|diaper|wipes/i, 'Casa e Higiene'],
    [/congelad|gelado|frozen|ice.?cream/i, 'Congelados'],
    [/atum|salmao|bacalhau|camarao|lulas|amijoas|peixe|pescada|tamboril|robalo|dourada|truta|sardinha|marisco|linguado|tuna|salmon|cod\b|shrimp|prawn|squid|clam\b|fish\b|sardine|seafood/i, 'Peixe'],
    [/frango|galinha|peru|pato|coelho|borrego|vitela|vaca\b|porco|entrecosto|costeleta|lombinho|secreto|bife|carne\b|febras|cachaco|chicken|turkey|duck|rabbit|lamb\b|beef|pork\b|ribs\b|steak/i, 'Carne'],
    [/massa fresca|ravioli|tortellini|gnocchi|nhoque|queijo|mozzarella|parmesao|feta|brie|cheese|fiambre|presunto|chourico|salame|mortadela|bacon|morcela|linguica|paio|salpicao|alheira|farinheira|ham\b|salami|chorizo|sausage|pepperoni|prosciutto/i, 'Charcutaria, Queijos e Massa Fresca'],
    [/leite|natas\b|iogurte|manteiga|requeijao|mascarpone|kefir|ovo\b|ovos\b|milk\b|cream\b|yogur[th]|butter\b|egg\b|eggs\b/i,                                                                                         'Lacticínios'],
    [/maca\b|pera\b|banana|laranja|limao\b|uva\b|morango|melao|melancia|ananas|kiwi|manga\b|pessego|damasco|cereja|ameixa|framboesa|mirtilo|figo\b|coco\b|abacate|apple\b|pear\b|orange\b|lemon|grape|strawberr|watermelon|pineapple|mango\b|peach|cherry|plum|raspberr|blueberr|fig\b|coconut|avocado/i, 'Fruta'],
    [/massa\b|esparguete|spaghetti|penne|rigatoni|fettuccine|lasanha|macarrao|arroz\b|grao|lentilha|polpa|conserva|pasta\b|noodle|rice\b|lentil|chickpea|bean\b|beans\b|bolacha|farinha|acucar|chocolate|mel\b|biscoito|biscuit|cookie|flour|sugar\b|honey\b/i, 'Mercadoria Seca'],
    [/pao\b|tosta|croissant|brioche|bolo\b|bread|toast/i, 'Pão e Bolos'],
    [/alface|cenoura|tomate\b|cebola|alho\b|brocolo|espinafre|courgette|abobrinha|beringela|pimento\b|pepino|batata|couve|ervilha|feijao|cogumelo|alho.?frances|aipo|nabo|abobora|milho\b|rucula|agriao|beterraba|funcho|curgete|rabanete|alho.?porro|lettuce|carrot|tomato|onion|garlic|broccoli|spinach|zucchini|aubergine|eggplant|bell.?pepper|capsicum|cucumber|potato|cabbage|pea\b|peas\b|mushroom|celery|turnip|pumpkin|corn\b|sweetcorn|rocket\b|arugula|beet\b|fennel|radish|leek/i, 'Legumes e Vegetais'],
    [/azeite|oleo\b|sal\b|pimenta\b|vinagre|mostarda|ketchup|molho|salsa\b|coentro|manjericao|oregao|tomilho|louro\b|alecrim|curcuma|paprika|caril|canela|noz.?moscada|gengibre|colorau|caldo\b|cominhos|olive.?oil|oil\b|salt\b|pepper\b|vinegar|mustard|sauce\b|parsley|coriander|basil\b|oregano|thyme|rosemary|turmeric|curry\b|cinnamon|nutmeg|ginger\b|stock\b|cumin|spice\b|almond|walnut|cashew|peanut|pistachio|hazelnut|pecan|nut\b/i, 'Mercadoria Seca'],
];

// ---- Pure utility functions -------------------------------------------------

/**
 * Returns the best-matching emoji icon for a recipe given its name and ingredients.
 * Falls back to DEFAULT_ICONS[0] when no rule matches.
 */
function _normalize(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function autoAssignIcon(name, ingredients) {
    var text = _normalize((name || '').toLowerCase()) + ' ' +
               (ingredients || []).map(function(i) { return _normalize((i.name || '').toLowerCase()); }).join(' ');
    for (var i = 0; i < ICON_RULES.length; i++) {
        if (ICON_RULES[i][0].test(text)) return ICON_RULES[i][1];
    }
    return DEFAULT_ICONS[0];
}

/** Returns the best-matching CATEGORIAS entry for an ingredient name. Falls back to 'Outros'. */
function autoAssignCategoria(name) {
    var text = _normalize((name || '').toLowerCase());
    for (var i = 0; i < CATEGORIA_RULES.length; i++) {
        if (CATEGORIA_RULES[i][0].test(text)) return CATEGORIA_RULES[i][1];
    }
    return 'Outros';
}

function normalizeIngredientCategory(categoria, name) {
    if (CATEGORIAS.indexOf(categoria) !== -1) return categoria;
    return autoAssignCategoria(name);
}

function getIngredientIcon(ingredient) {
    var ing = ingredient || {};
    return ing.icon || CATEGORIA_ICONS[ing.categoria] || CATEGORIA_ICONS['Outros'];
}

function formatIngredientQuantity(qty, unit) {
    var value = String(qty == null ? '' : qty).trim();
    if (!value) return '';
    return unit && !/[a-z]/i.test(value) ? value + ' ' + unit : value;
}

function summarizePurchasesForMonth(purchases, monthKey) {
    var grouped = Object.create(null);
    (purchases || []).forEach(function(purchase) {
        if (!purchase || !purchase.date || purchase.date.indexOf(monthKey) !== 0 || !purchase.name) return;
        var name = purchase.name.trim();
        if (!name) return;
        var unit = purchase.unit || '';
        var key = name.toLowerCase() + '\u0000' + unit;
        if (!grouped[key]) grouped[key] = { name: name, unit: unit, qty: 0, count: 0 };
        grouped[key].qty += parseFloat(purchase.qty) || 0;
        grouped[key].count++;
    });
    return Object.keys(grouped).map(function(key) { return grouped[key]; })
        .sort(function(a, b) { return a.name.localeCompare(b.name) || a.unit.localeCompare(b.unit); });
}

function findDuplicateIngredients(ingredients) {
    var groups = Object.create(null);
    Object.keys(ingredients || {}).forEach(function(id) {
        var name = (ingredients[id] && ingredients[id].name) || '';
        var key = _normalize(name).toLowerCase().replace(/[^a-z0-9]+/g, '');
        if (!key) return;
        if (!groups[key]) groups[key] = [];
        groups[key].push(id);
    });
    return Object.keys(groups).map(function(key) { return groups[key]; })
        .filter(function(ids) { return ids.length > 1; })
        .map(function(ids) {
            return ids.sort();
        });
}

function ingredientUnitsConflict(ids, ingredients) {
    var units = [];
    (ids || []).forEach(function(id) {
        var unit = ingredients && ingredients[id] ? ingredients[id].unit : '';
        if (unit && units.indexOf(unit) === -1) units.push(unit);
    });
    return units.length > 1;
}

/** Escapes HTML special characters to prevent XSS. */
function esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/** Generates a short random unique ID (fallback / internal use). */
function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/**
 * Creates a readable slug ID from a name, unique against existingKeys.
 * e.g. "Esparguete à Bolonhesa" → "esparguete-a-bolonhesa"
 * Appends -2, -3, … on collision. Falls back to uid() for empty names.
 * @param {string} name
 * @param {string[]} existingKeys
 */
function slugId(name, existingKeys) {
    var slug = _normalize(String(name || ''))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);
    if (!slug) return uid();
    var keys = existingKeys || [];
    if (keys.indexOf(slug) === -1) return slug;
    var n = 2;
    while (keys.indexOf(slug + '-' + n) !== -1) n++;
    return slug + '-' + n;
}

var FOOD_TYPE_RULES = [
    ['peixe',       /peixe|fish|salmon|salmao|atum|tuna|bacalhau|cod\b|camarao|shrimp|prawn|marisco|seafood|tamboril|robalo|dourada|truta|sardinha|linguado|lulas|amijoas|pescada|tilapia|cavala|polvo|lagosta|gambas/i],
    ['carne',       /frango|galinha|chicken|peru|pato|coelho|borrego|vitela|vaca\b|porco|entrecosto|costeleta|lombinho|secreto|bife|steak|carne\b|beef|pork\b|ribs\b|lamb\b|turkey|duck|rabbit|bacon|fiambre|presunto|chourico|salsichas|linguica|alheira|mortadela|salame|pepperoni/i],
];

/**
 * Returns the food type of a recipe: 'peixe', 'carne', or 'vegetariano'.
 * Fish is checked before meat; vegetariano is the fallback.
 * @param {string} name - recipe name
 * @param {string[]} ingredientNames - array of ingredient name strings
 */
function getRecipeFoodType(name, ingredientNames) {
    var text = _normalize((name || '').toLowerCase()) + ' ' +
               (ingredientNames || []).map(function(n) { return _normalize((n || '').toLowerCase()); }).join(' ');
    for (var i = 0; i < FOOD_TYPE_RULES.length; i++) {
        if (FOOD_TYPE_RULES[i][1].test(text)) return FOOD_TYPE_RULES[i][0];
    }
    return 'vegetariano';
}

/** PT (normalized) → canonical EN name lookup table for ingredient aliases. */
var PT_EN_SYNONYMS = {
    // Carne
    'frango': 'Chicken', 'galinha': 'Chicken', 'chicken': 'Chicken',
    'peru': 'Turkey', 'turkey': 'Turkey',
    'pato': 'Duck', 'duck': 'Duck',
    'coelho': 'Rabbit', 'rabbit': 'Rabbit',
    'borrego': 'Lamb', 'lamb': 'Lamb',
    'vitela': 'Veal', 'veal': 'Veal',
    'vaca': 'Beef', 'carne': 'Beef', 'beef': 'Beef',
    'porco': 'Pork', 'pork': 'Pork',
    'entrecosto': 'Ribs', 'ribs': 'Ribs',
    'costeleta': 'Pork Chop',
    'lombinho': 'Tenderloin', 'tenderloin': 'Tenderloin',
    'bife': 'Steak', 'steak': 'Steak',
    'carne picada': 'Minced Meat', 'minced meat': 'Minced Meat',
    // Peixe
    'atum': 'Tuna', 'tuna': 'Tuna',
    'salmao': 'Salmon', 'salmon': 'Salmon',
    'bacalhau': 'Cod', 'cod': 'Cod',
    'camarao': 'Shrimp', 'shrimp': 'Shrimp', 'prawns': 'Shrimp',
    'gambas': 'Prawns',
    'lulas': 'Squid', 'squid': 'Squid',
    'amijoas': 'Clams', 'clams': 'Clams',
    'peixe': 'Fish', 'fish': 'Fish',
    'pescada': 'Hake', 'hake': 'Hake',
    'tamboril': 'Monkfish', 'monkfish': 'Monkfish',
    'robalo': 'Sea Bass', 'sea bass': 'Sea Bass',
    'dourada': 'Sea Bream', 'sea bream': 'Sea Bream',
    'truta': 'Trout', 'trout': 'Trout',
    'sardinha': 'Sardine', 'sardine': 'Sardine',
    'marisco': 'Seafood', 'seafood': 'Seafood',
    'linguado': 'Sole', 'sole': 'Sole',
    'polvo': 'Octopus', 'octopus': 'Octopus',
    'cavala': 'Mackerel', 'mackerel': 'Mackerel',
    // Lacticínios
    'leite': 'Milk', 'milk': 'Milk',
    'natas': 'Cream', 'cream': 'Cream',
    'iogurte': 'Yogurt', 'yogurt': 'Yogurt', 'yoghurt': 'Yogurt',
    'manteiga': 'Butter', 'butter': 'Butter',
    'requeijao': 'Ricotta', 'ricotta': 'Ricotta',
    'queijo': 'Cheese', 'cheese': 'Cheese',
    'mascarpone': 'Mascarpone',
    'ovo': 'Egg', 'ovos': 'Eggs', 'egg': 'Egg', 'eggs': 'Eggs',
    // Charcutaria
    'fiambre': 'Ham', 'ham': 'Ham',
    'presunto': 'Prosciutto', 'prosciutto': 'Prosciutto',
    'bacon': 'Bacon',
    'chourico': 'Chorizo', 'chorizo': 'Chorizo',
    'salame': 'Salami', 'salami': 'Salami',
    'mortadela': 'Mortadella', 'mortadella': 'Mortadella',
    'salsichas': 'Sausages', 'salsichas frescas': 'Sausages', 'sausage': 'Sausage', 'sausages': 'Sausages',
    'alheira': 'Alheira',
    // Fruta
    'maca': 'Apple', 'apple': 'Apple',
    'pera': 'Pear', 'pear': 'Pear',
    'banana': 'Banana',
    'laranja': 'Orange', 'orange': 'Orange',
    'limao': 'Lemon', 'lemon': 'Lemon',
    'uva': 'Grape', 'uvas': 'Grapes', 'grape': 'Grape', 'grapes': 'Grapes',
    'morango': 'Strawberry', 'morangos': 'Strawberries', 'strawberry': 'Strawberry',
    'melao': 'Melon', 'melon': 'Melon',
    'melancia': 'Watermelon', 'watermelon': 'Watermelon',
    'ananas': 'Pineapple', 'pineapple': 'Pineapple',
    'kiwi': 'Kiwi',
    'manga': 'Mango', 'mango': 'Mango',
    'pessego': 'Peach', 'peach': 'Peach',
    'cereja': 'Cherry', 'cherry': 'Cherry',
    'ameixa': 'Plum', 'plum': 'Plum',
    'framboesa': 'Raspberry', 'raspberry': 'Raspberry',
    'mirtilo': 'Blueberry', 'blueberry': 'Blueberry',
    'abacate': 'Avocado', 'avocado': 'Avocado',
    'coco': 'Coconut', 'coconut': 'Coconut',
    // Massas e Conservas
    'arroz': 'Rice', 'rice': 'Rice',
    'massa': 'Pasta', 'pasta': 'Pasta',
    'esparguete': 'Spaghetti', 'spaghetti': 'Spaghetti',
    'penne': 'Penne',
    'lasanha': 'Lasagna', 'lasagna': 'Lasagna',
    'macarrao': 'Macaroni', 'macaroni': 'Macaroni',
    'grao': 'Chickpeas', 'chickpeas': 'Chickpeas',
    'lentilha': 'Lentils', 'lentilhas': 'Lentils', 'lentils': 'Lentils',
    'feijao': 'Beans', 'beans': 'Beans',
    'polpa de tomate': 'Tomato Pulp', 'tomato pulp': 'Tomato Pulp',
    'noodles': 'Noodles',
    // Pão e Sobremesas
    'pao': 'Bread', 'bread': 'Bread',
    'tosta': 'Toast', 'tostas': 'Toast', 'toast': 'Toast',
    'bolacha': 'Biscuit', 'bolachas': 'Biscuits', 'biscuit': 'Biscuit', 'cookie': 'Cookie',
    'farinha': 'Flour', 'flour': 'Flour',
    'acucar': 'Sugar', 'sugar': 'Sugar',
    'chocolate': 'Chocolate',
    'mel': 'Honey', 'honey': 'Honey',
    'croissant': 'Croissant',
    'bolo': 'Cake', 'cake': 'Cake',
    // Legumes e Vegetais
    'alface': 'Lettuce', 'lettuce': 'Lettuce',
    'cenoura': 'Carrot', 'cenouras': 'Carrots', 'carrot': 'Carrot',
    'tomate': 'Tomato', 'tomates': 'Tomatoes', 'tomato': 'Tomato',
    'cebola': 'Onion', 'cebolas': 'Onions', 'onion': 'Onion',
    'alho': 'Garlic', 'garlic': 'Garlic',
    'brocolo': 'Broccoli', 'brocoli': 'Broccoli', 'broculos': 'Broccoli', 'broccoli': 'Broccoli',
    'espinafre': 'Spinach', 'espinafres': 'Spinach', 'spinach': 'Spinach',
    'courgette': 'Zucchini', 'zucchini': 'Zucchini', 'curgete': 'Zucchini',
    'beringela': 'Aubergine', 'aubergine': 'Aubergine', 'eggplant': 'Eggplant',
    'pimento': 'Bell Pepper', 'bell pepper': 'Bell Pepper', 'capsicum': 'Capsicum',
    'pepino': 'Cucumber', 'cucumber': 'Cucumber',
    'batata': 'Potato', 'batatas': 'Potatoes', 'potato': 'Potato',
    'couve': 'Cabbage', 'cabbage': 'Cabbage',
    'ervilha': 'Peas', 'ervilhas': 'Peas', 'peas': 'Peas',
    'cogumelo': 'Mushroom', 'cogumelos': 'Mushrooms', 'mushroom': 'Mushroom',
    'aipo': 'Celery', 'celery': 'Celery',
    'nabo': 'Turnip', 'turnip': 'Turnip',
    'abobora': 'Pumpkin', 'pumpkin': 'Pumpkin',
    'milho': 'Corn', 'corn': 'Corn',
    'rucula': 'Rocket', 'rocket': 'Rocket', 'arugula': 'Arugula',
    'beterraba': 'Beetroot', 'beetroot': 'Beetroot',
    'funcho': 'Fennel', 'fennel': 'Fennel',
    'rabanete': 'Radish', 'radish': 'Radish',
    'alho frances': 'Leek', 'alho porro': 'Leek', 'leek': 'Leek',
    'agriao': 'Watercress', 'watercress': 'Watercress',
    // Condimentos
    'azeite': 'Olive Oil', 'olive oil': 'Olive Oil',
    'oleo': 'Oil', 'oil': 'Oil',
    'sal': 'Salt', 'salt': 'Salt',
    'pimenta': 'Pepper', 'pepper': 'Pepper',
    'vinagre': 'Vinegar', 'vinegar': 'Vinegar',
    'mostarda': 'Mustard', 'mustard': 'Mustard',
    'ketchup': 'Ketchup',
    'molho': 'Sauce', 'sauce': 'Sauce',
    'salsa': 'Parsley', 'parsley': 'Parsley',
    'coentro': 'Coriander', 'coentros': 'Coriander', 'coriander': 'Coriander',
    'manjericao': 'Basil', 'basil': 'Basil',
    'oregao': 'Oregano', 'oregano': 'Oregano',
    'tomilho': 'Thyme', 'thyme': 'Thyme',
    'louro': 'Bay Leaf', 'bay leaf': 'Bay Leaf',
    'alecrim': 'Rosemary', 'rosemary': 'Rosemary',
    'curcuma': 'Turmeric', 'turmeric': 'Turmeric',
    'paprika': 'Paprika', 'colorau': 'Paprika',
    'caril': 'Curry', 'curry': 'Curry',
    'canela': 'Cinnamon', 'cinnamon': 'Cinnamon',
    'noz moscada': 'Nutmeg', 'nutmeg': 'Nutmeg',
    'gengibre': 'Ginger', 'ginger': 'Ginger',
    'caldo': 'Stock', 'stock': 'Stock',
    'cominhos': 'Cumin', 'cumin': 'Cumin',
};

/**
 * Returns the canonical EN name for a PT (or EN) ingredient name.
 * Uses normalized lookup (no accents, lowercase). Returns null if not found.
 */
function getEnSynonym(name) {
    var key = _normalize((name || '').trim().toLowerCase());
    return PT_EN_SYNONYMS[key] || null;
}

/**
 * Weekday index used by the week grid: Monday = 0 … Sunday = 6.
 */
function weekdayIndex(date) {
    var d = date || new Date();
    return (d.getDay() + 6) % 7;
}

function getWeekStartDate(date) {
    var d = date ? new Date(date.getTime()) : new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - weekdayIndex(d));
    return d;
}

function weekDateKey(date) {
    var d = getWeekStartDate(date);
    var month = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
}

function formatWeekRange(date) {
    var start = getWeekStartDate(date);
    var end = new Date(start.getTime());
    end.setDate(end.getDate() + 6);
    return formatDateRange(start, end);
}

function formatDateRange(start, end) {
    return start.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }) + ' – ' +
        end.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Local calendar date as 'YYYY-MM-DD' (no timezone shift).
 */
function dateKey(date) {
    var d = date || new Date();
    var month = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
}

function parseDateKey(key) {
    var parts = String(key || '').split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

/**
 * Consecutive day keys for a planning cycle starting on `start`.
 */
function createCycleDates(start, count) {
    var dates = [];
    for (var i = 0; i < count; i++) {
        var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        dates.push(dateKey(d));
    }
    return dates;
}

/**
 * Adds the day after the last one (or `fallbackDate` when the cycle is empty).
 */
function appendCycleDay(dates, fallbackDate) {
    var list = (dates || []).slice();
    if (!list.length) return [dateKey(fallbackDate || new Date())];
    var last = parseDateKey(list[list.length - 1]);
    list.push(dateKey(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1)));
    return list;
}

/**
 * Removes the entry at `idx` from an index-keyed map ({'0': x, '1': y, …})
 * and shifts later entries down so keys stay aligned with the dates array.
 */
function removeDayFromMap(map, idx) {
    var result = {};
    Object.keys(map || {}).forEach(function(key) {
        var i = Number(key);
        if (i === idx) return;
        result[String(i > idx ? i - 1 : i)] = map[key];
    });
    return result;
}

function suggestWeekAssignments(recipes, stats, week, typesByRecipe, dayCount) {
    var used = {};
    Object.keys(week || {}).forEach(function(day) {
        if (week[day]) used[week[day]] = true;
    });
    var candidates = Object.keys(recipes || {}).filter(function(id) {
        return !used[id] && (!stats[id] || stats[id].tier !== 'arquivo');
    });
    candidates.sort(function(a, b) {
        var aStats = stats[a] || {};
        var bStats = stats[b] || {};
        var aLast = aStats.lastCooked || 0;
        var bLast = bStats.lastCooked || 0;
        return aLast - bLast || (aStats.countRecent || 0) - (bStats.countRecent || 0) ||
            recipes[a].name.localeCompare(recipes[b].name);
    });

    var assignments = {};
    var lastType = null;
    var total = typeof dayCount === 'number' ? dayCount : 7;
    for (var day = 0; day < total && candidates.length; day++) {
        if (week && week[String(day)]) continue;
        var candidateIndex = candidates.findIndex(function(id) {
            return (typesByRecipe[id] || 'vegetariano') !== lastType;
        });
        if (candidateIndex < 0) candidateIndex = 0;
        var recipeId = candidates.splice(candidateIndex, 1)[0];
        assignments[String(day)] = recipeId;
        lastType = typesByRecipe[recipeId] || 'vegetariano';
    }
    return assignments;
}

/**
 * Number of days in the week object that have a recipe assigned.
 */
function countPlannedMeals(week) {
    if (!week) return 0;
    return Object.keys(week).filter(function(k) { return !!week[k]; }).length;
}

/**
 * Tab to open on start: the shopping list when there is something left to buy,
 * otherwise the week planner.
 */
function pickStartTab(pendingShoppingCount) {
    return pendingShoppingCount > 0 ? 'lista' : 'semana';
}

/**
 * Portuguese pluralisation helper: plural(1,'refeição','refeições') → '1 refeição'.
 */
function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
}

// ---- Weekly cycle helpers (tiers, household reminders, review stats) --------

var DAY_MS = 24 * 60 * 60 * 1000;

var TIER_RULES = {
    habitualMinCount: 3,     // cooked at least this many times…
    habitualWindowDays: 84,  // …in the last 12 weeks
    sometimesWindowDays: 182,
    newRecipeGraceDays: 30
};

/**
 * Where an ingredient is usually kept at home, used to order the "Gerar lista"
 * review so it follows a walk through the house rather than the supermarket.
 */
var HOUSE_LOCATIONS = [
    { id: 'frigo',    label: 'Frigorífico',      icon: '🧊', cats: ['Lacticínios', 'Charcutaria, Queijos e Massa Fresca', 'Carne', 'Peixe', 'Congelados'] },
    { id: 'frescos',  label: 'Fruta e legumes',  icon: '🥬', cats: ['Legumes e Vegetais', 'Fruta'] },
    { id: 'despensa', label: 'Despensa',         icon: '🥫', cats: ['Mercadoria Seca', 'Pão e Bolos'] },
    { id: 'casa',     label: 'Casa e higiene',   icon: '🧴', cats: ['Casa e Higiene'] },
    { id: 'outros',   label: 'Outros',           icon: '🛒', cats: ['Outros'] }
];

function getHouseLocation(categoria) {
    for (var i = 0; i < HOUSE_LOCATIONS.length; i++) {
        if (HOUSE_LOCATIONS[i].cats.indexOf(categoria) !== -1) return HOUSE_LOCATIONS[i].id;
    }
    return 'outros';
}

/** Finds the recipe id for a history slot recipe ({ id?, name }), by id first, then by name. */
function matchHistoryRecipe(slotRecipe, recipes) {
    if (!slotRecipe || !recipes) return null;
    if (slotRecipe.id && recipes[slotRecipe.id]) return slotRecipe.id;
    var key = (slotRecipe.name || '').trim().toLowerCase();
    if (!key) return null;
    var ids = Object.keys(recipes);
    for (var i = 0; i < ids.length; i++) {
        if (((recipes[ids[i]] && recipes[ids[i]].name) || '').trim().toLowerCase() === key) return ids[i];
    }
    return null;
}

/** A history slot counts as cooked unless it was explicitly marked as skipped or eaten out. */
function slotWasCooked(slot) {
    return !!(slot && slot.recipe) && (!slot.status || slot.status === 'done');
}

/**
 * Computes usage stats and the automatic tier for every recipe.
 * Tiers: 'habitual' | 'asvezes' | 'arquivo'. A manual recipe.tier of 'pin' or
 * 'archive' overrides the computed value (pinned → habitual).
 * Returns { rid: { count, countRecent, lastCooked, tier, autoTier, manual } }.
 */
function computeRecipeStats(recipes, history, nowMs) {
    var now = nowMs || Date.now();
    var stats = {};
    Object.keys(recipes || {}).forEach(function(rid) {
        stats[rid] = { count: 0, countRecent: 0, lastCooked: null };
    });
    (history || []).forEach(function(entry) {
        var t = Date.parse(entry && entry.date);
        if (isNaN(t)) return;
        (entry.week || []).forEach(function(slot) {
            if (!slotWasCooked(slot)) return;
            var rid = matchHistoryRecipe(slot.recipe, recipes);
            if (!rid) return;
            var s = stats[rid];
            s.count++;
            if (now - t <= TIER_RULES.habitualWindowDays * DAY_MS) s.countRecent++;
            if (s.lastCooked === null || t > s.lastCooked) s.lastCooked = t;
        });
    });
    var hasHistory = (history || []).length > 0;
    Object.keys(stats).forEach(function(rid) {
        var s = stats[rid];
        var r = recipes[rid] || {};
        var created = Date.parse(r.createdAt);
        var auto;
        if (s.countRecent >= TIER_RULES.habitualMinCount) auto = 'habitual';
        else if (s.lastCooked !== null && now - s.lastCooked <= TIER_RULES.sometimesWindowDays * DAY_MS) auto = 'asvezes';
        else if (!hasHistory) auto = 'asvezes';
        else if (!isNaN(created) && now - created <= TIER_RULES.newRecipeGraceDays * DAY_MS) auto = 'asvezes';
        else auto = 'arquivo';
        s.autoTier = auto;
        s.manual = r.tier === 'pin' || r.tier === 'archive' ? r.tier : null;
        s.tier = r.tier === 'pin' ? 'habitual' : r.tier === 'archive' ? 'arquivo' : auto;
    });
    return stats;
}

/** Short Portuguese "há X" label for a past timestamp. */
function timeAgoLabel(ts, nowMs) {
    if (ts === null || ts === undefined || isNaN(ts)) return 'nunca';
    var days = Math.floor(((nowMs || Date.now()) - ts) / DAY_MS);
    if (days <= 0) return 'hoje';
    if (days === 1) return 'ontem';
    if (days < 14) return 'há ' + days + ' dias';
    if (days < 60) return 'há ' + Math.round(days / 7) + ' sem';
    return 'há ' + Math.round(days / 30) + ' meses';
}

var DEFAULT_RECURRING_EVERY = 21;

/** Days until a recurring household item should be checked again (≤ 0 means due). */
function recurringDaysLeft(rec, nowMs) {
    var r = rec || {};
    var every = r.every || DEFAULT_RECURRING_EVERY;
    var base = Math.max(r.lastBought || 0, r.lastChecked || 0);
    if (!base) return 0;
    return Math.ceil(every - ((nowMs || Date.now()) - base) / DAY_MS);
}

function isRecurringDue(rec, nowMs) {
    return recurringDaysLeft(rec, nowMs) <= 0;
}

/**
 * Records a purchase of a recurring item and learns its real interval
 * (average of the previous estimate and the observed gap, clamped to 3–120 days).
 */
function updateRecurringOnPurchase(rec, nowMs) {
    var now = nowMs || Date.now();
    var r = Object.assign({ every: DEFAULT_RECURRING_EVERY }, rec || {});
    if (r.lastBought) {
        var gap = (now - r.lastBought) / DAY_MS;
        if (gap >= 1) r.every = Math.min(120, Math.max(3, Math.round((r.every + gap) / 2)));
    }
    r.lastBought = now;
    r.lastChecked = now;
    return r;
}

/** Records one "Gerar lista" review of an ingredient: hadIt = removed because it was at home. */
function updateHaveStats(stats, hadIt) {
    var seen = ((stats && stats.seen) || 0) + 1;
    var have = ((stats && stats.have) || 0) + (hadIt ? 1 : 0);
    // Keep a sliding window of ~10 reviews so habits can change.
    if (seen > 10) { have = Math.round(have * 10 / seen); seen = 10; }
    return { seen: seen, have: have };
}

/** True when an ingredient was at home in most recent reviews (≥ 3 reviews, ≥ 70 %). */
function usuallyHave(stats) {
    return !!stats && stats.seen >= 3 && stats.have / stats.seen >= 0.7;
}

/** Toggles the end-of-week status of a day: feito ↔ não feito. */
function nextWeekStatus(status) {
    return status === 'done' ? 'skip' : 'done';
}

/**
 * Normalised status of a history slot: legacy entries without status count as done,
 * legacy 'out' (ate out) counts as not made.
 */
function slotStatus(slot) {
    if (!slot || !slot.status) return 'done';
    return slot.status === 'done' ? 'done' : 'skip';
}

function countWeekStatuses(entry) {
    var counts = { done: 0, skip: 0 };
    ((entry && entry.week) || []).forEach(function(slot) {
        if (!slot || !slot.recipe) return;
        counts[slotStatus(slot)]++;
    });
    return counts;
}

// ---- Post-meal rating & prep time --------------------------------------------

var RATING_LEVELS = [
    { key: 'bad',   icon: '😕', label: 'Fraca' },
    { key: 'ok',    icon: '🙂', label: 'OK' },
    { key: 'great', icon: '😋', label: 'Muito boa' },
    { key: 'wow',   icon: '🤩', label: 'Surpreendeu' }
];
// 120 is the "more than 1 h 30" option.
var PREP_TIME_OPTIONS = [15, 30, 45, 60, 75, 90, 120];
// Only the most recent times count, so the typical time follows how the recipe is cooked now.
var PREP_TIME_RECENT = 5;

function getRatingLevel(key) {
    for (var i = 0; i < RATING_LEVELS.length; i++) if (RATING_LEVELS[i].key === key) return RATING_LEVELS[i];
    return null;
}

function formatPrepMin(min) {
    if (!min) return '';
    if (min > 90) return '+1 h 30';
    if (min < 60) return min + ' min';
    var rest = min - 60;
    return '1 h' + (rest ? ' ' + rest : '');
}

/** Snaps any minute value to the closest PREP_TIME_OPTIONS value (null for empty/invalid). */
function snapPrepMin(min) {
    var n = Number(min);
    if (!n || n <= 0) return null;
    var best = PREP_TIME_OPTIONS[0];
    PREP_TIME_OPTIONS.forEach(function(o) { if (Math.abs(o - n) < Math.abs(best - n)) best = o; });
    return best;
}

/**
 * Ratings and prep times per recipe from history entries (most recent first).
 * Only cooked slots count.
 * Returns { rid: { counts: { bad, ok, great, wow }, total, times: [min, …], notes: [{ note, date, rating }, …] } }.
 */
function computeRatingStats(recipes, history) {
    var out = {};
    (history || []).forEach(function(entry) {
        ((entry && entry.week) || []).forEach(function(slot) {
            if (!slotWasCooked(slot) || (!slot.rating && !slot.min && !slot.note)) return;
            var rid = matchHistoryRecipe(slot.recipe, recipes);
            if (!rid) return;
            var s = out[rid] || (out[rid] = { counts: { bad: 0, ok: 0, great: 0, wow: 0 }, total: 0, times: [], notes: [] });
            if (getRatingLevel(slot.rating)) { s.counts[slot.rating]++; s.total++; }
            if (slot.min > 0) s.times.push(slot.min);
            if (slot.note) s.notes.push({ note: slot.note, date: slot.date || null, rating: slot.rating || null });
        });
    });
    return out;
}

/** Most ratings are "Fraca": the recipe goes to the end of the suggestions. */
function isPoorlyRated(stat) {
    return !!stat && stat.total > 0 && stat.counts.bad * 2 > stat.total;
}

/** Typical prep time: median of the latest recorded times, else the recipe's estimate, else null. */
function typicalPrepMin(stat, recipe) {
    var times = ((stat && stat.times) || []).slice(0, PREP_TIME_RECENT).sort(function(a, b) { return a - b; });
    if (times.length) {
        var mid = Math.floor(times.length / 2);
        return snapPrepMin(times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2);
    }
    return snapPrepMin(recipe && recipe.prepMin);
}

function isQuickPrep(min) {
    return !!min && min <= 30;
}

/** Most frequent rating key (ties go to the better level), or null without ratings. */
function topRating(stat) {
    if (!stat || !stat.total) return null;
    var best = null;
    RATING_LEVELS.forEach(function(l) {
        if (stat.counts[l.key] && (!best || stat.counts[l.key] >= stat.counts[best])) best = l.key;
    });
    return best;
}

// CommonJS export (used by Jest tests); no-op in browser
if (typeof module !== 'undefined') {
    module.exports = { DEFAULT_ICONS: DEFAULT_ICONS, ICON_RULES: ICON_RULES, CATEGORIAS: CATEGORIAS, CATEGORIA_ICONS: CATEGORIA_ICONS, INGREDIENT_ICONS: INGREDIENT_ICONS, INGREDIENT_UNITS: INGREDIENT_UNITS, CATEGORIA_RULES: CATEGORIA_RULES, PT_EN_SYNONYMS: PT_EN_SYNONYMS, autoAssignIcon: autoAssignIcon, autoAssignCategoria: autoAssignCategoria, normalizeIngredientCategory: normalizeIngredientCategory, getIngredientIcon: getIngredientIcon, formatIngredientQuantity: formatIngredientQuantity, summarizePurchasesForMonth: summarizePurchasesForMonth, findDuplicateIngredients: findDuplicateIngredients, ingredientUnitsConflict: ingredientUnitsConflict, getEnSynonym: getEnSynonym, esc: esc, uid: uid, slugId: slugId, getRecipeFoodType: getRecipeFoodType, weekdayIndex: weekdayIndex, getWeekStartDate: getWeekStartDate, weekDateKey: weekDateKey, formatWeekRange: formatWeekRange, formatDateRange: formatDateRange, dateKey: dateKey, parseDateKey: parseDateKey, createCycleDates: createCycleDates, appendCycleDay: appendCycleDay, removeDayFromMap: removeDayFromMap, suggestWeekAssignments: suggestWeekAssignments, countPlannedMeals: countPlannedMeals, pickStartTab: pickStartTab, plural: plural, DAY_MS: DAY_MS, TIER_RULES: TIER_RULES, HOUSE_LOCATIONS: HOUSE_LOCATIONS, getHouseLocation: getHouseLocation, matchHistoryRecipe: matchHistoryRecipe, slotWasCooked: slotWasCooked, computeRecipeStats: computeRecipeStats, timeAgoLabel: timeAgoLabel, DEFAULT_RECURRING_EVERY: DEFAULT_RECURRING_EVERY, recurringDaysLeft: recurringDaysLeft, isRecurringDue: isRecurringDue, updateRecurringOnPurchase: updateRecurringOnPurchase, updateHaveStats: updateHaveStats, usuallyHave: usuallyHave, nextWeekStatus: nextWeekStatus, slotStatus: slotStatus, countWeekStatuses: countWeekStatuses, RATING_LEVELS: RATING_LEVELS, PREP_TIME_OPTIONS: PREP_TIME_OPTIONS, getRatingLevel: getRatingLevel, formatPrepMin: formatPrepMin, snapPrepMin: snapPrepMin, computeRatingStats: computeRatingStats, isPoorlyRated: isPoorlyRated, typicalPrepMin: typicalPrepMin, isQuickPrep: isQuickPrep, topRating: topRating };
}
