import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { PIN_MAX } from 'shared/domain/achievements'
import { validateComment, validatePost } from 'shared/domain/posts'
import { validateProfile } from 'shared/domain/profile'

type SocialApi = Pick<
  ApiContract,
  | 'getMe'
  | 'updateMe'
  | 'getUser'
  | 'getUserWorkouts'
  | 'getUserPosts'
  | 'getSuggestions'
  | 'getFollows'
  | 'setFollow'
  | 'setFollower'
  | 'getFeed'
  | 'getPost'
  | 'createPost'
  | 'setKudos'
  | 'addComment'
  | 'reportVideo'
>

export const socialUseCases = ({
  people,
  posts,
  publicRoutines,
}: Pick<Ports, 'people' | 'posts' | 'publicRoutines'>): SocialApi => ({
  getMe: () => people.me(),
  // `stats` are counted, never written.
  async updateMe({ stats: _s, ...patch }) {
    const errors = validateProfile(patch)
    if (Object.keys(errors).length) throw Object.assign(new Error('Invalid profile'), { errors })
    return people.updateMe(
      patch.pinnedAchievements ? { ...patch, pinnedAchievements: patch.pinnedAchievements.slice(0, PIN_MAX) } : patch,
    )
  },
  getUser: handle => people.find(handle.replace(/^@/, '').toLowerCase()),
  getUserWorkouts: handle => publicRoutines.byUser(handle),
  getUserPosts: handle => posts.byUser(handle),
  getSuggestions: () => people.suggestions(),
  getFollows: () => people.follows(),
  async setFollow(userId, on) {
    if (userId === (await people.me()).id) throw new Error('You cannot follow yourself')
    return people.setFollow(userId, on)
  },
  setFollower: (userId, on) => people.setFollower(userId, on),

  getFeed: () => posts.feed(),
  getPost: id => posts.get(id),
  async createPost(input) {
    const errors = validatePost(input)
    if (Object.keys(errors).length) throw Object.assign(new Error('Invalid post'), { errors })
    return posts.insert({ ...input, title: input.title.trim(), text: input.text.trim() })
  },
  setKudos: (postId, on) => posts.setKudos(postId, on),
  async addComment(postId, text) {
    if (validateComment(text)) throw new Error('Invalid comment')
    return posts.addComment(postId, text.trim())
  },
  async reportVideo(postId) {
    const post = await posts.get(postId)
    if (!post?.media?.some(m => m.type === 'video')) throw new Error('Nothing to report')
    await posts.report(postId)
    return { id: postId, reported: true }
  },
})
