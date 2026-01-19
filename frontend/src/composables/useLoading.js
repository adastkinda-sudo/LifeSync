import { ref } from 'vue'

/**
 * 统一管理异步操作的 loading 状态
 * @returns {Object} loading 状态和执行函数
 */
export function useLoading(initialState = false) {
    const loading = ref(initialState)

    /**
     * 执行异步操作并自动管理 loading 状态
     * @param {Function} fn - 异步函数
     * @returns {Promise} - 异步操作的结果
     */
    const execute = async (fn) => {
        loading.value = true
        try {
            return await fn()
        } finally {
            loading.value = false
        }
    }

    /**
     * 手动设置 loading 状态
     * @param {boolean} value - 新的 loading 状态
     */
    const setLoading = (value) => {
        loading.value = value
    }

    return {
        loading,
        execute,
        setLoading
    }
}
