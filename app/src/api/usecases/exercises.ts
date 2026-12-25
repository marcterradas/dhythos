import type { CustomExerciseInput } from 'shared/types'
import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { validateCustomExercise } from 'shared/domain/exercises'

type ExerciseApi = Pick<ApiContract, 'getExercises' | 'createExercise' | 'updateExercise' | 'toggleFavoriteExercise'>

function cleaned(input: CustomExerciseInput): CustomExerciseInput {
  if (Object.keys(validateCustomExercise(input)).length) throw new Error('Invalid exercise')
  return {
    name: input.name.trim(),
    sport: input.sport,
    mode: input.mode,
    muscle: input.muscle.trim(),
    equipment: input.equipment.trim(),
  }
}

export const exerciseUseCases = ({ exercises }: Pick<Ports, 'exercises'>): ExerciseApi => ({
  getExercises: () => exercises.list(),
  createExercise: async input =>
    exercises.insert({
      ...cleaned(input),
      bodyPart: '',
      secondary: [],
      steps: [],
      synonyms: [],
      source: '',
      custom: true,
    }),
  updateExercise: async (id, input) => exercises.update(id, cleaned(input)),
  async toggleFavoriteExercise(id) {
    const favorite = !(await exercises.list()).find(e => e.id === id)?.favorite
    await exercises.setFavorite(id, favorite)
    return { id, favorite }
  },
})
