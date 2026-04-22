<template>
  <div class="auth-page">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-sm-10 col-md-7 col-lg-5">

          <!-- Logo -->
          <div class="auth-logo text-center mb-4">
            <span class="logo-mark">✦</span>
            <span class="logo-text">BUTTERCUP</span>
          </div>

          <!-- Tab switcher -->
          <div class="auth-tabs d-flex mb-5">
            <button
              class="auth-tab flex-grow-1"
              :class="{ active: activeTab === 'login' }"
              @click="activeTab = 'login'; clearMessages()"
            >Sign In</button>
            <button
              class="auth-tab flex-grow-1"
              :class="{ active: activeTab === 'register' }"
              @click="activeTab = 'register'; clearMessages()"
            >Register</button>
          </div>

          <transition name="fade-tab" mode="out-in">

            <!-- ── Login Form ── -->
            <div class="auth-form" key="login" v-if="activeTab === 'login'">
              <p class="auth-eyebrow text-center mb-4">Welcome back</p>

              <!-- Server error -->
              <div class="auth-success mb-4" v-if="serverError"
                style="border-color:#c0392b; background:rgba(192,57,43,0.06)">
                <span class="success-icon" style="color:#c0392b">✕</span>
                <p class="mt-2 mb-0" style="color:#c0392b">{{ serverError }}</p>
              </div>

              <div class="form-group mb-4">
                <label class="form-label-custom">Email address</label>
                <input
                  type="email"
                  class="form-input w-100"
                  placeholder="example@email.com"
                  v-model="login.email"
                  :class="{ 'input-error': loginErrors.email }"
                />
                <p class="field-error" v-if="loginErrors.email">{{ loginErrors.email }}</p>
              </div>

              <div class="form-group mb-4">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label class="form-label-custom">Password</label>
                  <a href="#" class="forgot-link">Forgot password?</a>
                </div>
                <div class="input-wrap">
                  <input
                    :type="showLoginPassword ? 'text' : 'password'"
                    class="form-input w-100"
                    placeholder="••••••••"
                    v-model="login.password"
                    :class="{ 'input-error': loginErrors.password }"
                  />
                  <button class="eye-btn" type="button" @click="showLoginPassword = !showLoginPassword">
                    <svg v-if="!showLoginPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>
                <p class="field-error" v-if="loginErrors.password">{{ loginErrors.password }}</p>
              </div>

              <div class="d-flex align-items-center gap-2 mb-4">
                <input type="checkbox" id="rememberMe" v-model="login.remember" class="auth-checkbox" />
                <label for="rememberMe" class="remember-label">Remember me</label>
              </div>

              <button class="checkout-btn w-100 mb-4" :disabled="loading" @click="submitLogin">
                {{ loading ? 'Signing in…' : 'Sign In' }}
              </button>

              <p class="auth-switch text-center">
                Don't have an account?
                <a href="#" @click.prevent="activeTab = 'register'; clearMessages()">Register here</a>
              </p>
            </div>

            <!-- ── Register Form ── -->
            <div class="auth-form" key="register" v-else>
              <p class="auth-eyebrow text-center mb-4">Create your account</p>

              <!-- Server error -->
              <div class="auth-success mb-4" v-if="serverError"
                style="border-color:#c0392b; background:rgba(192,57,43,0.06)">
                <span class="success-icon" style="color:#c0392b">✕</span>
                <p class="mt-2 mb-0" style="color:#c0392b">{{ serverError }}</p>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-6">
                  <label class="form-label-custom">First name</label>
                  <input
                    type="text"
                    class="form-input w-100"
                    placeholder="Sanyi"
                    v-model="register.firstName"
                    :class="{ 'input-error': registerErrors.firstName }"
                  />
                  <p class="field-error" v-if="registerErrors.firstName">{{ registerErrors.firstName }}</p>
                </div>
                <div class="col-6">
                  <label class="form-label-custom">Last name</label>
                  <input
                    type="text"
                    class="form-input w-100"
                    placeholder="Kovács"
                    v-model="register.lastName"
                    :class="{ 'input-error': registerErrors.lastName }"
                  />
                  <p class="field-error" v-if="registerErrors.lastName">{{ registerErrors.lastName }}</p>
                </div>
              </div>

              <div class="form-group mb-3">
                <label class="form-label-custom">Email address</label>
                <input
                  type="email"
                  class="form-input w-100"
                  placeholder="example@email.com"
                  v-model="register.email"
                  :class="{ 'input-error': registerErrors.email }"
                />
                <p class="field-error" v-if="registerErrors.email">{{ registerErrors.email }}</p>
              </div>

              <div class="form-group mb-3">
                <label class="form-label-custom">Password</label>
                <div class="input-wrap">
                  <input
                    :type="showRegPassword ? 'text' : 'password'"
                    class="form-input w-100"
                    placeholder="••••••••"
                    v-model="register.password"
                    :class="{ 'input-error': registerErrors.password }"
                  />
                  <button class="eye-btn" type="button" @click="showRegPassword = !showRegPassword">
                    <svg v-if="!showRegPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>
                <p class="field-error" v-if="registerErrors.password">{{ registerErrors.password }}</p>
                <div class="strength-bar mt-2" v-if="register.password">
                  <div
                    class="strength-fill"
                    :style="{ width: passwordStrength.fill + '%' }"
                    :class="passwordStrength.cls"
                  ></div>
                </div>
                <p class="strength-label" v-if="register.password">{{ passwordStrength.label }}</p>
              </div>

              <div class="form-group mb-4">
                <label class="form-label-custom">Confirm password</label>
                <div class="input-wrap">
                  <input
                    :type="showRegConfirm ? 'text' : 'password'"
                    class="form-input w-100"
                    placeholder="••••••••"
                    v-model="register.confirm"
                    :class="{ 'input-error': registerErrors.confirm }"
                  />
                  <button class="eye-btn" type="button" @click="showRegConfirm = !showRegConfirm">
                    <svg v-if="!showRegConfirm" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>
                <p class="field-error" v-if="registerErrors.confirm">{{ registerErrors.confirm }}</p>
              </div>

              <div class="d-flex align-items-start gap-2 mb-2">
                <input type="checkbox" id="agreeTerms" v-model="register.agreed" class="auth-checkbox mt-1" />
                <label for="agreeTerms" class="remember-label">
                  I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
                </label>
              </div>
              <p class="field-error mb-4" v-if="registerErrors.agreed">You must agree to the terms.</p>

              <button class="checkout-btn w-100 mb-4" :disabled="loading" @click="submitRegister">
                {{ loading ? 'Creating account…' : 'Create Account' }}
              </button>

              <p class="auth-switch text-center">
                Already have an account?
                <a href="#" @click.prevent="activeTab = 'login'; clearMessages()">Sign in here</a>
              </p>
            </div>
          </transition>

          <!-- Success message -->
          <transition name="fade-tab">
            <div class="auth-success text-center mt-4" v-if="successMessage">
              <span class="success-icon">✦</span>
              <p class="mt-2 mb-0">{{ successMessage }}</p>
            </div>
          </transition>

        </div>
      </div>
    </div>
  </div>
</template>

<script>
const API = 'http://localhost:8000/api';

// Attach Bearer token to every request if one is stored
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };
  return fetch(`${API}${path}`, { ...options, headers });
}

export default {
  name: 'AuthPage',
  emits: ['auth-changed'],

  data() {
    return {
      activeTab: 'login',
      loading: false,
      serverError: '',
      successMessage: '',

      showLoginPassword: false,
      showRegPassword:   false,
      showRegConfirm:    false,

      login: { email: '', password: '', remember: false },
      loginErrors: {},

      register: { firstName: '', lastName: '', email: '', password: '', confirm: '', agreed: false },
      registerErrors: {},
    };
  },

  computed: {
    passwordStrength() {
      const p = this.register.password;
      if (!p) return { fill: 0, label: '', cls: '' };
      let score = 0;
      if (p.length >= 8)           score++;
      if (/[A-Z]/.test(p))         score++;
      if (/[0-9]/.test(p))         score++;
      if (/[^A-Za-z0-9]/.test(p))  score++;
      const map = [
        { fill: 25,  label: 'Weak',   cls: 'strength-weak'   },
        { fill: 50,  label: 'Fair',   cls: 'strength-fair'   },
        { fill: 75,  label: 'Good',   cls: 'strength-good'   },
        { fill: 100, label: 'Strong', cls: 'strength-strong' },
      ];
      return map[score - 1] ?? { fill: 10, label: 'Too short', cls: 'strength-weak' };
    },
  },

  methods: {
    clearMessages() {
      this.serverError    = '';
      this.successMessage = '';
    },

    async submitLogin() {
      this.clearMessages();
      this.loginErrors = {};

      if (!this.login.email)
        this.loginErrors.email = 'Email is required.';
      else if (!/\S+@\S+\.\S+/.test(this.login.email))
        this.loginErrors.email = 'Please enter a valid email.';
      if (!this.login.password)
        this.loginErrors.password = 'Password is required.';
      if (Object.keys(this.loginErrors).length) return;

      this.loading = true;
      try {
        const res  = await apiFetch('/login', {
          method: 'POST',
          body: JSON.stringify({
            email:    this.login.email,
            password: this.login.password,
          }),
        });
        const data = await res.json();

        if (!res.ok) {
          this.serverError = data.errors?.email?.[0] ?? data.message ?? 'Login failed.';
          return;
        }

        localStorage.setItem('auth_token', data.token);
        this.successMessage = `Welcome back, ${data.user.name}!`;
        this.$emit('auth-changed', { user: data.user });

      } catch {
        this.serverError = 'Could not reach the server. Please try again.';
      } finally {
        this.loading = false;
      }
    },

    async submitRegister() {
      this.clearMessages();
      this.registerErrors = {};

      if (!this.register.firstName) this.registerErrors.firstName = 'First name is required.';
      if (!this.register.lastName)  this.registerErrors.lastName  = 'Last name is required.';
      if (!this.register.email)     this.registerErrors.email     = 'Email is required.';
      else if (!/\S+@\S+\.\S+/.test(this.register.email))
        this.registerErrors.email = 'Please enter a valid email.';
      if (!this.register.password)  this.registerErrors.password  = 'Password is required.';
      else if (this.register.password.length < 8)
        this.registerErrors.password = 'Password must be at least 8 characters.';
      if (this.register.password !== this.register.confirm)
        this.registerErrors.confirm = 'Passwords do not match.';
      if (!this.register.agreed) this.registerErrors.agreed = true;
      if (Object.keys(this.registerErrors).length) return;

      this.loading = true;
      try {
        const res  = await apiFetch('/register', {
          method: 'POST',
          body: JSON.stringify({
            name:                  `${this.register.firstName} ${this.register.lastName}`,
            email:                 this.register.email,
            password:              this.register.password,
            password_confirmation: this.register.confirm,
          }),
        });
        const data = await res.json();

        if (!res.ok) {
          if (data.errors) {
            if (data.errors.email)    this.registerErrors.email    = data.errors.email[0];
            if (data.errors.password) this.registerErrors.password = data.errors.password[0];
            if (data.errors.name)     this.registerErrors.firstName = data.errors.name[0];
          } else {
            this.serverError = data.message ?? 'Registration failed.';
          }
          return;
        }

        localStorage.setItem('auth_token', data.token);
        this.successMessage = `Welcome to Buttercup, ${data.user.name}!`;
        this.$emit('auth-changed', { user: data.user });

      } catch {
        this.serverError = 'Could not reach the server. Please try again.';
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style></style>
