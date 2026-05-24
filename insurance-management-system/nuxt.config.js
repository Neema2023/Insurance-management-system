// nuxt.config.ts
import Aura from '@primeuix/themes/aura';

export default defineNuxtConfig({
    srcDir: './',
    pages: true,

    devtools: { enabled: true },

    app: {
        head: {
            title: 'NEEMA Insurance Management System',
            meta: [
                { charset: 'utf-8' },
                { name: 'viewport', content: 'width=device-width, initial-scale=1' },
                { name: 'description', content: 'Comprehensive Insurance Management System for NEEMA Insurance' }
            ],
            link: [
                { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
            ]
        }
    },

    // Runtime Configuration for API - FIXED
    runtimeConfig: {
        public: {
            apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:5000/api',
            backendUrl: process.env.NUXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
        }
    },

    // Modules - FIXED i18n configuration
    modules: [
        '@nuxtjs/i18n',
        '@pinia/nuxt',
        '@primevue/nuxt-module' // ADDED PrimeVue module here
    ],

    // PrimeVue Configuration - ADD THIS SECTION
    primevue: {
        options: {
            ripple: true, // Enables ripple effect on buttons
            theme: {
                preset: Aura,
                options: {
                    darkModeSelector: 'system', // or 'media' for auto dark mode
                    cssLayer: false
                }
            }
        },
        // Auto import components (recommended)
        components: {
            include: [
                'Button',
                'InputText',
                'Password',
                'Dropdown',
                'Calendar',
                'Checkbox',
                'RadioButton',
                'DataTable',
                'Column',
                'Dialog',
                'Toast',
                'Menubar',
                'Sidebar',
                'Card',
                'TabView',
                'TabPanel',
                'Textarea',
                'InputNumber',
                'SelectButton',
                'Divider',
                'ProgressBar',
                'Badge',
                'Avatar',
                'Chip',
                'InputMask',
                'FileUpload',
                'Panel',
                'Accordion',
                'AccordionTab'

            ]
        }
    },

    // Compatibility date
    compatibilityDate: '2024-11-21',

    // CSS for styling - UPDATE to include PrimeVue styles
    css: [
        '~/assets/css/main.css',

    ],

    // Build configuration
    build: {
        transpile: ['@vue/reactivity']
    },

    // Development server configuration
    devServer: {
        port: 3000,
        host: 'localhost'
    },

    // SSR configuration
    ssr: true,

    // Route rules for better performance
    routeRules: {
        '/login': { ssr: false },
        '/register': { ssr: false },
        '/admin/**': { ssr: true },
        '/hr/**': { ssr: true },
        '/employee/**': { ssr: true }
    }
})