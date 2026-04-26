import { createApp } from 'vue'
import App from './App.vue'

// Bootstrap is bundled rather than CDN-loaded so the site survives jsdelivr
// outages and so npm-pinned versions can't drift mid-deploy. The JS bundle
// includes Popper, which our dropdowns/tooltips need.
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

import router from './router'
import './style.css'

createApp(App).use(router).mount('#app')
