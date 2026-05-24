import { ref } from 'vue'

export function useApiData(apiFunction: (...args: any[]) => Promise<any>) {
  const data = ref<any>(null)
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const fetchData = async (...args: any[]) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiFunction(...args)
      data.value = response
    } catch (err: any) {
      error.value =
        err?.response?.data?.message ||
        err?.message ||
        'Request failed'
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, fetchData }
}
