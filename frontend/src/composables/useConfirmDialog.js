import { ElMessageBox } from 'element-plus'

/**
 * 确认对话框 composable
 * 封装 Element Plus 的 MessageBox.confirm
 */
export function useConfirmDialog() {
    /**
     * 显示确认对话框
     * @param {string} message - 提示消息
     * @param {Object} options - 配置选项
     * @returns {Promise<boolean>} - 用户确认返回 true，取消返回 false
     */
    const confirm = async (message, options = {}) => {
        const {
            title = '提示',
            type = 'warning',
            confirmText = '确定',
            cancelText = '取消'
        } = options

        try {
            await ElMessageBox.confirm(message, title, {
                confirmButtonText: confirmText,
                cancelButtonText: cancelText,
                type
            })
            return true
        } catch {
            return false
        }
    }

    /**
     * 显示删除确认对话框
     * @param {string} itemName - 要删除的项目名称
     * @returns {Promise<boolean>}
     */
    const confirmDelete = (itemName = '该项目') => {
        return confirm(`确定要删除${itemName}吗？`, {
            title: '删除确认',
            type: 'warning'
        })
    }

    return {
        confirm,
        confirmDelete
    }
}
