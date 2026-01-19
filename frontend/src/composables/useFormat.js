/**
 * 格式化工具 composable
 * 统一处理日期、时间、金额等格式化
 */
export function useFormat() {
    /**
     * 格式化日期为 YYYY-MM-DD
     * @param {string|Date} dateValue - 日期值
     * @returns {string} - 格式化后的日期字符串
     */
    const formatDate = (dateValue) => {
        if (!dateValue) return ''

        // 如果是 ISO 格式字符串，只取日期部分
        if (typeof dateValue === 'string' && dateValue.includes('T')) {
            return dateValue.split('T')[0]
        }

        // 如果已经是 YYYY-MM-DD 格式，直接返回
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
            return dateValue
        }

        // 转换 Date 对象
        const date = new Date(dateValue)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    /**
     * 格式化日期时间为 YYYY-MM-DD HH:mm
     * @param {string|Date} dateValue - 日期时间值
     * @returns {string} - 格式化后的日期时间字符串
     */
    const formatDateTime = (dateValue) => {
        if (!dateValue) return ''

        const date = new Date(dateValue)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')

        return `${year}-${month}-${day} ${hours}:${minutes}`
    }

    /**
     * 格式化金额
     * @param {number|string} amount - 金额
     * @param {Object} options - 配置选项
     * @returns {string} - 格式化后的金额字符串
     */
    const formatCurrency = (amount, options = {}) => {
        const {
            prefix = '¥',
            decimals = 2,
            showSign = false
        } = options

        const num = parseFloat(amount) || 0
        const sign = showSign && num > 0 ? '+' : ''
        return `${sign}${prefix}${num.toFixed(decimals)}`
    }

    /**
     * 获取本地日期字符串（YYYY-MM-DD）
     * 避免时区问题
     * @returns {string}
     */
    const getLocalDate = () => {
        const now = new Date()
        const year = now.getFullYear()
        const month = String(now.getMonth() + 1).padStart(2, '0')
        const day = String(now.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    return {
        formatDate,
        formatDateTime,
        formatCurrency,
        getLocalDate
    }
}
