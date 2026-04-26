<template>
  <div id="app">
    <!-- ── Navbar ── -->
    <nav
      class="navbar navbar-expand-lg buttercup-nav fixed-top"
      :class="{ scrolled: isScrolled }"
    >
      <div class="container-xl">
        <a
          class="navbar-brand buttercup-brand"
          href="#"
          @click.prevent="goTo('main')"
        >
          <span class="logo-mark">✦</span>
          <span class="logo-text">BUTTERCUP</span>
        </a>

        <button
          class="navbar-toggler border-0 p-0"
          type="button"
          @click="mobileMenuOpen = !mobileMenuOpen"
          aria-label="Toggle navigation"
        >
          <span class="toggler-icon d-flex flex-column gap-1">
            <span></span><span></span><span></span>
          </span>
        </button>

        <div class="navbar-collapse" :class="{ show: mobileMenuOpen }">
          <ul class="navbar-nav mx-auto gap-lg-1 mb-3 mb-lg-0">
            <li class="nav-item" v-for="item in navItems" :key="item.key">
              <a
                class="nav-link buttercup-link"
                :class="{ active: activeNav === item.key }"
                href="#"
                @click.prevent="goTo(item.key)"
                >{{ item.label }}</a
              >
            </li>
          </ul>
          <div class="d-flex align-items-center gap-1">
            <button class="icon-btn" @click="toggleProfile" title="Profile">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
            <button
              class="icon-btn position-relative"
              @click="toggleCart"
              title="Cart"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span class="cart-badge position-absolute" v-if="cartCount > 0">{{
                cartCount
              }}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- ── Cart Drawer ── -->
    <transition name="slide-right">
      <div class="drawer-backdrop" v-if="cartOpen">
        <div class="drawer-overlay" @click="cartOpen = false"></div>
        <div class="drawer-panel d-flex flex-column">
          <div
            class="drawer-header d-flex justify-content-between align-items-center"
          >
            <h3 class="drawer-title mb-0">
              Your Cart <span class="drawer-count">({{ cartCount }})</span>
            </h3>
            <button class="icon-btn" @click="cartOpen = false">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div
            class="drawer-items flex-grow-1 overflow-auto"
            v-if="cartItems.length"
          >
            <div
              class="cart-item d-flex align-items-center gap-3"
              v-for="item in cartItems"
              :key="item.id + Math.random()"
            >
              <div
                class="cart-item-img d-flex align-items-center justify-content-center flex-shrink-0"
                :style="{ background: item.color }"
              >
                <span>{{ item.icon }}</span>
              </div>
              <div class="flex-grow-1">
                <p class="item-name mb-0">{{ item.name }}</p>
                <p class="item-vol mb-0">{{ item.volume }}</p>
                <p class="item-price mb-0">€{{ item.price }}</p>
              </div>
              <button class="remove-btn" @click="removeFromCart(item.id)">
                ×
              </button>
            </div>
          </div>
          <div
            class="empty-cart d-flex flex-column align-items-center justify-content-center flex-grow-1"
            v-else
          >
            <span style="font-size: 48px">🌿</span>
            <p class="mt-2 mb-0">Your cart is empty</p>
          </div>
          <div class="drawer-footer" v-if="cartItems.length">
            <div class="d-flex justify-content-between mb-3 subtotal-row">
              <span>Subtotal</span><span>€{{ cartTotal }}</span>
            </div>
            <button class="checkout-btn w-100" @click="goToOrder">
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- ── Profile Drawer ── -->
    <transition name="slide-right">
      <div class="drawer-backdrop" v-if="profileOpen">
        <div class="drawer-overlay" @click="profileOpen = false"></div>
        <div class="drawer-panel d-flex flex-column">
          <div
            class="drawer-header d-flex justify-content-between align-items-center"
          >
            <h3 class="drawer-title mb-0">My Account</h3>
            <button class="icon-btn" @click="profileOpen = false">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="p-4 d-flex flex-column align-items-center gap-4">
            <div
              class="profile-avatar d-flex align-items-center justify-content-center"
              :style="currentUser ? { background: 'var(--beige-light)', color: 'var(--dusty-rose)' } : {}"
            >
              <span v-if="currentUser" style="font-family: var(--font-serif); font-size: 28px; color: var(--dusty-rose);">
                {{ currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '?' }}
              </span>
              <svg
                v-else
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <p class="profile-name mb-0">{{ currentUser ? currentUser.name : 'Not Signed In' }}</p>
            <p v-if="currentUser" style="font-size:13px; color: var(--text-light); margin-top:-12px; margin-bottom:0;">{{ currentUser.email }}</p>
            <div class="profile-links w-100">
              <a
                href="#"
                v-for="l in profileLinks"
                :key="l.route"
                :class="currentUser ? '' : 'profile-link-disabled'"
                :title="currentUser ? '' : 'Sign in to access'"
                @click.prevent="openProfileLink(l.route)"
                >{{ l.label }}</a
              >
            </div>
            <button v-if="!currentUser" class="checkout-btn w-100" @click="goToAuth">
              Sign In / Register
            </button>
            <button v-else class="reset-btn w-100" @click="logout">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- ── Order Page ── -->
    <OrderPage
      v-if="activeNav === 'order'"
      :cart-items="cartItems"
      :cart-total="cartTotal"
      @go-back="leaveOrder"
      @go-auth="goToAuth"
      @order-placed="onOrderPlaced"
    />

    <!-- ── Auth Page ── -->
    <AuthPage v-if="activeNav === 'auth'" @auth-success="onAuthSuccess" />

    <!-- ── Shop Page ── -->
    <ShopPage
      v-if="activeNav === 'shop'"
      :products="products"
      :wishlist-ids="wishlistIds"
      @add-to-cart="addToCart"
      @wishlist-toggle="toggleWishlist"
    />

    <!-- ── About Page ── -->
    <AboutPage v-if="activeNav === 'about'" />

    <!-- ── My Account: Orders ── -->
    <AccountOrders
      v-if="activeNav === 'account-orders'"
      @go-auth="goToAuth"
      @go-shop="goTo('shop')"
      @logout="logout"
    />

    <!-- ── My Account: Wishlist ── -->
    <AccountWishlist
      v-if="activeNav === 'account-wishlist'"
      @go-auth="goToAuth"
      @go-shop="goTo('shop')"
      @logout="logout"
      @add-to-cart="addToCart"
      @wishlist-changed="onWishlistChanged"
    />

    <!-- ── My Account: Addresses ── -->
    <AccountAddresses
      v-if="activeNav === 'account-addresses'"
      @go-auth="goToAuth"
      @logout="logout"
    />

    <!-- ── My Account: Payment Methods ── -->
    <AccountPaymentMethods
      v-if="activeNav === 'account-payment-methods'"
      @go-auth="goToAuth"
      @logout="logout"
    />

    <!-- ── My Account: Settings ── -->
    <AccountSettings
      v-if="activeNav === 'account-settings'"
      @go-auth="goToAuth"
      @logout="logout"
      @user-updated="onUserUpdated"
    />

    <!-- ── Frontpage ── -->
    <template v-if="activeNav === 'main'">
      <!-- ── Hero ── -->
      <section class="hero position-relative overflow-hidden">
        <div class="hero-bg">
          <div class="hero-blob blob-1"></div>
          <div class="hero-blob blob-2"></div>
          <div class="grain-overlay"></div>
        </div>
        <div class="container-xl">
          <div class="row align-items-center min-vh-100 py-5">
            <div class="col-lg-6 hero-content text-center text-lg-start">
              <p class="hero-eyebrow">New Collection — Spring 2026</p>
              <h1 class="hero-title">
                <span class="d-block">Wear all</span>
                <span class="d-block accent">Natural.</span>
              </h1>
              <p class="hero-sub mx-auto mx-lg-0">
                Botanical essences, hand-distilled in small batches.<br
                  class="d-none d-xl-block"
                />
              </p>
              <div
                class="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start"
              >
                <button class="cta-primary" @click="goTo('shop')">
                  Explore Collection
                </button>
                <button class="cta-ghost" @click="goTo('about')">Our Story →</button>
              </div>
            </div>

            <div
              class="col-lg-6 d-flex flex-column align-items-center mt-5 mt-lg-0 hero-visual"
            >
              <div
                class="bottle-showcase d-flex align-items-end justify-content-center gap-3"
              >
                <div class="bottle side-bottle small">
                  <div class="bottle-cap"></div>
                  <div class="bottle-body">
                    <div class="bottle-liquid light"></div>
                  </div>
                </div>
                <div class="bottle main-bottle">
                  <div class="bottle-cap"></div>
                  <div class="bottle-body">
                    <div class="bottle-liquid"></div>
                    <div class="bottle-label">
                      <span class="b-name">BUTTERCUP</span>
                      <span class="b-vol">EDP 50ml</span>
                    </div>
                  </div>
                </div>
                <div class="bottle side-bottle">
                  <div class="bottle-cap"></div>
                  <div class="bottle-body">
                    <div class="bottle-liquid dark"></div>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-wrap justify-content-center gap-2 mt-4">
                <span class="tag">🌿 Vetiver</span>
                <span class="tag">🪵 Cedarwood</span>
                <span class="tag">🌸 Neroli</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Marquee ── -->
      <div class="marquee-bar overflow-hidden">
        <div class="marquee-track">
          <span v-for="n in 3" :key="n"
            >HAND-CRAFTED &nbsp;✦&nbsp; BOTANICAL &nbsp;✦&nbsp; SUSTAINABLE
            &nbsp;✦&nbsp; SMALL BATCH &nbsp;✦&nbsp; VEGAN &nbsp;✦&nbsp; CRUELTY
            FREE &nbsp;✦&nbsp;</span
          >
        </div>
      </div>

      <!-- ── Feature Banner ── -->
      <section class="feature-banner">
        <div class="container-xl">
          <div class="row align-items-center g-5">
            <div class="col-lg-5 feature-content">
              <p class="feature-eyebrow">The Art of Fragrance</p>
              <h2>Every bottle tells<br /><em>a story of place.</em></h2>
              <p class="feature-body">
                Our perfumers travel to the source — Moroccan rose fields at
                dawn, Atlas cedar forests, Calabrian bergamot groves — to
                capture essences that speak of landscape and memory.
              </p>
              <button class="cta-primary light" @click="goTo('about')">
                Discover Our Process
              </button>
            </div>
            <div class="col-lg-7">
              <div class="row g-3">
                <div class="col-6" v-for="fc in featureCards" :key="fc.name">
                  <div class="feature-card text-center">
                    <span class="fc-icon d-block mb-2">{{ fc.icon }}</span>
                    <p class="mb-1">{{ fc.name }}</p>
                    <small>{{ fc.origin }}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- ── Testimonials ── -->
      <section class="py-5 testimonials">
        <div class="container-xl">
          <div class="text-center mb-5">
            <p class="section-eyebrow">— What they say</p>
            <h2 class="section-title">Loved by many</h2>
          </div>
          <div class="row g-4">
            <div class="col-12 col-md-4" v-for="t in testimonials" :key="t.id">
              <div class="testimonial h-100">
                <p class="t-stars">★★★★★</p>
                <p class="t-text">"{{ t.text }}"</p>
                <div class="d-flex align-items-center gap-3">
                  <div
                    class="t-avatar d-flex align-items-center justify-content-center flex-shrink-0"
                    :style="{ background: t.color }"
                  >
                    {{ t.initial }}
                  </div>
                  <div>
                    <p class="t-name mb-0">{{ t.name }}</p>
                    <p class="t-product mb-0">{{ t.product }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Newsletter ── -->
      <section class="newsletter py-5">
        <div class="container">
          <div class="row justify-content-center">
            <div class="col-12 col-md-8 col-lg-6 text-center">
              <p class="nl-eyebrow">✦ Join the Circle</p>
              <h2 class="nl-title">
                Natural beauty<br />
                delivered to your inbox.
              </h2>
              <p class="nl-body">
                Seasonal releases, behind-the-scenes stories, and exclusive
                offers for subscribers.
              </p>
              <div class="nl-form d-flex flex-column flex-sm-row">
                <input
                  type="email"
                  placeholder="example@email.com"
                  v-model="email"
                />
                <button @click="subscribe">Subscribe</button>
              </div>
              <p class="nl-note mt-3" v-if="subscribed">
                ✓ Thank you — you're on the list.
              </p>
            </div>
          </div>
        </div>
      </section> </template
    ><!-- end frontpage -->

    <!-- ── Footer ── -->
    <footer class="footer pt-5 pb-4">
      <div class="container-xl">
        <div class="row g-5 pb-5 footer-divider">
          <div class="col-12 col-lg-4">
            <div class="d-flex align-items-center gap-2 mb-3">
              <span class="logo-mark footer-mark">✦</span>
              <span class="logo-text footer-logo-text">BUTTERCUP</span>
            </div>
            <p class="footer-tagline">
              Botanical perfumery made with<br />intention and reverence for
              nature.
            </p>
            <div class="d-flex gap-3 mt-3">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                class="social-link"
                title="Instagram"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                class="social-link"
                title="Facebook"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <path
                    d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                  />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/"
                target="_blank"
                class="social-link"
                title="TikTok"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>
          <div class="col-12 col-lg-8">
            <div class="row g-4">
              <div class="col-6 col-md-4">
                <div class="fl-group d-flex flex-column gap-2">
                  <h4>Shop</h4>
                  <a href="#" @click.prevent="goTo('shop')"
                    >All Fragrances</a
                  >
                  <a href="#" @click.prevent="goTo('shop')"
                    >Collections</a
                  >
                </div>
              </div>
              <div class="col-6 col-md-4">
                <div class="fl-group d-flex flex-column gap-2">
                  <h4>Company</h4>
                  <a href="#" @click.prevent="goTo('about')">Our Story</a>
                  <a href="https://www.facebook.com/" target="_blank"
                    >Facebook</a
                  >
                  <a href="https://www.tiktok.com/" target="_blank">TikTok</a>
                  <a href="https://www.instagram.com/" target="_blank"
                    >Instagram</a
                  >
                </div>
              </div>
              <div class="col-6 col-md-4">
                <div class="fl-group d-flex flex-column gap-2">
                  <h4>Help</h4>
                  <a href="#" @click.prevent="showFaq = true">FAQ</a>
                  <a href="mailto:hello@buttercup.hu">Contact</a>
                  <a href="#" @click.prevent="showPrivacy = true"
                    >Privacy Policy</a
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          class="pt-4 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3"
        >
          <p class="footer-copy mb-0">© 2026 Buttercup. All rights reserved.</p>
        </div>
      </div>
    </footer>

    <!-- ── FAQ Modal ── -->
    <transition name="fade-tab">
      <div
        class="modal-backdrop-simple"
        v-if="showFaq"
        @click.self="showFaq = false"
      >
        <div class="simple-modal">
          <div
            class="simple-modal-header d-flex justify-content-between align-items-center mb-4"
          >
            <h3 class="drawer-title mb-0">Frequently Asked Questions</h3>
            <button class="icon-btn" @click="showFaq = false">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="faq-list">
            <div
              class="faq-item"
              v-for="faq in faqs"
              :key="faq.q"
              @click="faq.open = !faq.open"
            >
              <div
                class="faq-q d-flex justify-content-between align-items-center"
              >
                <span>{{ faq.q }}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  :style="{
                    transform: faq.open ? 'rotate(180deg)' : 'rotate(0)',
                    transition: 'transform .2s',
                  }"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <div class="faq-a" v-if="faq.open">{{ faq.a }}</div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- ── Privacy Policy Modal ── -->
    <transition name="fade-tab">
      <div
        class="modal-backdrop-simple"
        v-if="showPrivacy"
        @click.self="showPrivacy = false"
      >
        <div class="simple-modal">
          <div
            class="simple-modal-header d-flex justify-content-between align-items-center mb-4"
          >
            <h3 class="drawer-title mb-0">Privacy Policy</h3>
            <button class="icon-btn" @click="showPrivacy = false">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="privacy-content">
            <p class="privacy-section-title">1. Data Controller</p>
            <p>Buttercup Ltd. — hello@buttercup.hu</p>
            <p class="privacy-section-title">2. Data Collected</p>
            <p>
              When placing an order, we collect your name, email address,
              shipping address, and payment details solely to fulfil your order.
            </p>
            <p class="privacy-section-title">3. Use of Data</p>
            <p>
              Your data is used exclusively for order processing, delivery, and
              customer support. It is never shared with third parties.
            </p>
            <p class="privacy-section-title">4. Cookies</p>
            <p>
              Our website uses cookies to improve your browsing experience.
              Accepting cookies is optional, though some features may be
              unavailable without them.
            </p>
            <p class="privacy-section-title">5. Your Rights</p>
            <p>
              You have the right to access, modify, or request deletion of your
              personal data. Please contact us at hello@buttercup.hu.
            </p>
            <p class="privacy-section-title">6. Contact</p>
            <p>
              For any privacy-related enquiries, please reach out at
              hello@buttercup.hu.
            </p>
          </div>
        </div>
      </div>
    </transition>

    <!-- ── Cookies Popup ── -->
    <transition name="cookie-slide">
      <div class="cookie-banner" v-if="showCookies">
        <div
          class="cookie-inner d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-3"
        >
          <span class="cookie-icon">🍪</span>
          <p class="cookie-text mb-0 flex-grow-1">
            We use cookies to enhance your browsing experience.
            <a
              href="#"
              @click.prevent="
                showPrivacy = true;
                showCookies = false;
              "
              >Privacy Policy</a
            >
          </p>
          <div class="d-flex gap-2 flex-shrink-0">
            <button class="cookie-decline" @click="showCookies = false">
              Decline
            </button>
            <button class="cookie-accept" @click="acceptCookies">Accept</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import ShopPage from "./components/ShopPage.vue";
import AboutPage from "./components/AboutPage.vue";
import AuthPage from "./components/AuthPage.vue";
import OrderPage from "./components/OrderPage.vue";
import AccountOrders from "./components/account/AccountOrders.vue";
import AccountWishlist from "./components/account/AccountWishlist.vue";
import AccountAddresses from "./components/account/AccountAddresses.vue";
import AccountPaymentMethods from "./components/account/AccountPaymentMethods.vue";
import AccountSettings from "./components/account/AccountSettings.vue";
import { getApiBase } from "./config.js";
import { fetchProducts } from "./products.js";

export default {
  name: "App",
  components: {
    ShopPage,
    AboutPage,
    AuthPage,
    OrderPage,
    AccountOrders,
    AccountWishlist,
    AccountAddresses,
    AccountPaymentMethods,
    AccountSettings,
  },
  data() {
    const stored = localStorage.getItem("buttercup_user");
    return {
      currentUser: stored ? JSON.parse(stored) : null,
      isScrolled: false,
      // `activeNav` is no longer kept in component state — see the computed
      // below. It's derived from `route.name` so URL changes (browser back,
      // direct links, history nav) drive the visible section automatically.
      cartOpen: false,
      profileOpen: false,
      mobileMenuOpen: false,
      hoveredProduct: null,
      email: "",
      subscribed: false,
      cartItems: [],
      showCookies: true,
      showFaq: false,
      showPrivacy: false,

      faqs: [
        {
          q: "What are the ingredients?",
          a: "All our fragrances are made with natural botanical ingredients carefully sourced from selected suppliers. All formulas are vegan and cruelty-free.",
          open: false,
        },
        {
          q: "How long does shipping take?",
          a: "Standard delivery takes 3–5 business days, express delivery 1–2 business days. Free shipping is available on orders over €150 within the EU.",
          open: false,
        },
        {
          q: "Can I return a product?",
          a: "Yes, you may return an unopened product within 14 days of delivery. Return shipping costs are borne by the customer, except in the case of a defective item.",
          open: false,
        },
        {
          q: "How should I store my fragrance?",
          a: "Store your fragrance in a cool, dark place away from direct sunlight and heat. Properly stored, it will retain its character for 3–5 years.",
          open: false,
        },
        {
          q: "Are sample sizes available?",
          a: "Yes! We offer small discovery sizes in our shop so you can experience a fragrance before committing to a full bottle.",
          open: false,
        },
      ],

      navItems: [
        { key: "main", label: "Frontpage" },
        { key: "shop", label: "Shop" },
        { key: "about", label: "About" },
      ],

      // Account drawer links — keep `route` aligned with router/index.js
      // route names so openProfileLink() can call goTo() unchanged.
      profileLinks: [
        { route: "account-orders",          label: "My Orders"        },
        { route: "account-wishlist",        label: "Wishlist"         },
        { route: "account-addresses",       label: "Addresses"        },
        { route: "account-payment-methods", label: "Payment Methods"  },
        { route: "account-settings",        label: "Settings"         },
      ],

      bottleFlip: [],

      featureCards: [
        { icon: "🌹", name: "Rose de Mai", origin: "Morocco" },
        { icon: "🌲", name: "Atlas Cedar", origin: "Morocco" },
        { icon: "🍋", name: "Bergamot", origin: "Calabria, Italy" },
        { icon: "🪷", name: "Iris Pallida", origin: "Florence, Italy" },
      ],

      // Populated from the Laravel catalog in created() — see fetchProducts
      // in src/products.js. Stays empty if the API is unreachable; the
      // ShopPage's existing empty-state takes over in that case.
      products: [],

      // List of product ids the signed-in user has on their wishlist.
      // Owned at the App level so the heart-icon state on ShopPage is
      // always consistent with what /account/wishlist shows. Loaded once
      // in created() when a token is present and updated optimistically
      // by toggleWishlist().
      wishlistIds: [],

      testimonials: [
        {
          id: 1,
          text: "Forêt Profonde is the most transportive scent I've ever worn. I feel like I'm wandering through an ancient forest every time.",
          name: "Margot R.",
          product: "Forêt Profonde",
          initial: "M",
          color: "#9c9f88",
        },
        {
          id: 2,
          text: "The packaging alone is a work of art. Terra Bruciata has become my signature and I get compliments everywhere I go.",
          name: "Thomas B.",
          product: "Terra Bruciata",
          initial: "T",
          color: "#a4623e",
        },
        {
          id: 3,
          text: "Finally a brand that feels considered from start to finish. Silence Blanc is ethereal — impossible to describe, impossible to forget.",
          name: "Anaïs V.",
          product: "Silence Blanc",
          initial: "A",
          color: "#cfb586",
        },
      ],

      footerLinks: [
        {
          title: "Shop",
          links: ["All Fragrances", "Collections"],
        },
        {
          title: "Company",
          links: ["Our Story", "Facebook", "TikTok", "Instagram"],
        },
        {
          title: "Help",
          links: ["FAQ", "Contact", "Privacy Policy"],
        },
      ],
    };
  },

  computed: {
    // Single source of truth for the visible section. The template still uses
    // `activeNav === 'shop'` etc. but the value is now driven entirely by the
    // current route — pushing a new route re-renders the right section.
    activeNav() {
      return this.$route?.name || "main";
    },
    cartCount() {
      return this.cartItems.length;
    },
    cartTotal() {
      return this.cartItems.reduce((s, i) => s + i.price, 0);
    },
  },

  // Catalog + wishlist hydration on app boot. Errors are swallowed inside
  // each helper so a misconfigured endpoint never crashes the shell — the
  // worst case is empty products / empty hearts, never a blank page.
  async created() {
    this.products = await fetchProducts();
    if (this.currentUser) {
      await this.loadWishlistIds();
    }
  },

  mounted() {
    window.addEventListener("scroll", this.handleScroll);
    if (localStorage.getItem("cookiesAccepted")) {
      this.showCookies = false;
    }
  },
  beforeUnmount() {
    window.removeEventListener("scroll", this.handleScroll);
    clearInterval(this.carouselTimer);
  },

  methods: {
    acceptCookies() {
      this.showCookies = false;
      localStorage.setItem("cookiesAccepted", "1");
    },
    handleScroll() {
      this.isScrolled = window.scrollY > 60;
    },
    toggleCart() {
      this.cartOpen = !this.cartOpen;
      this.profileOpen = false;
    },
    toggleProfile() {
      this.profileOpen = !this.profileOpen;
      this.cartOpen = false;
    },
    // Central nav helper. All template clicks that used to write
    // `activeNav = 'foo'` now go through here so the URL stays in sync.
    goTo(name) {
      this.mobileMenuOpen = false;
      // Avoid NavigationDuplicated warnings when the user clicks the active
      // section in the navbar.
      if (this.$route?.name !== name) {
        this.$router.push({ name });
      }
    },
    goToAuth() {
      this.profileOpen = false;
      this.goTo("auth");
    },
    onAuthSuccess(user) {
      this.currentUser = user;
      this.profileOpen = false;
      // Pull the now-signed-in user's wishlist so hearts in the shop
      // reflect their saved items the moment they navigate back.
      this.loadWishlistIds();
      this.goTo("main");
    },
    // Profile-drawer link click. Closes the drawer first so the underlying
    // page change isn't hidden behind the slide-in panel, then routes to
    // the requested account view. Guests get bumped to /login because
    // every account view emits the same go-auth event anyway.
    openProfileLink(routeName) {
      this.profileOpen = false;
      if (!this.currentUser) {
        this.goTo("auth");
        return;
      }
      this.goTo(routeName);
    },
    // Settings page emits this after a successful PUT /me — refresh the
    // header avatar / drawer name without forcing a hard reload.
    onUserUpdated(user) {
      this.currentUser = user;
    },
    // AccountWishlist emits this after add/remove so the heart icons on
    // /shop stay in sync with the wishlist page even when the user
    // navigates back without a full reload.
    onWishlistChanged(productIds) {
      this.wishlistIds = Array.isArray(productIds) ? productIds : [];
    },
    // OrderPage emits this after a successful checkout. Empty the cart
    // so the next session starts clean — leaving items lying around is
    // how you end up with accidental duplicate orders.
    onOrderPlaced() {
      this.cartItems = [];
      this.cartOpen = false;
    },
    logout() {
      const token = localStorage.getItem("buttercup_token");
      if (token) {
        // Best-effort revoke on the server. We swallow errors because the
        // local clear below is what actually signs the user out client-side —
        // server-side cleanup just frees the token row.
        fetch(`${getApiBase()}/logout`, {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" },
        }).catch(() => {});
      }
      localStorage.removeItem("buttercup_token");
      localStorage.removeItem("buttercup_user");
      this.currentUser = null;
      this.wishlistIds = [];
      this.profileOpen = false;
    },
    goToOrder() {
      this.cartOpen = false;
      this.goTo("order");
    },
    // Used by OrderPage's @go-back — prefer real browser history so the user
    // returns to wherever they came from (cart-from-shop, cart-from-home,
    // direct-checkout-link). Fall back to home if there's no history entry.
    leaveOrder() {
      if (window.history.length > 1) {
        this.$router.back();
      } else {
        this.goTo("main");
      }
    },
    toggleSearch() {},
    addToCart(p) {
      this.cartItems.push({ ...p });
      this.cartOpen = true;
    },
    // Load the signed-in user's wishlist as a flat array of product ids.
    // Done once on app boot + after login. Failures are silent — a stale
    // cache of [] just means hearts render empty until the user retries.
    async loadWishlistIds() {
      const token = localStorage.getItem("buttercup_token");
      if (!token) {
        this.wishlistIds = [];
        return;
      }
      try {
        const res = await fetch(`${getApiBase()}/wishlist`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) return;
        const json = await res.json();
        const items = Array.isArray(json) ? json : json.data ?? [];
        this.wishlistIds = items.map((x) => x.product_id);
      } catch {
        // Network error — leave existing IDs in place.
      }
    },
    // Heart click → optimistic toggle. We update the local list first so
    // the icon flips instantly, then reconcile with the server. On failure
    // we revert. Guests get bumped to /login because the API would 401.
    async toggleWishlist(product) {
      if (!this.currentUser) {
        this.goToAuth();
        return;
      }
      const token = localStorage.getItem("buttercup_token");
      if (!token) {
        this.goToAuth();
        return;
      }

      const id = product.id;
      const wasWished = this.wishlistIds.includes(id);
      // Optimistic update
      this.wishlistIds = wasWished
        ? this.wishlistIds.filter((x) => x !== id)
        : [...this.wishlistIds, id];

      try {
        const res = await fetch(`${getApiBase()}/wishlist/${id}`, {
          method: wasWished ? "DELETE" : "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) {
          // Roll back the optimistic update if the server disagreed.
          this.wishlistIds = wasWished
            ? [...this.wishlistIds, id]
            : this.wishlistIds.filter((x) => x !== id);
        }
      } catch {
        // Network error — revert too.
        this.wishlistIds = wasWished
          ? [...this.wishlistIds, id]
          : this.wishlistIds.filter((x) => x !== id);
      }
    },
    removeFromCart(id) {
      const i = this.cartItems.findIndex((x) => x.id === id);
      if (i !== -1) this.cartItems.splice(i, 1);
    },
    scrollToProducts() {
      document
        .getElementById("products")
        ?.scrollIntoView({ behavior: "smooth" });
    },
    subscribe() {
      if (this.email) {
        this.subscribed = true;
        this.email = "";
      }
    },
  },
};
</script>
