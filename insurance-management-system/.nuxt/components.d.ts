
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


export const AdminNavbar: typeof import("../components/Admin/Navbar.vue")['default']
export const AdminSidebar: typeof import("../components/Admin/Sidebar.vue")['default']
export const AppNavbar: typeof import("../components/AppNavbar.vue")['default']
export const AppSidebar: typeof import("../components/AppSidebar.vue")['default']
export const DashboardContent: typeof import("../components/DashboardContent.vue")['default']
export const EnrollmentForm: typeof import("../components/EnrollmentForm.vue")['default']
export const LanguageSwitcher: typeof import("../components/LanguageSwitcher.vue")['default']
export const LoginForm: typeof import("../components/LoginForm.vue")['default']
export const Navbar: typeof import("../components/Navbar.vue")['default']
export const NotificationBell: typeof import("../components/NotificationBell.vue")['default']
export const ProviderNavbar: typeof import("../components/Provider/Navbar.vue")['default']
export const ProviderSidebar: typeof import("../components/Provider/Sidebar.vue")['default']
export const Sidebar: typeof import("../components/Sidebar.vue")['default']
export const EmployeeNavbar: typeof import("../components/employee/Navbar.vue")['default']
export const EmployeeSidebar: typeof import("../components/employee/Sidebar.vue")['default']
export const FinanceNavbar: typeof import("../components/finance/Navbar.vue")['default']
export const FinanceSidebar: typeof import("../components/finance/Sidebar.vue")['default']
export const HrNavbar: typeof import("../components/hr/Navbar.vue")['default']
export const HrSidebar: typeof import("../components/hr/Sidebar.vue")['default']
export const NuxtWelcome: typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
export const NuxtLayout: typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
export const ClientOnly: typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
export const DevOnly: typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
export const ServerPlaceholder: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
export const NuxtLink: typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
export const NuxtLoadingIndicator: typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
export const NuxtTime: typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
export const NuxtImg: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
export const NuxtPicture: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
export const NuxtLinkLocale: typeof import("../node_modules/@nuxtjs/i18n/dist/runtime/components/NuxtLinkLocale")['default']
export const SwitchLocalePathLink: typeof import("../node_modules/@nuxtjs/i18n/dist/runtime/components/SwitchLocalePathLink")['default']
export const Calendar: typeof import("primevue/calendar")['default']
export const Checkbox: typeof import("primevue/checkbox")['default']
export const Dropdown: typeof import("primevue/dropdown")['default']
export const InputMask: typeof import("primevue/inputmask")['default']
export const InputNumber: typeof import("primevue/inputnumber")['default']
export const InputText: typeof import("primevue/inputtext")['default']
export const Password: typeof import("primevue/password")['default']
export const RadioButton: typeof import("primevue/radiobutton")['default']
export const SelectButton: typeof import("primevue/selectbutton")['default']
export const Textarea: typeof import("primevue/textarea")['default']
export const Button: typeof import("primevue/button")['default']
export const Column: typeof import("primevue/column")['default']
export const DataTable: typeof import("primevue/datatable")['default']
export const Accordion: typeof import("primevue/accordion")['default']
export const AccordionTab: typeof import("primevue/accordiontab")['default']
export const Card: typeof import("primevue/card")['default']
export const Divider: typeof import("primevue/divider")['default']
export const Panel: typeof import("primevue/panel")['default']
export const TabView: typeof import("primevue/tabview")['default']
export const TabPanel: typeof import("primevue/tabpanel")['default']
export const Dialog: typeof import("primevue/dialog")['default']
export const FileUpload: typeof import("primevue/fileupload")['default']
export const Menubar: typeof import("primevue/menubar")['default']
export const Toast: typeof import("primevue/toast")['default']
export const Avatar: typeof import("primevue/avatar")['default']
export const Badge: typeof import("primevue/badge")['default']
export const Chip: typeof import("primevue/chip")['default']
export const ProgressBar: typeof import("primevue/progressbar")['default']
export const NuxtPage: typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
export const NoScript: typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
export const Link: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
export const Base: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
export const Title: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
export const Meta: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
export const Style: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
export const Head: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
export const Html: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
export const Body: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
export const NuxtIsland: typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
export const LazyAdminNavbar: LazyComponent<typeof import("../components/Admin/Navbar.vue")['default']>
export const LazyAdminSidebar: LazyComponent<typeof import("../components/Admin/Sidebar.vue")['default']>
export const LazyAppNavbar: LazyComponent<typeof import("../components/AppNavbar.vue")['default']>
export const LazyAppSidebar: LazyComponent<typeof import("../components/AppSidebar.vue")['default']>
export const LazyDashboardContent: LazyComponent<typeof import("../components/DashboardContent.vue")['default']>
export const LazyEnrollmentForm: LazyComponent<typeof import("../components/EnrollmentForm.vue")['default']>
export const LazyLanguageSwitcher: LazyComponent<typeof import("../components/LanguageSwitcher.vue")['default']>
export const LazyLoginForm: LazyComponent<typeof import("../components/LoginForm.vue")['default']>
export const LazyNavbar: LazyComponent<typeof import("../components/Navbar.vue")['default']>
export const LazyNotificationBell: LazyComponent<typeof import("../components/NotificationBell.vue")['default']>
export const LazyProviderNavbar: LazyComponent<typeof import("../components/Provider/Navbar.vue")['default']>
export const LazyProviderSidebar: LazyComponent<typeof import("../components/Provider/Sidebar.vue")['default']>
export const LazySidebar: LazyComponent<typeof import("../components/Sidebar.vue")['default']>
export const LazyEmployeeNavbar: LazyComponent<typeof import("../components/employee/Navbar.vue")['default']>
export const LazyEmployeeSidebar: LazyComponent<typeof import("../components/employee/Sidebar.vue")['default']>
export const LazyFinanceNavbar: LazyComponent<typeof import("../components/finance/Navbar.vue")['default']>
export const LazyFinanceSidebar: LazyComponent<typeof import("../components/finance/Sidebar.vue")['default']>
export const LazyHrNavbar: LazyComponent<typeof import("../components/hr/Navbar.vue")['default']>
export const LazyHrSidebar: LazyComponent<typeof import("../components/hr/Sidebar.vue")['default']>
export const LazyNuxtWelcome: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
export const LazyNuxtLayout: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
export const LazyClientOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
export const LazyDevOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
export const LazyServerPlaceholder: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
export const LazyNuxtLink: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
export const LazyNuxtLoadingIndicator: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
export const LazyNuxtTime: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
export const LazyNuxtImg: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
export const LazyNuxtPicture: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
export const LazyNuxtLinkLocale: LazyComponent<typeof import("../node_modules/@nuxtjs/i18n/dist/runtime/components/NuxtLinkLocale")['default']>
export const LazySwitchLocalePathLink: LazyComponent<typeof import("../node_modules/@nuxtjs/i18n/dist/runtime/components/SwitchLocalePathLink")['default']>
export const LazyCalendar: LazyComponent<typeof import("primevue/calendar")['default']>
export const LazyCheckbox: LazyComponent<typeof import("primevue/checkbox")['default']>
export const LazyDropdown: LazyComponent<typeof import("primevue/dropdown")['default']>
export const LazyInputMask: LazyComponent<typeof import("primevue/inputmask")['default']>
export const LazyInputNumber: LazyComponent<typeof import("primevue/inputnumber")['default']>
export const LazyInputText: LazyComponent<typeof import("primevue/inputtext")['default']>
export const LazyPassword: LazyComponent<typeof import("primevue/password")['default']>
export const LazyRadioButton: LazyComponent<typeof import("primevue/radiobutton")['default']>
export const LazySelectButton: LazyComponent<typeof import("primevue/selectbutton")['default']>
export const LazyTextarea: LazyComponent<typeof import("primevue/textarea")['default']>
export const LazyButton: LazyComponent<typeof import("primevue/button")['default']>
export const LazyColumn: LazyComponent<typeof import("primevue/column")['default']>
export const LazyDataTable: LazyComponent<typeof import("primevue/datatable")['default']>
export const LazyAccordion: LazyComponent<typeof import("primevue/accordion")['default']>
export const LazyAccordionTab: LazyComponent<typeof import("primevue/accordiontab")['default']>
export const LazyCard: LazyComponent<typeof import("primevue/card")['default']>
export const LazyDivider: LazyComponent<typeof import("primevue/divider")['default']>
export const LazyPanel: LazyComponent<typeof import("primevue/panel")['default']>
export const LazyTabView: LazyComponent<typeof import("primevue/tabview")['default']>
export const LazyTabPanel: LazyComponent<typeof import("primevue/tabpanel")['default']>
export const LazyDialog: LazyComponent<typeof import("primevue/dialog")['default']>
export const LazyFileUpload: LazyComponent<typeof import("primevue/fileupload")['default']>
export const LazyMenubar: LazyComponent<typeof import("primevue/menubar")['default']>
export const LazyToast: LazyComponent<typeof import("primevue/toast")['default']>
export const LazyAvatar: LazyComponent<typeof import("primevue/avatar")['default']>
export const LazyBadge: LazyComponent<typeof import("primevue/badge")['default']>
export const LazyChip: LazyComponent<typeof import("primevue/chip")['default']>
export const LazyProgressBar: LazyComponent<typeof import("primevue/progressbar")['default']>
export const LazyNuxtPage: LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
export const LazyNoScript: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
export const LazyLink: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
export const LazyBase: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
export const LazyTitle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
export const LazyMeta: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
export const LazyStyle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
export const LazyHead: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
export const LazyHtml: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
export const LazyBody: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
export const LazyNuxtIsland: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>

export const componentNames: string[]
