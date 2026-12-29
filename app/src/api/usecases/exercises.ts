import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'

type ExerciseApi = Pick<ApiContract, 'getExercises' | 'toggleFavoriteExercise'>

export const exerciseUseCases = ({ exercises }: Pick<Ports, 'exercises'>): ExerciseApi => ({
  getExercises: () => exercises.list(),
  async toggleFavoriteExercise(id) {
    const favorite = !(await exercises.list()).find(e => e.id === id)?.favorite
    await exercises.setFavorite(id, favorite)
    return { id, favorite }
  },
})
