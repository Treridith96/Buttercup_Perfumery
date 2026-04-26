/**
 * Buttercup Products
 * ------------------
 * Bridges the Laravel `/api/products` resource and the storefront's
 * existing display contract.
 *
 * The shop was originally built around a small, hand-curated array of
 * mock products with bespoke visual properties (palette, bottle gradient,
 * scent-note tags). The real catalog in MySQL has a leaner schema
 * (id, name, description, price, gender, volume_ml, …), so this module
 * fetches the catalog and projects each row into the visual shape that
 * `ShopPage.vue` and the cart drawer already expect — no template change
 * is needed.
 *
 * Mapping rules:
 *   - `family`    ← derived from `gender` (male/female/unisex → readable)
 *   - `price`     ← HUF / PRICE_DIVISOR ≈ EUR-style display value, kept
 *                   in the €60–€225 visual range that the slider was
 *                   designed for. Real currency conversion is a follow-up.
 *   - `volume`    ← API already returns "100ml" / "75ml"; we append " EDP"
 *                   because the seeded catalog is exclusively eau de parfum.
 *   - palette     ← cycled through the 4 original mock palettes by `id`,
 *                   so the shop preserves the same visual variety.
 *   - `notes`     ← short scent tags from the matching palette. The DB has
 *                   no notes column yet, so this is decorative — the shape
 *                   stays consistent with the original mock cards.
 *
 * Returns an empty array on any error so the shop renders the existing
 * empty state instead of crashing — the rest of the UI never assumes
 * products are loaded synchronously.
 */

import { getApiBase } from './config.js';

// HUF is the persisted currency in the seeded catalog (24,990 – 89,990 Ft).
// The frontend's filter slider was designed around €100–€300 price labels,
// so we apply a flat ÷400 to keep that UX intact without touching templates.
// Replace with a real FX hook (or switch the slider to HUF) once we settle
// on a currency strategy.
const PRICE_DIVISOR = 400;

// 4 palettes mirroring the 4 hand-curated mock products (woody, earthy,
// golden, powdery). Cycled deterministically by product id so a given
// product always gets the same visual treatment across reloads.
const PALETTES = [
    {
        bgColor: 'linear-gradient(135deg,#c5c9b0,#9c9f88)',
        bottleColor: '#7a7d5e',
        liquidColor: '#5a5c3a',
        capColor: '#4a4c2a',
        color: '#9C9F88',
        icon: '🌿',
        notes: ['🌿 Vetiver', '🪵 Cedar', '🌱 Oakmoss'],
    },
    {
        bgColor: 'linear-gradient(135deg,#c8896a,#a4623e)',
        bottleColor: '#8c4a2a',
        liquidColor: '#7a3a1a',
        capColor: '#5a2a0a',
        color: '#A4623E',
        icon: '🌶',
        notes: ['🌶 Cardamom', '🍂 Labdanum', '🪨 Amber'],
    },
    {
        bgColor: 'linear-gradient(135deg,#e8d5b0,#cfb586)',
        bottleColor: '#b89560',
        liquidColor: '#a08040',
        capColor: '#7a6030',
        color: '#CFB586',
        icon: '🌼',
        notes: ['🌼 Mimosa', '🪷 Iris', '✨ Musk'],
    },
    {
        bgColor: 'linear-gradient(135deg,#f5f0e5,#ede5d0)',
        bottleColor: '#d5cdb8',
        liquidColor: '#c0b89a',
        capColor: '#a09878',
        color: '#F2EDDE',
        icon: '🌸',
        notes: ['🌸 Neroli', '🕊 Musk', '🌾 Rice'],
    },
];

const FAMILY_BY_GENDER = {
    male:   "Men's · Woody",
    female: "Women's · Floral",
    unisex: 'Unisex · Modern',
};

function paletteFor(id) {
    // Stable per id — products keep the same look across page loads. The
    // (id - 1) lands product id=1 on palette index 0, matching the original
    // mock array order so /shop visually echoes the previous design.
    const safeId = Number(id) > 0 ? Number(id) : 1;
    return PALETTES[(safeId - 1) % PALETTES.length];
}

function shortNameOf(name) {
    // Two-letter ticker for the bottle label, e.g. "Bleu de Chanel" → "BC".
    if (!name) return '';
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w.charAt(0).toUpperCase())
        .join('');
}

function formatVolume(volumeMl) {
    // The API resource already returns "100ml" / "75ml" / null. We append
    // " EDP" to match the original mock copy ("50ml EDP", etc.).
    if (!volumeMl) return '';
    return `${volumeMl} EDP`;
}

/**
 * Project one Laravel ProductResource row onto the storefront's display
 * shape. Exported separately so unit tests can pin the mapping without
 * hitting the network.
 */
export function mapApiProduct(p) {
    const palette = paletteFor(p.id);
    return {
        id:          p.id,
        name:        p.name,
        shortName:   shortNameOf(p.name),
        family:      FAMILY_BY_GENDER[p.gender] ?? 'Unisex · Modern',
        desc:        p.description ?? '',
        price:       Math.max(1, Math.round(Number(p.price) / PRICE_DIVISOR)),
        volume:      formatVolume(p.volume_ml),
        notes:       palette.notes,
        bgColor:     palette.bgColor,
        bottleColor: palette.bottleColor,
        liquidColor: palette.liquidColor,
        capColor:    palette.capColor,
        color:       palette.color,
        icon:        palette.icon,
    };
}

/**
 * Fetch the active catalog and project it onto the storefront's display
 * shape. `per_page=100` is the API's hard cap — plenty of headroom for the
 * seeded catalog (10 products) and a small real catalog.
 *
 * Returns [] on any error so the shop renders the existing empty state.
 * Errors are surfaced via console.warn so support engineers can see them
 * in browser devtools (the eslint no-console rule explicitly allows warn).
 */
export async function fetchProducts() {
    try {
        const res = await fetch(`${getApiBase()}/products?per_page=100`, {
            headers: { Accept: 'application/json' },
        });
        if (!res.ok) {
            console.warn(`[products] API returned ${res.status}`);
            return [];
        }
        const json = await res.json();
        // ProductResource::collection returns `{ data: [...], meta, links }`.
        // Older Laravel shapes return a bare array — handle both for safety.
        const items = Array.isArray(json) ? json : (json.data ?? []);
        return items.map(mapApiProduct);
    } catch (err) {
        console.warn('[products] fetch failed:', err?.message ?? err);
        return [];
    }
}

export default { fetchProducts, mapApiProduct };
