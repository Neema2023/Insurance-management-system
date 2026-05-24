import type { ComputedRef, MaybeRef } from 'vue'
export type LayoutKey = "admin" | "default" | "employee" | "finance" | "fleet" | "home" | "hr" | "provider"
declare module 'nuxt/app' {
  interface PageMeta {
    layout?: MaybeRef<LayoutKey | false> | ComputedRef<LayoutKey | false>
  }
}