// ─────────────────────────────────────────────────────────────
// YOUR WORKOUTS
// Edit this file to add or change workouts.
//   type:   label shown above the block (Circuit, Superset, Sets…)
//   rounds: how many times you go through it
//   rest:   seconds of rest between rounds
//   reps:   text, so "10", "8-12" or "AMRAP" all work
// ─────────────────────────────────────────────────────────────
const WORKOUTS = [
  {
    id: "shoulders",
    title: "Shoulders",
    circuits: [
      {
        type: "Circuit",
        rounds: 5,
        rest: 60,
        exercises: [
          { reps: "10", name: "Arnold press" },
          { reps: "10", name: "Front raises" },
          { reps: "10", name: "Lateral raises" },
        ],
      },
      {
        type: "Superset",
        rounds: 5,
        rest: 60,
        exercises: [
          { reps: "8", name: "Shoulder press" },
          { reps: "10", name: "Back flys" },
        ],
      },
      {
        type: "Sets",
        rounds: 5,
        rest: 60,
        exercises: [{ reps: "5", name: "Barbell shoulder press" }],
      },
    ],
  },
];
