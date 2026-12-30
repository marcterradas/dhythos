// The app's only door to data: screens call `api.getX()`. Here the use cases get their adapters.
// Supabase: the account, my training, profiles and follows, posts, notifications and the exercises. Still in-memory fixtures: everything in `memory`.
import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { draft } from '@/api/adapters/draft'
import { memory } from '@/api/adapters/memory'
import { auth } from '@/api/adapters/supabase/auth'
import { exercises } from '@/api/adapters/supabase/exercises'
import { notifications } from '@/api/adapters/supabase/notifications'
import { people } from '@/api/adapters/supabase/people'
import { posts } from '@/api/adapters/supabase/posts'
import { goals, journal, plan, routines } from '@/api/adapters/supabase/training'
import { authUseCases } from '@/api/usecases/auth'
import { exerciseUseCases } from '@/api/usecases/exercises'
import { journalUseCases } from '@/api/usecases/journal'
import { messageUseCases } from '@/api/usecases/messages'
import { rankedUseCases } from '@/api/usecases/rankeds'
import { routineUseCases } from '@/api/usecases/routines'
import { socialUseCases } from '@/api/usecases/social'
import { workoutUseCases } from '@/api/usecases/workout'

const ports: Ports = { ...memory, draft, auth, journal, goals, routines, plan, exercises, people, posts, notifications }

export const api: ApiContract = {
  ...authUseCases(ports),
  ...socialUseCases(ports),
  ...journalUseCases(ports),
  ...workoutUseCases(ports),
  ...routineUseCases(ports),
  ...exerciseUseCases(ports),
  ...rankedUseCases(ports),
  ...messageUseCases(ports),
}
