import { createRouter, createWebHistory } from 'vue-router';

// Routes are kept in sync with the legacy `activeNav` keys (`main`, `shop`,
// `about`, `auth`, `order`) so that the existing template `v-if` blocks in
// `App.vue` continue to work unchanged. The single source of truth for the
// active section is now `route.name`; `App.vue` exposes it as a computed
// `activeNav` for the markup.
const routes = [
  { path: '/', name: 'main' },
  { path: '/shop', name: 'shop' },
  { path: '/about', name: 'about' },
  { path: '/login', name: 'auth' },
  { path: '/checkout', name: 'order' },

  // ── My Account ────────────────────────────────────────────────────────
  // The drawer's four links each map to one of these. Names are kept flat
  // (`account-orders` rather than nested params) so existing `goTo(name)`
  // call sites and the activeNav-based v-if blocks in App.vue stay simple.
  // Auth gating is enforced inside each component (currentUser check) —
  // the router stays plain so back/forward and direct URLs still work.
  { path: '/account/orders',          name: 'account-orders' },
  { path: '/account/wishlist',        name: 'account-wishlist' },
  { path: '/account/addresses',       name: 'account-addresses' },
  { path: '/account/payment-methods', name: 'account-payment-methods' },
  { path: '/account/settings',        name: 'account-settings' },

  // Catch-all keeps unknown URLs on the home page rather than throwing the
  // user into a blank state. We intentionally do NOT add a 404 component yet
  // because the existing UI has no design for one — better to land on the
  // homepage than introduce an unstyled view.
  { path: '/:pathMatch(.*)*', redirect: { name: 'main' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Restore the previous scroll position on back/forward; otherwise scroll
    // to the top so a fresh route doesn't inherit the prior page's scroll.
    return savedPosition || { top: 0 };
  },
});

export default router;
