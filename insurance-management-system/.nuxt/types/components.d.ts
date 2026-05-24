
import type { DefineComponent, SlotsType } from 'vue'
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T

type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T

interface _GlobalComponents {
  'AdminNavbar': typeof import("../../components/Admin/Navbar.vue")['default']
  'AdminSidebar': typeof import("../../components/Admin/Sidebar.vue")['default']
  'AppNavbar': typeof import("../../components/AppNavbar.vue")['default']
  'AppSidebar': typeof import("../../components/AppSidebar.vue")['default']
  'DashboardContent': typeof import("../../components/DashboardContent.vue")['default']
  'EnrollmentForm': typeof import("../../components/EnrollmentForm.vue")['default']
  'LanguageSwitcher': typeof import("../../components/LanguageSwitcher.vue")['default']
  'LoginForm': typeof import("../../components/LoginForm.vue")['default']
  'Navbar': typeof import("../../components/Navbar.vue")['default']
  'NotificationBell': typeof import("../../components/NotificationBell.vue")['default']
  'ProviderNavbar': typeof import("../../components/Provider/Navbar.vue")['default']
  'ProviderSidebar': typeof import("../../components/Provider/Sidebar.vue")['default']
  'Sidebar': typeof import("../../components/Sidebar.vue")['default']
  'EmployeeNavbar': typeof import("../../components/employee/Navbar.vue")['default']
  'EmployeeSidebar': typeof import("../../components/employee/Sidebar.vue")['default']
  'FinanceNavbar': typeof import("../../components/finance/Navbar.vue")['default']
  'FinanceSidebar': typeof import("../../components/finance/Sidebar.vue")['default']
  'HrNavbar': typeof import("../../components/hr/Navbar.vue")['default']
  'HrSidebar': typeof import("../../components/hr/Sidebar.vue")['default']
  'NuxtWelcome': typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']
  'NuxtLayout': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  'NuxtErrorBoundary': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  'ClientOnly': typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']
  'DevOnly': typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']
  'ServerPlaceholder': typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']
  'NuxtLink': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']
  'NuxtLoadingIndicator': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  'NuxtTime': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  'NuxtRouteAnnouncer': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  'NuxtImg': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  'NuxtPicture': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  'NuxtLinkLocale': typeof import("../../node_modules/@nuxtjs/i18n/dist/runtime/components/NuxtLinkLocale")['default']
  'SwitchLocalePathLink': typeof import("../../node_modules/@nuxtjs/i18n/dist/runtime/components/SwitchLocalePathLink")['default']
  'Calendar': typeof import("primevue/calendar")['default']
  'Checkbox': typeof import("primevue/checkbox")['default']
  'Dropdown': typeof import("primevue/dropdown")['default']
  'InputMask': typeof import("primevue/inputmask")['default']
  'InputNumber': typeof import("primevue/inputnumber")['default']
  'InputText': typeof import("primevue/inputtext")['default']
  'Password': typeof import("primevue/password")['default']
  'RadioButton': typeof import("primevue/radiobutton")['default']
  'SelectButton': typeof import("primevue/selectbutton")['default']
  'Textarea': typeof import("primevue/textarea")['default']
  'Button': typeof import("primevue/button")['default']
  'Column': typeof import("primevue/column")['default']
  'DataTable': typeof import("primevue/datatable")['default']
  'Accordion': typeof import("primevue/accordion")['default']
  'AccordionTab': typeof import("primevue/accordiontab")['default']
  'Card': typeof import("primevue/card")['default']
  'Divider': typeof import("primevue/divider")['default']
  'Panel': typeof import("primevue/panel")['default']
  'TabView': typeof import("primevue/tabview")['default']
  'TabPanel': typeof import("primevue/tabpanel")['default']
  'Dialog': typeof import("primevue/dialog")['default']
  'FileUpload': typeof import("primevue/fileupload")['default']
  'Menubar': typeof import("primevue/menubar")['default']
  'Toast': typeof import("primevue/toast")['default']
  'Avatar': typeof import("primevue/avatar")['default']
  'Badge': typeof import("primevue/badge")['default']
  'Chip': typeof import("primevue/chip")['default']
  'ProgressBar': typeof import("primevue/progressbar")['default']
  'NuxtPage': typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']
  'NoScript': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']
  'Link': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']
  'Base': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']
  'Title': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']
  'Meta': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']
  'Style': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']
  'Head': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']
  'Html': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']
  'Body': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']
  'NuxtIsland': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']
  'LazyAdminNavbar': LazyComponent<typeof import("../../components/Admin/Navbar.vue")['default']>
  'LazyAdminSidebar': LazyComponent<typeof import("../../components/Admin/Sidebar.vue")['default']>
  'LazyAppNavbar': LazyComponent<typeof import("../../components/AppNavbar.vue")['default']>
  'LazyAppSidebar': LazyComponent<typeof import("../../components/AppSidebar.vue")['default']>
  'LazyDashboardContent': LazyComponent<typeof import("../../components/DashboardContent.vue")['default']>
  'LazyEnrollmentForm': LazyComponent<typeof import("../../components/EnrollmentForm.vue")['default']>
  'LazyLanguageSwitcher': LazyComponent<typeof import("../../components/LanguageSwitcher.vue")['default']>
  'LazyLoginForm': LazyComponent<typeof import("../../components/LoginForm.vue")['default']>
  'LazyNavbar': LazyComponent<typeof import("../../components/Navbar.vue")['default']>
  'LazyNotificationBell': LazyComponent<typeof import("../../components/NotificationBell.vue")['default']>
  'LazyProviderNavbar': LazyComponent<typeof import("../../components/Provider/Navbar.vue")['default']>
  'LazyProviderSidebar': LazyComponent<typeof import("../../components/Provider/Sidebar.vue")['default']>
  'LazySidebar': LazyComponent<typeof import("../../components/Sidebar.vue")['default']>
  'LazyEmployeeNavbar': LazyComponent<typeof import("../../components/employee/Navbar.vue")['default']>
  'LazyEmployeeSidebar': LazyComponent<typeof import("../../components/employee/Sidebar.vue")['default']>
  'LazyFinanceNavbar': LazyComponent<typeof import("../../components/finance/Navbar.vue")['default']>
  'LazyFinanceSidebar': LazyComponent<typeof import("../../components/finance/Sidebar.vue")['default']>
  'LazyHrNavbar': LazyComponent<typeof import("../../components/hr/Navbar.vue")['default']>
  'LazyHrSidebar': LazyComponent<typeof import("../../components/hr/Sidebar.vue")['default']>
  'LazyNuxtWelcome': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  'LazyNuxtLayout': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  'LazyNuxtErrorBoundary': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  'LazyClientOnly': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']>
  'LazyDevOnly': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']>
  'LazyServerPlaceholder': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  'LazyNuxtLink': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  'LazyNuxtLoadingIndicator': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  'LazyNuxtTime': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  'LazyNuxtRouteAnnouncer': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  'LazyNuxtImg': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  'LazyNuxtPicture': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  'LazyNuxtLinkLocale': LazyComponent<typeof import("../../node_modules/@nuxtjs/i18n/dist/runtime/components/NuxtLinkLocale")['default']>
  'LazySwitchLocalePathLink': LazyComponent<typeof import("../../node_modules/@nuxtjs/i18n/dist/runtime/components/SwitchLocalePathLink")['default']>
  'LazyCalendar': LazyComponent<typeof import("primevue/calendar")['default']>
  'LazyCheckbox': LazyComponent<typeof import("primevue/checkbox")['default']>
  'LazyDropdown': LazyComponent<typeof import("primevue/dropdown")['default']>
  'LazyInputMask': LazyComponent<typeof import("primevue/inputmask")['default']>
  'LazyInputNumber': LazyComponent<typeof import("primevue/inputnumber")['default']>
  'LazyInputText': LazyComponent<typeof import("primevue/inputtext")['default']>
  'LazyPassword': LazyComponent<typeof import("primevue/password")['default']>
  'LazyRadioButton': LazyComponent<typeof import("primevue/radiobutton")['default']>
  'LazySelectButton': LazyComponent<typeof import("primevue/selectbutton")['default']>
  'LazyTextarea': LazyComponent<typeof import("primevue/textarea")['default']>
  'LazyButton': LazyComponent<typeof import("primevue/button")['default']>
  'LazyColumn': LazyComponent<typeof import("primevue/column")['default']>
  'LazyDataTable': LazyComponent<typeof import("primevue/datatable")['default']>
  'LazyAccordion': LazyComponent<typeof import("primevue/accordion")['default']>
  'LazyAccordionTab': LazyComponent<typeof import("primevue/accordiontab")['default']>
  'LazyCard': LazyComponent<typeof import("primevue/card")['default']>
  'LazyDivider': LazyComponent<typeof import("primevue/divider")['default']>
  'LazyPanel': LazyComponent<typeof import("primevue/panel")['default']>
  'LazyTabView': LazyComponent<typeof import("primevue/tabview")['default']>
  'LazyTabPanel': LazyComponent<typeof import("primevue/tabpanel")['default']>
  'LazyDialog': LazyComponent<typeof import("primevue/dialog")['default']>
  'LazyFileUpload': LazyComponent<typeof import("primevue/fileupload")['default']>
  'LazyMenubar': LazyComponent<typeof import("primevue/menubar")['default']>
  'LazyToast': LazyComponent<typeof import("primevue/toast")['default']>
  'LazyAvatar': LazyComponent<typeof import("primevue/avatar")['default']>
  'LazyBadge': LazyComponent<typeof import("primevue/badge")['default']>
  'LazyChip': LazyComponent<typeof import("primevue/chip")['default']>
  'LazyProgressBar': LazyComponent<typeof import("primevue/progressbar")['default']>
  'LazyNuxtPage': LazyComponent<typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']>
  'LazyNoScript': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  'LazyLink': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']>
  'LazyBase': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']>
  'LazyTitle': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']>
  'LazyMeta': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']>
  'LazyStyle': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']>
  'LazyHead': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']>
  'LazyHtml': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']>
  'LazyBody': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']>
  'LazyNuxtIsland': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export {}
