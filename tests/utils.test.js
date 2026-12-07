'use strict';

const { autoAssignIcon, esc, uid, DEFAULT_ICONS, CATEGORIAS, autoAssignCategoria, normalizeIngredientCategory, getIngredientIcon, formatIngredientQuantity, summarizePurchasesForMonth, findDuplicateIngredients, ingredientUnitsConflict, getRecipeFoodType, getEnSynonym, weekdayIndex, getWeekStartDate, weekDateKey, createCycleDates, parseDateKey, appendCycleDay, removeDayFromMap, suggestWeekAssignments, countPlannedMeals, pickStartTab, plural, DAY_MS, HOUSE_LOCATIONS, getHouseLocation, matchHistoryRecipe, slotWasCooked, computeRecipeStats, timeAgoLabel, DEFAULT_RECURRING_EVERY, recurringDaysLeft, isRecurringDue, updateRecurringOnPurchase, updateHaveStats, usuallyHave, nextWeekStatus, countWeekStatuses, computeRatingStats, isPoorlyRated, typicalPrepMin, formatPrepMin, isQuickPrep, topRating } = require('../utils');

describe('week date helpers', () => {
    test('returns Monday as the start of the week', () => {
        expect(weekDateKey(new Date(2026, 10, 23))).toBe('2026-11-23');
        expect(weekDateKey(new Date(2026, 10, 29))).toBe('2026-11-23');
        expect(getWeekStartDate(new Date(2026, 10, 29)).getDay()).toBe(1);
    });
});

describe('flexible cycle days', () => {
    test('creates consecutive days from the start date across month ends', () => {
        expect(createCycleDates(new Date(2026, 10, 29), 3)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01']);
        expect(parseDateKey('2026-12-01').getDate()).toBe(1);
    });

    test('appends the day after the last one, or the fallback date when empty', () => {
        expect(appendCycleDay(['2026-12-30', '2026-12-31'])).toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
        expect(appendCycleDay([], new Date(2026, 11, 5))).toEqual(['2026-12-05']);
    });

    test('removing a day shifts later slots so they keep their recipe', () => {
        expect(removeDayFromMap({ '0': 'a', '1': 'b', '3': 'd' }, 1)).toEqual({ '0': 'a', '2': 'd' });
    });

    test('suggestions only cover the cycle length', () => {
        const result = suggestWeekAssignments({ a: { name: 'A' }, b: { name: 'B' }, c: { name: 'C' } }, {}, {}, {}, 2);
        expect(Object.keys(result)).toEqual(['0', '1']);
    });
});

describe('suggestWeekAssignments', () => {
    const recipes = {
        fish: { name: 'Salmão' },
        meat: { name: 'Frango' },
        veg: { name: 'Caril' },
        archived: { name: 'Receita antiga' }
    };
    const stats = {
        fish: { tier: 'habitual', lastCooked: 200, countRecent: 2 },
        meat: { tier: 'habitual', lastCooked: 100, countRecent: 1 },
        veg: { tier: 'asvezes', lastCooked: 0, countRecent: 0 },
        archived: { tier: 'arquivo', lastCooked: 0, countRecent: 0 }
    };
    const types = { fish: 'peixe', meat: 'carne', veg: 'vegetariano', archived: 'vegetariano' };

    test('fills empty days only, avoids archived/already assigned recipes, and alternates types', () => {
        const result = suggestWeekAssignments(recipes, stats, { '0': 'meat', '2': null }, types);
        expect(result).toEqual({ '1': 'veg', '2': 'fish' });
        expect(result['0']).toBeUndefined();
        expect(Object.values(result)).not.toContain('archived');
    });

    test('returns no suggestions when every recipe is archived or already used', () => {
        expect(suggestWeekAssignments(
            { archived: recipes.archived },
            { archived: stats.archived },
            {},
            types
        )).toEqual({});
    });
});

// ---------------------------------------------------------------------------
// UX helpers
// ---------------------------------------------------------------------------

describe('weekdayIndex', () => {
    test('Monday → 0', () => { expect(weekdayIndex(new Date(2026, 9, 19))).toBe(0); });
    test('Thursday → 3', () => { expect(weekdayIndex(new Date(2026, 9, 22))).toBe(3); });
    test('Sunday → 6', () => { expect(weekdayIndex(new Date(2026, 9, 25))).toBe(6); });
    test('defaults to today', () => { expect(weekdayIndex()).toBe((new Date().getDay() + 6) % 7); });
});

describe('countPlannedMeals', () => {
    test('counts only filled days', () => {
        expect(countPlannedMeals({ '0': 'a', '1': null, '3': 'b', '4': '' })).toBe(2);
    });
    test('handles empty / missing week', () => {
        expect(countPlannedMeals({})).toBe(0);
        expect(countPlannedMeals(null)).toBe(0);
    });
});

describe('pickStartTab', () => {
    test('opens the list when there is something to buy', () => { expect(pickStartTab(3)).toBe('lista'); });
    test('opens the week otherwise', () => { expect(pickStartTab(0)).toBe('semana'); });
});

describe('plural', () => {
    test('singular', () => { expect(plural(1, 'refeição', 'refeições')).toBe('1 refeição'); });
    test('plural', () => { expect(plural(0, 'refeição', 'refeições')).toBe('0 refeições'); });
    test('plural many', () => { expect(plural(4, 'item', 'itens')).toBe('4 itens'); });
});

// ---------------------------------------------------------------------------
// autoAssignIcon
// ---------------------------------------------------------------------------

describe('autoAssignIcon — name matching', () => {
    test('pasta name → 🍝', () => {
        expect(autoAssignIcon('Esparguete à Bolonhesa', [])).toBe('🍝');
    });
    test('pizza name → 🍕', () => {
        expect(autoAssignIcon('Pizza Margherita', [])).toBe('🍕');
    });
    test('sopa name → 🍲', () => {
        expect(autoAssignIcon('Sopa de Legumes', [])).toBe('🍲');
    });
    test('chicken name → 🍗', () => {
        expect(autoAssignIcon('Frango no Forno', [])).toBe('🍗');
    });
    test('salmon name → 🐟', () => {
        expect(autoAssignIcon('Salmão Grelhado', [])).toBe('🐟');
    });
    test('burger name → 🍔', () => {
        expect(autoAssignIcon('Hamburguer Caseiro', [])).toBe('🍔');
        expect(autoAssignIcon('Bacon Burger', [])).toBe('🍔'); // hamburguer rule before ham
    });
    test('salad name → 🥗', () => {
        expect(autoAssignIcon('Caesar Salad', [])).toBe('🥗');
    });
    test('curry name → 🍛', () => {
        expect(autoAssignIcon('Chicken Tikka Masala', [])).toBe('🍛');
    });
    test('sushi name → 🍣', () => {
        expect(autoAssignIcon('Sushi Misto', [])).toBe('🍣');
    });
    test('taco name → 🌮', () => {
        expect(autoAssignIcon('Tacos de Carne', [])).toBe('🌮');
    });
    test('cake name → 🎂', () => {
        expect(autoAssignIcon('Bolo de Chocolate', [])).toBe('🎂');
    });
    test('rice name → 🍚', () => {
        expect(autoAssignIcon('Arroz Basmati', [])).toBe('🍚');
        expect(autoAssignIcon('Risotto de Cogumelos', [])).toBe('🍚');
    });
});

describe('autoAssignIcon — ingredient fallback', () => {
    test('unknown name, chicken ingredient → 🍗', () => {
        expect(autoAssignIcon('Prato Especial', [{ name: 'Frango' }, { name: 'Alho' }])).toBe('🍗');
    });
    test('unknown name, bacon ingredient → 🥓', () => {
        expect(autoAssignIcon('Wrap Especial', [{ name: 'Bacon' }, { name: 'Alface' }])).toBe('🌯');
        // "wrap" in name matches wrap rule first
    });
    test('unknown name, no matching ingredients → default icon', () => {
        expect(autoAssignIcon('Prato Misterioso', [{ name: 'Água' }, { name: 'Sal' }])).toBe(DEFAULT_ICONS[0]);
    });
});

describe('autoAssignIcon — edge cases', () => {
    test('empty name and empty ingredients → default icon', () => {
        expect(autoAssignIcon('', [])).toBe(DEFAULT_ICONS[0]);
    });
    test('null name → does not throw', () => {
        expect(() => autoAssignIcon(null, [])).not.toThrow();
    });
    test('null ingredients → does not throw', () => {
        expect(() => autoAssignIcon('Pizza', null)).not.toThrow();
    });
    test('case-insensitive match', () => {
        expect(autoAssignIcon('PIZZA', [])).toBe('🍕');
        expect(autoAssignIcon('Spaghetti', [])).toBe('🍝');
    });
    test('returns string (emoji)', () => {
        expect(typeof autoAssignIcon('Pizza', [])).toBe('string');
    });
});

// ---------------------------------------------------------------------------
// esc
// ---------------------------------------------------------------------------

describe('esc — HTML escaping', () => {
    test('escapes ampersand', () => {
        expect(esc('a & b')).toBe('a &amp; b');
    });
    test('escapes less-than', () => {
        expect(esc('<script>')).toBe('&lt;script&gt;');
    });
    test('escapes greater-than', () => {
        expect(esc('a > b')).toBe('a &gt; b');
    });
    test('escapes all three at once', () => {
        expect(esc('<a & b>')).toBe('&lt;a &amp; b&gt;');
    });
    test('plain string unchanged', () => {
        expect(esc('hello world')).toBe('hello world');
    });
    test('null → empty string', () => {
        expect(esc(null)).toBe('');
    });
    test('undefined → empty string', () => {
        expect(esc(undefined)).toBe('');
    });
    test('number coerced to string', () => {
        expect(esc(42)).toBe('42');
    });
    test('empty string → empty string', () => {
        expect(esc('')).toBe('');
    });
});

// ---------------------------------------------------------------------------
// uid
// ---------------------------------------------------------------------------

describe('uid', () => {
    test('returns a non-empty string', () => {
        expect(typeof uid()).toBe('string');
        expect(uid().length).toBeGreaterThan(0);
    });
    test('two calls return different values', () => {
        expect(uid()).not.toBe(uid());
    });
    test('contains only alphanumeric characters', () => {
        expect(/^[a-z0-9]+$/i.test(uid())).toBe(true);
    });
});

// ---------------------------------------------------------------------------
// CATEGORIAS
// ---------------------------------------------------------------------------

describe('getIngredientIcon', () => {
    test.each([
        ['Salmão', 'Outros', '🐟'],
        ['Queijo', 'Charcutaria, Queijos e Massa Fresca', '🧀']
    ])('uses the chosen icon for %s without changing its category', (name, categoria, icon) => {
        const ingredient = { name, categoria, icon };
        expect(getIngredientIcon(ingredient)).toBe(icon);
        expect(ingredient.categoria).toBe(categoria);
    });
    test('keeps category icons for ingredients without a manual choice', () => {
        expect(getIngredientIcon({ categoria: 'Peixe' })).toBe('🐟');
        expect(getIngredientIcon({ categoria: 'Lacticínios', icon: '' })).toBe('🥛');
    });
    test('keeps a chosen icon even without a known category', () => {
        expect(getIngredientIcon({ icon: '🧀' })).toBe('🧀');
        expect(getIngredientIcon({ categoria: 'Categoria antiga' })).toBe('🛒');
        expect(getIngredientIcon(null)).toBe('🛒');
    });
});

describe('formatIngredientQuantity', () => {
    test('displays a configured unit without altering quantities that lack one', () => {
        expect(formatIngredientQuantity(2, 'kg')).toBe('2 kg');
        expect(formatIngredientQuantity('1', 'un.')).toBe('1 un.');
        expect(formatIngredientQuantity(3, '')).toBe('3');
        expect(formatIngredientQuantity('a gosto', 'g')).toBe('a gosto');
        expect(formatIngredientQuantity('200 g', 'kg')).toBe('200 g');
        expect(formatIngredientQuantity('', 'kg')).toBe('');
    });
});

describe('summarizePurchasesForMonth', () => {
    test('aggregates only the selected month by ingredient and unit', () => {
        expect(summarizePurchasesForMonth([
            { date: '2026-03-02', name: 'Leite', qty: 2, unit: 'L' },
            { date: '2026-03-12', name: 'leite', qty: 1, unit: 'L' },
            { date: '2026-03-18', name: 'Leite', qty: 500, unit: 'ml' },
            { date: '2026-04-01', name: 'Leite', qty: 3, unit: 'L' }
        ], '2026-03')).toEqual([
            { name: 'Leite', unit: 'L', qty: 3, count: 2 },
            { name: 'Leite', unit: 'ml', qty: 500, count: 1 }
        ]);
    });
});

describe('findDuplicateIngredients', () => {
    test('suggests only exact names after case, accent and punctuation normalization', () => {
        expect(findDuplicateIngredients({
            tomato: { name: 'Tomate' },
            tomate: { name: 'tomáte ' },
            'sweet-potato': { name: 'Batata-doce' },
            sweetpotato: { name: 'batata doce' },
            cherry: { name: 'Tomate cereja' }
        })).toEqual([
            ['tomate', 'tomato'],
            ['sweet-potato', 'sweetpotato']
        ]);
    });
});

describe('ingredientUnitsConflict', () => {
    test('blocks merging groups with different configured units but allows missing units', () => {
        expect(ingredientUnitsConflict(['a', 'b'], {
            a: { unit: 'kg' },
            b: { unit: 'g' }
        })).toBe(true);
        expect(ingredientUnitsConflict(['a', 'b'], {
            a: { unit: 'kg' },
            b: {}
        })).toBe(false);
    });
});

describe('CATEGORIAS', () => {
    test('is an array of 11 strings', () => {
        expect(Array.isArray(CATEGORIAS)).toBe(true);
        expect(CATEGORIAS).toHaveLength(11);
        CATEGORIAS.forEach(function(c) { expect(typeof c).toBe('string'); });
    });
    test('follows the shopping order', () => {
        expect(CATEGORIAS).toEqual(['Lacticínios', 'Mercadoria Seca', 'Legumes e Vegetais', 'Fruta', 'Outros', 'Casa e Higiene', 'Congelados', 'Carne', 'Peixe', 'Charcutaria, Queijos e Massa Fresca', 'Pão e Bolos']);
    });
    test('no duplicate entries', () => {
        var unique = [...new Set(CATEGORIAS)];
        expect(unique).toHaveLength(CATEGORIAS.length);
    });
    test('contains Lacticínios (correct spelling)', () => {
        expect(CATEGORIAS).toContain('Lacticínios');
    });
});

// ---------------------------------------------------------------------------
// autoAssignCategoria
// ---------------------------------------------------------------------------

describe('autoAssignCategoria', () => {
    test('frango → Carne', () => { expect(autoAssignCategoria('Frango')).toBe('Carne'); });
    test('salmão → Peixe (accented input)', () => { expect(autoAssignCategoria('Salmão')).toBe('Peixe'); });
    test('bacalhau → Peixe', () => { expect(autoAssignCategoria('Bacalhau')).toBe('Peixe'); });
    test('leite → Lacticínios', () => { expect(autoAssignCategoria('Leite')).toBe('Lacticínios'); });
    test('queijo → Charcutaria, Queijos e Massa Fresca', () => { expect(autoAssignCategoria('Queijo')).toBe('Charcutaria, Queijos e Massa Fresca'); });
    test('massa fresca → Charcutaria, Queijos e Massa Fresca', () => { expect(autoAssignCategoria('Massa fresca')).toBe('Charcutaria, Queijos e Massa Fresca'); });
    test('fiambre → Charcutaria, Queijos e Massa Fresca', () => { expect(autoAssignCategoria('Fiambre')).toBe('Charcutaria, Queijos e Massa Fresca'); });
    test('chouriço → Charcutaria, Queijos e Massa Fresca (accented)', () => { expect(autoAssignCategoria('Chouriço')).toBe('Charcutaria, Queijos e Massa Fresca'); });
    test('ervilhas congeladas → Congelados', () => { expect(autoAssignCategoria('Ervilhas congeladas')).toBe('Congelados'); });
    test('gelado → Congelados', () => { expect(autoAssignCategoria('Gelado')).toBe('Congelados'); });
    test('banana → Fruta', () => { expect(autoAssignCategoria('Banana')).toBe('Fruta'); });
    test('esparguete → Mercadoria Seca', () => { expect(autoAssignCategoria('Esparguete')).toBe('Mercadoria Seca'); });
    test('arroz → Mercadoria Seca', () => { expect(autoAssignCategoria('Arroz')).toBe('Mercadoria Seca'); });
    test('pão → Pão e Bolos (accented)', () => { expect(autoAssignCategoria('Pão')).toBe('Pão e Bolos'); });
    test('chocolate → Mercadoria Seca', () => { expect(autoAssignCategoria('Chocolate')).toBe('Mercadoria Seca'); });
    test('azeite → Mercadoria Seca', () => { expect(autoAssignCategoria('Azeite')).toBe('Mercadoria Seca'); });
    test('alho → Legumes e Vegetais', () => { expect(autoAssignCategoria('Alho')).toBe('Legumes e Vegetais'); });
    test('cenoura → Legumes e Vegetais', () => { expect(autoAssignCategoria('Cenoura')).toBe('Legumes e Vegetais'); });
    test('unknown → Outros', () => { expect(autoAssignCategoria('Ingrediente Misterioso')).toBe('Outros'); });
    test('null → Outros', () => { expect(autoAssignCategoria(null)).toBe('Outros'); });
    test('case insensitive', () => { expect(autoAssignCategoria('FRANGO')).toBe('Carne'); });
    test('all results are in CATEGORIAS', () => {
        ['Frango','Leite','Fiambre','Banana','Esparguete','Pão','Azeite','Cenoura'].forEach(function(n) {
            expect(CATEGORIAS).toContain(autoAssignCategoria(n));
        });
    });
    // EN ingredient names (bilingual regex coverage)
    test('Chicken → Carne', () => { expect(autoAssignCategoria('Chicken')).toBe('Carne'); });
    test('Salmon → Peixe', () => { expect(autoAssignCategoria('Salmon')).toBe('Peixe'); });
    test('Milk → Lacticínios', () => { expect(autoAssignCategoria('Milk')).toBe('Lacticínios'); });
    test('Cheese → Charcutaria, Queijos e Massa Fresca', () => { expect(autoAssignCategoria('Cheese')).toBe('Charcutaria, Queijos e Massa Fresca'); });
    test('Bread → Pão e Bolos', () => { expect(autoAssignCategoria('Bread')).toBe('Pão e Bolos'); });
    // Household items
    test.each([
        'Papel higiénico', 'Guardanapos', 'Rolo de cozinha', 'Detergente loiça', 'Lixívia',
        'Sacos do lixo', 'Esponjas', 'Gel de banho', 'Champô', 'Pasta de dentes', 'Toalhitas'
    ])('%s → Casa e Higiene', (n) => { expect(autoAssignCategoria(n)).toBe('Casa e Higiene'); });
    test('pasta (food) still → Mercadoria Seca', () => { expect(autoAssignCategoria('Pasta')).toBe('Mercadoria Seca'); });
    test('sal still → Mercadoria Seca', () => { expect(autoAssignCategoria('Sal')).toBe('Mercadoria Seca'); });
    test('lentils → Mercadoria Seca', () => { expect(autoAssignCategoria('Lentils')).toBe('Mercadoria Seca'); });
});

describe('normalizeIngredientCategory', () => {
    test('reclassifies ingredients from the former combined meat and fish category', () => {
        expect(normalizeIngredientCategory('Carne e Peixe', 'Frango')).toBe('Carne');
        expect(normalizeIngredientCategory('Carne e Peixe', 'Salmão')).toBe('Peixe');
    });
    test('maps recognized ingredients from other removed categories', () => {
        expect(normalizeIngredientCategory('Charcutaria', 'Chouriço')).toBe('Charcutaria, Queijos e Massa Fresca');
        expect(normalizeIngredientCategory('Condimentos', 'Azeite')).toBe('Mercadoria Seca');
    });
    test('preserves current categories and falls back for unknown legacy values', () => {
        expect(normalizeIngredientCategory('Peixe', 'Salmão')).toBe('Peixe');
        expect(normalizeIngredientCategory('Categoria antiga', 'Ingrediente Misterioso')).toBe('Outros');
    });
});

// ---------------------------------------------------------------------------
// Weekly cycle helpers
// ---------------------------------------------------------------------------

const NOW = Date.parse('2026-10-23T12:00:00Z');
const daysAgo = (n) => new Date(NOW - n * DAY_MS).toISOString();
const entry = (n, slots) => ({ date: daysAgo(n), week: slots });
const cooked = (name, status) => ({ day: 'X', recipe: { name: name }, status: status });

describe('getHouseLocation', () => {
    test('dairy → frigo', () => { expect(getHouseLocation('Lacticínios')).toBe('frigo'); });
    test('fruit → frescos', () => { expect(getHouseLocation('Fruta')).toBe('frescos'); });
    test('pasta → despensa', () => { expect(getHouseLocation('Mercadoria Seca')).toBe('despensa'); });
    test('household → casa', () => { expect(getHouseLocation('Casa e Higiene')).toBe('casa'); });
    test('unknown → outros', () => { expect(getHouseLocation('???')).toBe('outros'); });
    test('every category has a location', () => {
        CATEGORIAS.forEach((c) => {
            expect(HOUSE_LOCATIONS.some((l) => l.cats.indexOf(c) !== -1)).toBe(true);
        });
    });
});

describe('matchHistoryRecipe', () => {
    const recipes = { a: { name: 'Bolonhesa' }, b: { name: 'Frango' } };
    test('by id', () => { expect(matchHistoryRecipe({ id: 'b', name: 'zzz' }, recipes)).toBe('b'); });
    test('by name (case-insensitive) when id missing', () => { expect(matchHistoryRecipe({ name: ' bolonhesa ' }, recipes)).toBe('a'); });
    test('falls back to name when id was deleted', () => { expect(matchHistoryRecipe({ id: 'gone', name: 'Frango' }, recipes)).toBe('b'); });
    test('null when unknown', () => { expect(matchHistoryRecipe({ name: 'Pizza' }, recipes)).toBeNull(); });
    test('null for empty slot', () => { expect(matchHistoryRecipe(null, recipes)).toBeNull(); });
});

describe('slotWasCooked', () => {
    test('legacy slot without status counts', () => { expect(slotWasCooked(cooked('A'))).toBe(true); });
    test('done counts', () => { expect(slotWasCooked(cooked('A', 'done'))).toBe(true); });
    test('skip does not count', () => { expect(slotWasCooked(cooked('A', 'skip'))).toBe(false); });
    test('out does not count', () => { expect(slotWasCooked(cooked('A', 'out'))).toBe(false); });
    test('empty day does not count', () => { expect(slotWasCooked({ day: 'X', recipe: null })).toBe(false); });
});

describe('computeRecipeStats', () => {
    const recipes = {
        bol: { name: 'Bolonhesa' },
        fra: { name: 'Frango' },
        las: { name: 'Lasanha' },
        nov: { name: 'Nova', createdAt: daysAgo(3) },
        pin: { name: 'Bacalhau', tier: 'pin' },
        arc: { name: 'Caril', tier: 'archive' }
    };
    const history = [
        entry(7,  [cooked('Bolonhesa'), cooked('Frango', 'skip'), cooked('Caril')]),
        entry(14, [cooked('Bolonhesa'), cooked('Frango')]),
        entry(21, [cooked('Bolonhesa'), cooked('Caril'), cooked('Caril')]),
        entry(300, [cooked('Lasanha')])
    ];
    const stats = computeRecipeStats(recipes, history, NOW);

    test('counts only cooked days', () => {
        expect(stats.bol.count).toBe(3);
        expect(stats.fra.count).toBe(1);
    });
    test('lastCooked is the most recent cooked entry', () => {
        expect(stats.bol.lastCooked).toBe(Date.parse(daysAgo(7)));
        expect(stats.fra.lastCooked).toBe(Date.parse(daysAgo(14)));
    });
    test('3+ times in 12 weeks → habitual', () => { expect(stats.bol.tier).toBe('habitual'); });
    test('cooked recently but rarely → asvezes', () => { expect(stats.fra.tier).toBe('asvezes'); });
    test('not cooked for > 6 months → arquivo', () => { expect(stats.las.tier).toBe('arquivo'); });
    test('new recipe never cooked stays visible', () => { expect(stats.nov.tier).toBe('asvezes'); });
    test('pin overrides computed tier', () => {
        expect(stats.pin.tier).toBe('habitual');
        expect(stats.pin.manual).toBe('pin');
        expect(stats.pin.autoTier).toBe('arquivo');
    });
    test('archive overrides even a habitual recipe', () => {
        expect(stats.arc.autoTier).toBe('habitual');
        expect(stats.arc.tier).toBe('arquivo');
    });
    test('without any history nothing is archived', () => {
        const s = computeRecipeStats({ x: { name: 'X' } }, [], NOW);
        expect(s.x.tier).toBe('asvezes');
    });
    test('ignores entries with invalid dates', () => {
        const s = computeRecipeStats({ x: { name: 'X' } }, [{ date: 'nope', week: [cooked('X')] }], NOW);
        expect(s.x.count).toBe(0);
    });
});

describe('timeAgoLabel', () => {
    test('null → nunca', () => { expect(timeAgoLabel(null, NOW)).toBe('nunca'); });
    test('today', () => { expect(timeAgoLabel(NOW - 3600e3, NOW)).toBe('hoje'); });
    test('yesterday', () => { expect(timeAgoLabel(NOW - DAY_MS, NOW)).toBe('ontem'); });
    test('days', () => { expect(timeAgoLabel(NOW - 5 * DAY_MS, NOW)).toBe('há 5 dias'); });
    test('weeks', () => { expect(timeAgoLabel(NOW - 21 * DAY_MS, NOW)).toBe('há 3 sem'); });
    test('months', () => { expect(timeAgoLabel(NOW - 90 * DAY_MS, NOW)).toBe('há 3 meses'); });
});

describe('recurring household items', () => {
    test('never checked → due', () => {
        expect(isRecurringDue(undefined, NOW)).toBe(true);
        expect(isRecurringDue({ every: 10 }, NOW)).toBe(true);
    });
    test('bought recently → not due, days left', () => {
        const rec = { every: 21, lastBought: NOW - 7 * DAY_MS };
        expect(isRecurringDue(rec, NOW)).toBe(false);
        expect(recurringDaysLeft(rec, NOW)).toBe(14);
    });
    test('a recent check postpones the reminder', () => {
        const rec = { every: 21, lastBought: NOW - 40 * DAY_MS, lastChecked: NOW - 2 * DAY_MS };
        expect(isRecurringDue(rec, NOW)).toBe(false);
    });
    test('overdue → due', () => {
        expect(isRecurringDue({ every: 21, lastBought: NOW - 22 * DAY_MS }, NOW)).toBe(true);
    });
    test('first purchase keeps the default interval', () => {
        const r = updateRecurringOnPurchase(undefined, NOW);
        expect(r.every).toBe(DEFAULT_RECURRING_EVERY);
        expect(r.lastBought).toBe(NOW);
        expect(r.lastChecked).toBe(NOW);
    });
    test('learns from the observed gap', () => {
        const r = updateRecurringOnPurchase({ every: 21, lastBought: NOW - 13 * DAY_MS }, NOW);
        expect(r.every).toBe(17);
    });
    test('interval is clamped', () => {
        expect(updateRecurringOnPurchase({ every: 3, lastBought: NOW - 1 * DAY_MS }, NOW).every).toBe(3);
        expect(updateRecurringOnPurchase({ every: 120, lastBought: NOW - 400 * DAY_MS }, NOW).every).toBe(120);
    });
    test('same-day repeat purchase does not change the interval', () => {
        expect(updateRecurringOnPurchase({ every: 21, lastBought: NOW - 3600e3 }, NOW).every).toBe(21);
    });
    test('does not mutate the input', () => {
        const rec = { every: 21, lastBought: NOW - 13 * DAY_MS };
        updateRecurringOnPurchase(rec, NOW);
        expect(rec.every).toBe(21);
    });
});

describe('usuallyHave / updateHaveStats', () => {
    test('needs at least 3 reviews', () => {
        let s = updateHaveStats(undefined, true);
        s = updateHaveStats(s, true);
        expect(usuallyHave(s)).toBe(false);
        s = updateHaveStats(s, true);
        expect(usuallyHave(s)).toBe(true);
    });
    test('below 70 % → false', () => { expect(usuallyHave({ seen: 10, have: 6 })).toBe(false); });
    test('at 70 % → true', () => { expect(usuallyHave({ seen: 10, have: 7 })).toBe(true); });
    test('sliding window caps seen at 10', () => {
        const s = updateHaveStats({ seen: 10, have: 10 }, false);
        expect(s.seen).toBe(10);
        expect(s.have).toBe(9);
    });
    test('undefined → false', () => { expect(usuallyHave(undefined)).toBe(false); });
});

describe('week status helpers', () => {
    test('nextWeekStatus toggles done ↔ skip', () => {
        expect(nextWeekStatus('done')).toBe('skip');
        expect(nextWeekStatus('skip')).toBe('done');
        expect(nextWeekStatus('out')).toBe('done');
        expect(nextWeekStatus(undefined)).toBe('done');
    });
    test('countWeekStatuses counts legacy "out" as not made', () => {
        const e = { week: [cooked('A'), cooked('B', 'skip'), cooked('C', 'out'), cooked('D', 'done'), { day: 'X', recipe: null }] };
        expect(countWeekStatuses(e)).toEqual({ done: 2, skip: 2 });
    });
});

describe('post-meal rating & prep time', () => {
    const recipes = { bac: { name: 'Bacalhau' }, car: { name: 'Caril', prepMin: 40 }, fra: { name: 'Frango' } };
    const rated = (name, rating, min, status) => Object.assign(cooked(name, status), { rating, min });
    const history = [
        entry(7,  [rated('Bacalhau', 'wow', 30), rated('Caril', 'bad', 45), rated('Frango', 'great', 60, 'skip')]),
        entry(14, [rated('Bacalhau', 'great', 45), rated('Caril', 'bad'), cooked('Frango')]),
        entry(21, [rated('Caril', 'ok', 60), rated('Bacalhau', 'nope', 15)])
    ];
    const stats = computeRatingStats(recipes, history);

    test('counts ratings of cooked meals only, ignoring unknown levels', () => {
        expect(stats.bac.counts).toEqual({ bad: 0, ok: 0, great: 1, wow: 1 });
        expect(stats.bac.total).toBe(2);
        expect(stats.fra).toBeUndefined();
    });
    test('keeps times most recent first, even without a rating', () => {
        expect(stats.bac.times).toEqual([30, 45, 15]);
        expect(stats.car.times).toEqual([45, 60]);
    });
    test('isPoorlyRated needs a majority of "Fraca"', () => {
        expect(isPoorlyRated(stats.car)).toBe(true);
        expect(isPoorlyRated(stats.bac)).toBe(false);
        expect(isPoorlyRated({ counts: { bad: 1, ok: 1, great: 0, wow: 0 }, total: 2 })).toBe(false);
        expect(isPoorlyRated(undefined)).toBe(false);
    });
    test('typicalPrepMin uses the median of recorded times, snapped to an option', () => {
        expect(typicalPrepMin(stats.bac, recipes.bac)).toBe(30);
        expect(typicalPrepMin(stats.car, recipes.car)).toBe(45);
    });
    test('typicalPrepMin only looks at the latest 5 times', () => {
        expect(typicalPrepMin({ times: [15, 15, 15, 90, 90, 90, 90] })).toBe(15);
    });
    test('typicalPrepMin falls back to the recipe estimate, then null', () => {
        expect(typicalPrepMin(undefined, recipes.car)).toBe(45);
        expect(typicalPrepMin({ times: [] }, recipes.bac)).toBeNull();
    });
    test('formatPrepMin', () => {
        expect(formatPrepMin(15)).toBe('15 min');
        expect(formatPrepMin(60)).toBe('1 h');
        expect(formatPrepMin(75)).toBe('1 h 15');
        expect(formatPrepMin(90)).toBe('1 h 30');
        expect(formatPrepMin(120)).toBe('+1 h 30');
        expect(formatPrepMin(null)).toBe('');
    });
    test('keeps notes of cooked meals, most recent first', () => {
        const withNote = (name, note, status) => Object.assign(cooked(name, status), { note });
        const s = computeRatingStats(recipes, [
            entry(7, [withNote('Bacalhau', 'Menos sal'), withNote('Caril', 'Não feito', 'skip')]),
            entry(14, [rated('Bacalhau', 'ok'), withNote('Bacalhau', 'Ótimo')])
        ]);
        expect(s.bac.notes.map(n => n.note)).toEqual(['Menos sal', 'Ótimo']);
        expect(s.car).toBeUndefined();
    });
    test('isQuickPrep is up to 30 min', () => {
        expect(isQuickPrep(30)).toBe(true);
        expect(isQuickPrep(45)).toBe(false);
        expect(isQuickPrep(null)).toBe(false);
    });
    test('topRating is the most frequent level, ties to the better one', () => {
        expect(topRating(stats.bac)).toBe('wow');
        expect(topRating(stats.car)).toBe('bad');
        expect(topRating({ counts: { bad: 0, ok: 2, great: 1, wow: 0 }, total: 3 })).toBe('ok');
        expect(topRating(undefined)).toBeNull();
    });
});

// ---------------------------------------------------------------------------
// getRecipeFoodType
// ---------------------------------------------------------------------------

describe('getRecipeFoodType', () => {
    test('salmon name → peixe', () => {
        expect(getRecipeFoodType('Salmao com Legumes', [])).toBe('peixe');
    });
    test('frango name with ingredients → carne', () => {
        expect(getRecipeFoodType('Frango Assado', ['frango', 'alho', 'limao'])).toBe('carne');
    });
    test('vegetarian recipe → vegetariano', () => {
        expect(getRecipeFoodType('Salada de Grao', ['grao', 'tomate', 'cebola'])).toBe('vegetariano');
    });
    test('carne picada in ingredients → carne', () => {
        expect(getRecipeFoodType('Esparguete Bolonhesa', ['carne picada', 'tomate', 'cebola'])).toBe('carne');
    });
    test('empty name and empty ingredients → vegetariano', () => {
        expect(getRecipeFoodType('', [])).toBe('vegetariano');
    });
    test('peixe takes priority over carne', () => {
        expect(getRecipeFoodType('Salmao com Bacon', ['salmon', 'bacon'])).toBe('peixe');
    });
    test('bacalhau → peixe', () => {
        expect(getRecipeFoodType('Bacalhau com Natas', ['bacalhau', 'natas', 'cebola'])).toBe('peixe');
    });
});

// ---------------------------------------------------------------------------
// getEnSynonym
// ---------------------------------------------------------------------------

describe('getEnSynonym', () => {
    test('frango → Chicken (PT)', () => { expect(getEnSynonym('Frango')).toBe('Chicken'); });
    test('salmão → Salmon (accented PT)', () => { expect(getEnSynonym('Salmão')).toBe('Salmon'); });
    test('bacalhau → Cod', () => { expect(getEnSynonym('Bacalhau')).toBe('Cod'); });
    test('leite → Milk', () => { expect(getEnSynonym('Leite')).toBe('Milk'); });
    test('queijo → Cheese', () => { expect(getEnSynonym('Queijo')).toBe('Cheese'); });
    test('cenoura → Carrot', () => { expect(getEnSynonym('Cenoura')).toBe('Carrot'); });
    test('arroz → Rice', () => { expect(getEnSynonym('Arroz')).toBe('Rice'); });
    test('azeite → Olive Oil', () => { expect(getEnSynonym('Azeite')).toBe('Olive Oil'); });
    test('chicken (already EN) → Chicken', () => { expect(getEnSynonym('Chicken')).toBe('Chicken'); });
    test('salmon (already EN) → Salmon', () => { expect(getEnSynonym('Salmon')).toBe('Salmon'); });
    test('case-insensitive', () => { expect(getEnSynonym('FRANGO')).toBe('Chicken'); });
    test('unknown → null', () => { expect(getEnSynonym('Ingrediente Misterioso')).toBeNull(); });
    test('null → null', () => { expect(getEnSynonym(null)).toBeNull(); });
    test('empty string → null', () => { expect(getEnSynonym('')).toBeNull(); });
});
