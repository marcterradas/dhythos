import { useRef } from 'react'
import { useToast } from '@/ui/hooks/useToast'
import { useT } from '@/ui/i18n'

// Saving something: `await act(() => api.x(), message)` → true when saved. One at a time, so a double tap can't save twice.
// Saved: shows `message` and calls `after` (usually reload). Failed: nothing changes and `error` holds a text for a while;
// inside a Sheet pass it as its `error`, because the sheet covers the toast.
export function useAction(after) {
  const t = useT()
  const [toast, showToast] = useToast()
  const [error, showError] = useToast(5000)
  const busy = useRef(false)
  async function act(save, message) {
    if (busy.current) return false
    busy.current = true
    try {
      await save()
    } catch {
      showError(t('common.saveError'))
      return false
    } finally {
      busy.current = false
    }
    if (message) showToast(message)
    after?.()
    return true
  }
  return { act, toast, error }
}
