// My notifications. Only the database writes them (triggers); here they are read and marked.
import type { Notification } from 'shared/types'
import type { NotificationRepo } from '@/api/ports'
import { run, supabase } from '@/api/adapters/supabase/client'

const table = () => supabase.from('notifications')

export const notifications: NotificationRepo = {
  // ponytail: the 100 newest. Upgrade: pages.
  list: async () =>
    (
      await run(
        table()
          .select(
            'id,type,content,read,created_at,post_id,actor:profiles!notifications_actor_id_fkey(id,name,username,avatar)',
          )
          .order('created_at', { ascending: false })
          .limit(100),
      )
    ).map(({ created_at, post_id, ...n }: any): Notification => ({ ...n, createdAt: created_at, postId: post_id })),
  hasUnread: async () => (await run(table().select('id').eq('read', false).limit(1))).length > 0,
  async markRead(id) {
    await run(table().update({ read: true }).eq('id', id))
  },
  async markAllRead() {
    await run(table().update({ read: true }).eq('read', false))
  },
}
