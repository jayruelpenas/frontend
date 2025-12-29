import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import 'primeicons/primeicons.css'
import { archivedApplicants, archivedStalls } from './data/archiveSamples.js'

const app = createApp(App);

app.use(router);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            darkModeSelector: '.app-dark'
        }
    }
});
app.use(ToastService);
app.use(ConfirmationService);

// Load sample archive data into localStorage if keys are not already present
try {
    if (!localStorage.getItem('ms_applications')) {
        localStorage.setItem('ms_applications', JSON.stringify(archivedApplicants))
    }
    if (!localStorage.getItem('ms_stalls')) {
        localStorage.setItem('ms_stalls', JSON.stringify(archivedStalls))
    }
} catch (e) {}

app.mount('#app');
