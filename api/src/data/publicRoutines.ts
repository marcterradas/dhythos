import type { PublicRoutine } from 'shared/types'
// Routines athletes published to Explore › Workouts (brief §5.3). `savedAs`/`myRating` are per user: the api fills them.
// ponytail: module-level array; ratings/saves mutate in memory, reset on reload.
type Stored = Omit<PublicRoutine, 'savedAs' | 'myRating'>

const ava = { name: 'Ava Smith', username: 'ava_fit', avatar: 'https://i.pravatar.cc/150?u=ava' }
const liam = { name: 'Liam Turner', username: 'liam_lifts', avatar: 'https://i.pravatar.cc/150?u=liam' }
const maya = { name: 'Maya Lee', username: 'maya_moves', avatar: 'https://i.pravatar.cc/150?u=maya' }
const lucas = { name: 'Lucas Kim', username: 'lucas_lifts', avatar: 'https://i.pravatar.cc/150?u=lucas' }
const benji = { name: 'Benjamin Hall', username: 'benji_balance', avatar: 'https://i.pravatar.cc/150?u=benjamin' }

export const publicRoutines: Stored[] = [
  {
    id: 'pr1',
    title: 'Upper body strength',
    sport: 'strength',
    durationMin: 60,
    level: 'Intermediate',
    creator: liam,
    description: 'Heavy compound first, then volume. Add 2.5 kg to the bench when every set hits the top of the range.',
    equipment: ['Barbell', 'Dumbbells', 'Pull-up bar'],
    daysPerWeek: 2,
    rating: 4.6,
    ratings: 212,
    saves: 1840,
    exercises: [
      { name: 'Bench Press', sets: 4, reps: '6-8', restSec: 180 },
      { name: 'Pull Ups', sets: 4, reps: '8-10', restSec: 120 },
      { name: 'Overhead Press', sets: 3, reps: '8', restSec: 120 },
      { name: 'Barbell Row', sets: 3, reps: '10', restSec: 90 },
      { name: 'Bicep Curl', sets: 3, reps: '12', restSec: 60 },
    ],
  },
  {
    id: 'pr2',
    title: 'Leg day — squat focus',
    sport: 'strength',
    durationMin: 70,
    level: 'Advanced',
    creator: lucas,
    description: 'Squat volume with a deadlift accessory. Leave one rep in reserve on every working set.',
    equipment: ['Barbell', 'Rack', 'Leg press'],
    daysPerWeek: 1,
    rating: 4.8,
    ratings: 96,
    saves: 720,
    exercises: [
      { name: 'Back Squat', sets: 5, reps: '5', restSec: 180 },
      { name: 'Romanian Deadlift', sets: 3, reps: '8', restSec: 120 },
      { name: 'Leg Press', sets: 3, reps: '12', restSec: 90 },
      { name: 'Walking Lunge', sets: 3, reps: '10 / leg', restSec: 60 },
    ],
  },
  {
    id: 'pr3',
    title: '5k builder',
    sport: 'running',
    durationMin: 35,
    level: 'Beginner',
    creator: ava,
    description: 'Run/walk intervals that grow every week. Keep it conversational; walk breaks are part of the plan.',
    equipment: [],
    daysPerWeek: 3,
    rating: 4.4,
    ratings: 341,
    saves: 2610,
    exercises: [
      { name: 'Warm-up walk', sets: 1, reps: '5 min', restSec: 0 },
      { name: 'Run 3 min / walk 1 min', sets: 6, reps: '4 min', restSec: 0 },
      { name: 'Cool-down walk', sets: 1, reps: '5 min', restSec: 0 },
    ],
  },
  {
    id: 'pr4',
    title: 'Morning mobility flow',
    sport: 'yoga',
    durationMin: 20,
    level: 'All levels',
    creator: maya,
    description: 'Hips, spine and shoulders before the day starts. Move slowly and breathe through each hold.',
    equipment: ['Mat'],
    daysPerWeek: null,
    rating: 4.9,
    ratings: 508,
    saves: 3920,
    exercises: [
      { name: 'Cat-cow', sets: 1, reps: '60s', restSec: 0 },
      { name: "World's greatest stretch", sets: 2, reps: '5 / side', restSec: 0 },
      { name: '90/90 hip switch', sets: 2, reps: '8', restSec: 0 },
      { name: 'Thread the needle', sets: 2, reps: '45s / side', restSec: 0 },
    ],
  },
  {
    id: 'pr5',
    title: 'Core & balance',
    sport: 'yoga',
    durationMin: 25,
    level: 'Beginner',
    creator: benji,
    description: 'Short, steady core work with single-leg balance holds. Quality over speed.',
    equipment: ['Mat'],
    daysPerWeek: 3,
    rating: 4.2,
    ratings: 64,
    saves: 410,
    exercises: [
      { name: 'Plank', sets: 3, reps: '45s', restSec: 60 },
      { name: 'Dead bug', sets: 3, reps: '10', restSec: 45 },
      { name: 'Single-leg stand', sets: 2, reps: '30s / side', restSec: 30 },
      { name: 'Side plank', sets: 2, reps: '30s / side', restSec: 45 },
    ],
  },
]
