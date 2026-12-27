// The app's only door to data: screens call `api.getX()`. Here the use cases get their adapters.
// Now: in-memory fixtures. Next: Supabase repos, swapped one by one in `ports`.
import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { draft } from '@/api/adapters/draft'
import { memory } from '@/api/adapters/memory'
import { exerciseUseCases } from '@/api/usecases/exercises'
import { journalUseCases } from '@/api/usecases/journal'
import { messageUseCases } from '@/api/usecases/messages'
import { rankedUseCases } from '@/api/usecases/rankeds'
import { routineUseCases } from '@/api/usecases/routines'
import { socialUseCases } from '@/api/usecases/social'
import { workoutUseCases } from '@/api/usecases/workout'

const ports: Ports = { ...memory, draft }

export const api: ApiContract = {
  ...socialUseCases(ports),
  ...journalUseCases(ports),
  ...workoutUseCases(ports),
  ...routineUseCases(ports),
  ...exerciseUseCases(ports),
  ...rankedUseCases(ports),
  ...messageUseCases(ports),
}
