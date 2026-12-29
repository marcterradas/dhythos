-- The exercise catalogue, the same for everyone. Users can't add or change exercises: rows come from migrations
-- until there is a dashboard for it. (owner_id stays, unused, for when people can have their own.)
drop policy "create my exercises" on public.exercises;
drop policy "edit my exercises" on public.exercises;
drop policy "delete my exercises" on public.exercises;
revoke insert, update, delete on public.exercises from authenticated;

create unique index one_catalogue_exercise_per_name on public.exercises (lower(name)) where owner_id is null;

-- Names, muscles, equipment and steps: hasaneyldrm/exercises-dataset (MIT); `source` is that dataset's record id.
-- image: the name of a thumbnail bundled in the app (app/assets/exercises), or an https address.
insert into public.exercises
  (name, sport, mode, muscle, equipment, body_part, secondary, synonyms, source, image, steps)
values
('Bench Press', 'strength', 'loaded', 'Pectorals', 'Barbell', 'Chest', array['Triceps', 'Shoulders'], array['flat bench', 'bench'], '0025', 'bench-press', array[
    'Lie flat on a bench with your feet flat on the ground and your back pressed against the bench.',
    'Grasp the barbell with an overhand grip slightly wider than shoulder-width apart.',
    'Lift the barbell off the rack and hold it directly above your chest with your arms fully extended.',
    'Lower the barbell slowly towards your chest, keeping your elbows tucked in.',
    'Pause for a moment when the barbell touches your chest.',
    'Push the barbell back up to the starting position by extending your arms.',
    'Repeat for the desired number of repetitions.'
  ]),
('Pull Ups', 'strength', 'weighted_bw', 'Lats', 'Body Weight', 'Back', array['Biceps', 'Forearms'], array['pull-up', 'pullup'], '0652', 'pull-up', array[
    'Hang from a pull-up bar with your palms facing away from you and your arms fully extended.',
    'Engage your core and squeeze your shoulder blades together.',
    'Pull your body up towards the bar by bending your elbows and bringing your chest towards the bar.',
    'Pause at the top of the movement, then slowly lower your body back down to the starting position.',
    'Repeat for the desired number of repetitions.'
  ]),
('Squat', 'strength', 'loaded', 'Glutes', 'Barbell', 'Upper Legs', array['Quadriceps', 'Hamstrings'], array['back squat'], '0043', 'squat', array[
    'Stand with your feet shoulder-width apart, toes slightly turned out.',
    'Hold the barbell across your upper back, resting it on your traps or rear delts.',
    'Engage your core and keep your chest up as you begin to lower your body down.',
    'Bend at the knees and hips, pushing your hips back and down as if sitting into a chair.',
    'Lower yourself until your thighs are parallel to the ground or slightly below.',
    'Keep your knees in line with your toes and your weight in your heels.',
    'Drive through your heels to stand back up, extending your hips and knees.',
    'Repeat for the desired number of repetitions.'
  ]),
('Deadlift', 'strength', 'loaded', 'Glutes', 'Barbell', 'Upper Legs', array['Hamstrings', 'Lower Back'], '{}', '0032', 'deadlift', array[
    'Stand with your feet shoulder-width apart and the barbell on the ground in front of you.',
    'Bend your knees and hinge at the hips to lower your torso and grip the barbell with an overhand grip, hands slightly wider than shoulder-width apart.',
    'Keep your back straight and chest lifted as you drive through your heels to lift the barbell off the ground, extending your hips and knees.',
    'As you stand up straight, squeeze your glutes and keep your core engaged.',
    'Lower the barbell back down to the ground by bending at the hips and knees, keeping your back straight.',
    'Repeat for the desired number of repetitions.'
  ]),
('Overhead Press', 'strength', 'loaded', 'Delts', 'Barbell', 'Shoulders', array['Triceps', 'Upper Back'], array['ohp', 'military press', 'shoulder press'], '1456', 'overhead-press', array[
    'Stand with your feet shoulder-width apart and hold the barbell with an overhand grip, hands slightly closer than shoulder-width apart.',
    'Lift the barbell to shoulder height, keeping your elbows close to your body.',
    'Press the barbell overhead, extending your arms fully.',
    'Lower the barbell back to shoulder height.',
    'Repeat for the desired number of repetitions.'
  ]),
('Dips', 'strength', 'weighted_bw', 'Pectorals', 'Body Weight', 'Chest', array['Triceps', 'Shoulders'], array['parallel bar dips'], '0251', 'dips', array[
    'Position yourself on parallel bars with your arms fully extended and your body straight.',
    'Lower your body by bending your elbows until your shoulders are below your elbows.',
    'Push yourself back up to the starting position by straightening your arms.',
    'Repeat for the desired number of repetitions.'
  ]),
('Lunges', 'strength', 'loaded', 'Glutes', 'Dumbbell', 'Upper Legs', array['Quadriceps', 'Hamstrings'], array['walking lunges'], '0336', 'lunges', array[
    'Stand with your feet shoulder-width apart, holding a dumbbell in each hand.',
    'Take a step forward with your right foot, lowering your body into a lunge position.',
    'Keep your back straight and your chest up as you lower your body.',
    'Push through your right heel to return to the starting position.',
    'Repeat with your left leg.',
    'Alternate legs for the desired number of repetitions.'
  ]),
('Plank', 'strength', 'timed', 'Abs', 'Body Weight', 'Waist', array['Obliques', 'Shoulders'], '{}', '0464', 'plank', array[
    'Start in a high plank position with your hands directly under your shoulders and your body in a straight line from head to toe.',
    'Engage your core and glutes to maintain a stable position.',
    'Rotate your torso to the right, lifting your right arm and extending it towards the ceiling.',
    'Keep your hips and legs stable as you twist.',
    'Hold for a moment, then return to the starting position.',
    'Repeat the twist on the left side.',
    'Continue alternating sides for the desired number of repetitions.'
  ]),
('Romanian Deadlift', 'strength', 'loaded', 'Glutes', 'Barbell', 'Upper Legs', array['Hamstrings', 'Lower Back'], array['rdl'], '0085', 'romanian-deadlift', array[
    'Stand with your feet shoulder-width apart and your toes pointing forward.',
    'Hold the barbell with an overhand grip, hands slightly wider than shoulder-width apart.',
    'Bend at the hips, keeping your back straight and your knees slightly bent.',
    'Lower the barbell towards the ground, keeping it close to your body.',
    'Feel the stretch in your hamstrings as you lower the barbell.',
    'Once you feel a stretch in your hamstrings, push your hips forward and stand up straight.',
    'Squeeze your glutes at the top of the movement.',
    'Lower the barbell back down to the starting position and repeat for the desired number of repetitions.'
  ]),
('Face Pulls', 'strength', 'loaded', 'Delts', 'Cable', 'Shoulders', array['Trapezius', 'Rhomboids'], '{}', '0203', 'face-pulls', array[
    'Attach a rope handle to a low pulley cable machine.',
    'Stand facing the machine with your feet shoulder-width apart.',
    'Grasp the rope handle with an overhand grip, palms facing each other.',
    'Bend your knees slightly and hinge forward at the hips, keeping your back straight.',
    'Keep your elbows slightly bent and pull the rope towards your chest, squeezing your shoulder blades together.',
    'Pause for a moment at the top of the movement, then slowly release the tension and return to the starting position.',
    'Repeat for the desired number of repetitions.'
  ]),
('Barbell Row', 'strength', 'loaded', 'Lats', 'Barbell', 'Back', '{}', array['bent-over row', 'bb row'], '', null, '{}'),
('Lat Pulldown', 'strength', 'loaded', 'Lats', 'Cable', 'Back', '{}', '{}', '', null, '{}'),
('Bicep Curl', 'strength', 'loaded', 'Biceps', 'Dumbbell', 'Upper Arms', '{}', array['curl'], '', null, '{}'),
('Tricep Pushdown', 'strength', 'loaded', 'Triceps', 'Cable', 'Upper Arms', '{}', '{}', '', null, '{}'),
('Incline Dumbbell', 'strength', 'loaded', 'Pectorals', 'Dumbbell', 'Chest', '{}', array['incline press'], '', null, '{}'),
('Push Up', 'strength', 'bodyweight', 'Pectorals', 'Body Weight', 'Chest', '{}', array['press up', 'push-up'], '', null, '{}'),
('Dead Hang', 'strength', 'timed', 'Forearms', 'Body Weight', 'Back', '{}', array['bar hang'], '', null, '{}'),
('Hanging Leg Raise', 'strength', 'bodyweight', 'Abs', 'Body Weight', 'Waist', '{}', '{}', '', null, '{}'),
('Calf Raises', 'strength', 'loaded', 'Calves', 'Machine', 'Lower Legs', '{}', '{}', '', null, '{}'),
('Assisted Pull Up', 'strength', 'assisted', 'Lats', 'Machine', 'Back', '{}', '{}', '', null, '{}'),
('Running', 'running', 'distance', 'Legs', 'None', 'Cardio', '{}', array['run', 'jog'], '', null, '{}'),
('Cycling', 'cycling', 'distance', 'Legs', 'Bike', 'Cardio', '{}', array['ride', 'bike'], '', null, '{}');
