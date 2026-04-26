<template>
  <AccountLayout
    title="My Orders"
    subtitle="Your order history and current shipments."
    :signed-in="!!authToken"
    @go-auth="$emit('go-auth')"
    @logout="$emit('logout')"
  >
    <div v-if="loading" class="account-empty text-center py-4">
      <span class="empty-icon">⏳</span>
      <p class="mt-3">Loading your orders…</p>
    </div>

    <div v-else-if="error" class="account-banner error">{{ error }}</div>

    <div v-else-if="orders.length === 0" class="account-empty text-center py-5">
      <span class="empty-icon">📦</span>
      <h3 class="mt-3">No orders yet</h3>
      <p class="mb-4">When you place an order it'll show up here.</p>
      <button class="account-btn-primary" @click="$emit('go-shop')">Browse the shop</button>
    </div>

    <div v-else>
      <h2 class="account-section-title">{{ orders.length }} order{{ orders.length === 1 ? '' : 's' }}</h2>

      <div v-for="order in orders" :key="order.id" class="order-card">
        <div class="order-card-head" @click="toggle(order.id)">
          <div>
            <p class="order-id">Order #{{ order.id }}</p>
            <p class="order-date">{{ order.created_at }}</p>
          </div>
          <div class="order-meta">
            <span class="account-pill" :class="statusClass(order.status)">{{ statusLabel(order.status) }}</span>
            <span class="order-total">{{ formatPrice(order.total_amount) }}</span>
            <span class="order-toggle">{{ expanded === order.id ? '−' : '+' }}</span>
          </div>
        </div>

        <div v-if="expanded === order.id" class="order-card-body">
          <div class="order-section-grid">
            <div>
              <p class="order-detail-label">Payment</p>
              <p>{{ paymentLabel(order.payment_method) }} · {{ order.payment_status }}</p>
            </div>
            <div v-if="order.address">
              <p class="order-detail-label">Shipping to</p>
              <p>{{ order.address.full_address }}</p>
            </div>
          </div>

          <div class="order-items">
            <p class="order-detail-label">Items</p>
            <div v-for="item in order.items" :key="item.id" class="order-item-row">
              <div class="order-item-name">
                {{ item.product?.name || 'Product' }}
                <span class="order-item-qty">× {{ item.quantity }}</span>
              </div>
              <div class="order-item-price">{{ formatPrice(item.subtotal) }}</div>
            </div>
          </div>

          <p v-if="order.notes" class="order-notes">"{{ order.notes }}"</p>
        </div>
      </div>
    </div>
  </AccountLayout>
</template>

<script>
import AccountLayout from './AccountLayout.vue';
import { getApiBase } from '../../config.js';

// Friendly Hungarian/English labels for the canonical status enums coming
// from the API. Keeping the mapping in one place means we can localise the
// whole account view by editing these tables.
const STATUS_LABELS = {
  pending:    'Pending',
  processing: 'Processing',
  shipped:    'Shipped',
  arrived:    'Delivered',
  canceled:   'Canceled',
  refunded:   'Refunded',
};

const STATUS_CLASSES = {
  arrived:  'success',
  shipped:  'success',
  pending:  'warn',
  processing: 'warn',
  canceled: 'danger',
  refunded: 'danger',
};

const PAYMENT_LABELS = {
  card:          'Card',
  bank_transfer: 'Bank Transfer',
  transfer:      'Bank Transfer',
};

export default {
  name: 'AccountOrders',
  components: { AccountLayout },
  emits: ['go-auth', 'go-shop', 'logout'],
  data() {
    return {
      authToken: localStorage.getItem('buttercup_token') || null,
      orders:    [],
      loading:   false,
      error:     '',
      expanded:  null,
    };
  },
  created() {
    if (this.authToken) this.loadOrders();
  },
  methods: {
    async loadOrders() {
      this.loading = true;
      this.error   = '';
      try {
        const res = await fetch(`${getApiBase()}/orders`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${this.authToken}`,
          },
        });
        if (res.status === 401) {
          // Token expired or revoked. The AuthDelegatingHandler-equivalent
          // for the storefront is just clearing local storage and bumping
          // the user back to the login screen.
          localStorage.removeItem('buttercup_token');
          localStorage.removeItem('buttercup_user');
          this.authToken = null;
          this.$emit('go-auth');
          return;
        }
        if (!res.ok) {
          this.error = 'Could not load your orders right now.';
          return;
        }
        const json = await res.json();
        this.orders = Array.isArray(json) ? json : (json.data ?? []);
      } catch {
        this.error = 'Network error — please try again.';
      } finally {
        this.loading = false;
      }
    },
    toggle(id) {
      this.expanded = this.expanded === id ? null : id;
    },
    statusLabel(s) { return STATUS_LABELS[s] ?? s; },
    statusClass(s) { return STATUS_CLASSES[s] ?? ''; },
    paymentLabel(p) { return PAYMENT_LABELS[p] ?? p; },
    formatPrice(value) {
      // Server stores HUF — show with thousand separators and "Ft" suffix
      // so nothing is lost in translation between the storefront's display
      // (€) and the on-record currency.
      const n = Math.round(Number(value) || 0);
      return `${n.toLocaleString('hu-HU')} Ft`;
    },
  },
};
</script>

<style>
.order-card {
  background: var(--white-warm, #fff);
  border: 1px solid rgba(156, 159, 136, 0.22);
  border-radius: 6px;
  margin-bottom: 12px;
  overflow: hidden;
}
.order-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  cursor: pointer;
  gap: 16px;
  flex-wrap: wrap;
  transition: background 0.2s;
}
.order-card-head:hover { background: rgba(232, 213, 176, 0.18); }
.order-id   { font-family: var(--font-serif); font-size: 18px; margin: 0; color: var(--text-dark); }
.order-date { font-size: 13px; color: var(--text-light); margin: 0; }
.order-meta { display: flex; align-items: center; gap: 14px; font-family: var(--font-sans); }
.order-total { font-family: var(--font-serif); font-size: 18px; color: var(--text-dark); }
.order-toggle {
  display: inline-flex;
  width: 24px; height: 24px;
  border-radius: 50%;
  background: var(--beige-light);
  color: var(--dusty-rose);
  align-items: center; justify-content: center;
  font-size: 18px; line-height: 1;
}

.order-card-body {
  padding: 16px 20px 20px 20px;
  background: rgba(245, 240, 229, 0.5);
  border-top: 1px solid rgba(156, 159, 136, 0.18);
}
.order-section-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 14px;
}
@media (max-width: 575px) {
  .order-section-grid { grid-template-columns: 1fr; }
}
.order-detail-label {
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-light);
  margin: 0 0 4px 0;
}
.order-section-grid p:not(.order-detail-label),
.order-items p:not(.order-detail-label) {
  margin: 0;
  font-size: 14px;
  color: var(--text-dark);
}
.order-items { margin-top: 10px; }
.order-item-row {
  display: flex; justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px dashed rgba(156, 159, 136, 0.2);
  font-size: 14px;
}
.order-item-row:last-child { border-bottom: none; }
.order-item-qty { color: var(--text-light); font-size: 13px; margin-left: 6px; }
.order-notes { margin-top: 12px; color: var(--text-light); font-style: italic; font-size: 14px; }
</style>
