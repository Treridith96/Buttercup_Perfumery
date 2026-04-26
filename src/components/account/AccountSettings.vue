<template>
  <AccountLayout
    title="Settings"
    subtitle="Manage your profile and password."
    :signed-in="!!authToken"
    @go-auth="$emit('go-auth')"
    @logout="$emit('logout')"
  >
    <div v-if="loading" class="account-empty text-center py-4">
      <span class="empty-icon">⏳</span>
      <p class="mt-3">Loading…</p>
    </div>

    <div v-else>
      <!-- ── Verification banner ──
           Only shown if the backend reports the email has not yet been
           verified. Hides once /me responds with email_verified=true. -->
      <div v-if="emailVerified === false" class="account-banner warn verify-banner">
        <div>
          <strong>Az e-mail címed még nincs megerősítve.</strong>
          <p class="mb-0 mt-1">
            Küldhetünk egy új megerősítő linket a regisztrált címre.
          </p>
        </div>
        <button
          class="account-btn-secondary"
          :disabled="resendingVerify"
          @click="resendVerification"
        >
          {{ resendingVerify ? 'Küldés…' : 'Új link küldése' }}
        </button>
      </div>
      <p v-if="verifyMsg" class="account-banner" :class="verifyMsg.kind">{{ verifyMsg.text }}</p>

      <!-- ── Profile section ── -->
      <h2 class="account-section-title">Profile</h2>
      <p v-if="profileMsg" class="account-banner" :class="profileMsg.kind">{{ profileMsg.text }}</p>

      <form class="account-form" @submit.prevent="saveProfile">
        <div>
          <label>Name</label>
          <input class="form-input" v-model="profile.name" required />
        </div>
        <div>
          <label>Email</label>
          <input class="form-input" type="email" v-model="profile.email" required />
        </div>
        <div>
          <label>Phone (optional)</label>
          <input class="form-input" v-model="profile.phone" placeholder="+36 …" />
        </div>
        <div class="account-actions mt-2">
          <button class="account-btn-primary" :disabled="savingProfile" type="submit">
            {{ savingProfile ? 'Saving…' : 'Save changes' }}
          </button>
        </div>
      </form>

      <hr class="account-divider" />

      <!-- ── Password section ── -->
      <h2 class="account-section-title">Change password</h2>
      <p v-if="passwordMsg" class="account-banner" :class="passwordMsg.kind">{{ passwordMsg.text }}</p>

      <form class="account-form" @submit.prevent="savePassword">
        <div>
          <label>Current password</label>
          <input
            class="form-input"
            type="password"
            v-model="pw.current_password"
            autocomplete="current-password"
            required
          />
        </div>
        <div>
          <label>New password</label>
          <input
            class="form-input"
            type="password"
            v-model="pw.password"
            autocomplete="new-password"
            required
          />
          <p class="form-hint">
            At least 10 characters with mixed case, numbers, and symbols.
          </p>
        </div>
        <div>
          <label>Confirm new password</label>
          <input
            class="form-input"
            type="password"
            v-model="pw.password_confirmation"
            autocomplete="new-password"
            required
          />
        </div>
        <div class="account-actions mt-2">
          <button class="account-btn-primary" :disabled="savingPassword" type="submit">
            {{ savingPassword ? 'Saving…' : 'Update password' }}
          </button>
        </div>
      </form>

      <hr class="account-divider" />

      <!-- ── Danger zone — sign out everywhere ── -->
      <h2 class="account-section-title">Sign out</h2>
      <p class="text-light-muted">
        Sign out of this device. To sign out of every device at once, change
        your password — that revokes every active session.
      </p>
      <div class="account-actions">
        <button class="account-btn-secondary" @click="$emit('logout')">Sign out</button>
      </div>
    </div>
  </AccountLayout>
</template>

<script>
import AccountLayout from './AccountLayout.vue';
import { getApiBase } from '../../config.js';

const EMPTY_PASSWORD_FORM = () => ({
  current_password:      '',
  password:              '',
  password_confirmation: '',
});

export default {
  name: 'AccountSettings',
  components: { AccountLayout },
  emits: ['go-auth', 'logout', 'user-updated'],
  data() {
    return {
      authToken: localStorage.getItem('buttercup_token') || null,
      loading: false,

      profile: { name: '', email: '', phone: '' },
      profileMsg: null,
      savingProfile: false,

      pw: EMPTY_PASSWORD_FORM(),
      passwordMsg: null,
      savingPassword: false,

      // Verification banner state. `null` while we haven't checked yet
      // (so the banner doesn't flash), `true` / `false` once /me responds.
      emailVerified:    null,
      resendingVerify:  false,
      verifyMsg:        null,
    };
  },
  created() {
    if (this.authToken) this.loadProfile();
  },
  methods: {
    async loadProfile() {
      this.loading = true;
      try {
        const res = await fetch(`${getApiBase()}/me`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${this.authToken}`,
          },
        });
        if (res.status === 401) { this.handleAuthExpiry(); return; }
        if (!res.ok) {
          this.profileMsg = { kind: 'error', text: 'Could not load your profile.' };
          return;
        }
        const json = await res.json();
        const u = json.data ?? json;
        this.profile = {
          name:  u.name  ?? '',
          email: u.email ?? '',
          phone: u.phone ?? '',
        };
        // `email_verified` is the boolean our UserResource exposes; fall
        // back to checking `email_verified_at` for older API builds.
        this.emailVerified = typeof u.email_verified === 'boolean'
          ? u.email_verified
          : !!u.email_verified_at;
      } catch {
        this.profileMsg = { kind: 'error', text: 'Network error — please try again.' };
      } finally {
        this.loading = false;
      }
    },

    async resendVerification() {
      this.resendingVerify = true;
      this.verifyMsg = null;
      try {
        const res = await fetch(`${getApiBase()}/email/resend`, {
          method: 'POST',
          headers: {
            Accept:        'application/json',
            Authorization: `Bearer ${this.authToken}`,
          },
        });
        if (res.status === 401) { this.handleAuthExpiry(); return; }
        if (res.status === 429) {
          this.verifyMsg = { kind: 'error', text: 'Túl sok kérés — próbáld újra egy perc múlva.' };
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          this.verifyMsg = { kind: 'error', text: json.message || 'Nem sikerült elküldeni a megerősítő e-mailt.' };
          return;
        }
        this.verifyMsg = { kind: 'success', text: json.message || 'Megerősítő e-mail elküldve.' };
      } catch {
        this.verifyMsg = { kind: 'error', text: 'Hálózati hiba — próbáld újra.' };
      } finally {
        this.resendingVerify = false;
      }
    },

    async saveProfile() {
      this.savingProfile = true;
      this.profileMsg    = null;
      try {
        const res = await fetch(`${getApiBase()}/me`, {
          method: 'PUT',
          headers: {
            'Content-Type':  'application/json',
            Accept:          'application/json',
            Authorization:   `Bearer ${this.authToken}`,
          },
          body: JSON.stringify({
            name:  this.profile.name,
            email: this.profile.email,
            phone: this.profile.phone || null,
          }),
        });
        if (res.status === 401) { this.handleAuthExpiry(); return; }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          this.profileMsg = { kind: 'error', text: this.firstError(json) || 'Could not save your profile.' };
          return;
        }

        // Persist the fresh user back to localStorage so other parts of
        // the app (cart drawer, profile drawer) reflect the new name/email
        // without a full page reload.
        const u = json.data ?? json;
        try {
          localStorage.setItem('buttercup_user', JSON.stringify(u));
        } catch {
          // localStorage disabled — fine, the next refresh will resync.
        }
        this.$emit('user-updated', u);
        this.profileMsg = { kind: 'success', text: 'Profile updated.' };
      } catch {
        this.profileMsg = { kind: 'error', text: 'Network error — please try again.' };
      } finally {
        this.savingProfile = false;
      }
    },

    async savePassword() {
      this.savingPassword = true;
      this.passwordMsg    = null;

      if (this.pw.password !== this.pw.password_confirmation) {
        this.passwordMsg = { kind: 'error', text: 'New passwords do not match.' };
        this.savingPassword = false;
        return;
      }

      try {
        const res = await fetch(`${getApiBase()}/me/password`, {
          method: 'POST',
          headers: {
            'Content-Type':  'application/json',
            Accept:          'application/json',
            Authorization:   `Bearer ${this.authToken}`,
          },
          body: JSON.stringify(this.pw),
        });

        const json = await res.json().catch(() => ({}));

        if (res.status === 401) {
          // Could be wrong current password OR expired session — the
          // backend's `current_password` rule yields 422 on a mismatch,
          // so 401 here really means session expired.
          this.handleAuthExpiry();
          return;
        }
        if (!res.ok) {
          this.passwordMsg = { kind: 'error', text: this.firstError(json) || 'Could not update password.' };
          return;
        }

        // The backend rotates the bearer token on success — swap it in.
        if (json.token) {
          this.authToken = json.token;
          try { localStorage.setItem('buttercup_token', json.token); } catch { /* noop */ }
        }
        this.pw = EMPTY_PASSWORD_FORM();
        this.passwordMsg = { kind: 'success', text: 'Password updated. Other devices were signed out.' };
      } catch {
        this.passwordMsg = { kind: 'error', text: 'Network error — please try again.' };
      } finally {
        this.savingPassword = false;
      }
    },

    handleAuthExpiry() {
      localStorage.removeItem('buttercup_token');
      localStorage.removeItem('buttercup_user');
      this.authToken = null;
      this.$emit('go-auth');
    },

    firstError(data) {
      if (data?.message) return data.message;
      if (data?.errors) {
        const first = Object.values(data.errors).flat()[0];
        if (first) return first;
      }
      return null;
    },
  },
};
</script>

<style>
.account-divider {
  border: none;
  border-top: 1px solid rgba(156, 159, 136, 0.2);
  margin: 28px 0 24px 0;
}
.form-hint {
  font-size: 12px;
  color: var(--text-light);
  margin: 4px 0 0 0;
}
.text-light-muted { color: var(--text-light); font-size: 14px; }

/* Verify-email banner: arrange the message + button on a single row on
 * desktop, stacked on mobile. Uses .account-banner.warn colors so the
 * shape matches the rest of the design. */
.verify-banner {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}
.verify-banner > div { flex: 1 1 260px; }
</style>
