import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useRefreshStore = defineStore('refresh', () => {
    // 状态标志：是否需要刷新
    const dashboard = ref(false)
    const finance = ref(false)
    const tasks = ref(false)
    const analytics = ref(false)

    // 触发刷新（标记为脏数据）
    const triggerRefresh = (modules = []) => {
        modules.forEach(module => {
            switch (module) {
                case 'dashboard':
                    dashboard.value = true
                    break
                case 'finance':
                    finance.value = true
                    break
                case 'tasks':
                    tasks.value = true
                    break
                case 'analytics':
                    analytics.value = true
                    break
            }
        })
    }

    // 清除刷新标志（数据已更新）
    const clearRefresh = (module) => {
        switch (module) {
            case 'dashboard':
                dashboard.value = false
                break
            case 'finance':
                finance.value = false
                break
            case 'tasks':
                tasks.value = false
                break
            case 'analytics':
                analytics.value = false
                break
        }
    }

    return {
        dashboard,
        finance,
        tasks,
        analytics,
        triggerRefresh,
        clearRefresh
    }
})
