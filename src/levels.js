export const LEVELS = [
  {
    name: "The Clockmaker's Attic",
    shortName: "Clockmaker's Attic",
    time: 75,
    thread: 100,
    weightsEnabled: false,
    weightCount: 0,
    seamGoal: 3,
    patterns: [
      ["A", "B", "A"],
      ["B", "A", "B", "A"],
      ["A", "B", "B", "A"]
    ]
  },
  {
    name: "The Unsynchronized Clock",
    shortName: "Unsynchronized Clock",
    time: 70,
    thread: 88,
    weightsEnabled: true,
    weightCount: 3,
    seamGoal: 4,
    patterns: [
      ["B", "A", "B", "A", "B"],
      ["A", "A", "B", "A", "B", "B"],
      ["B", "A", "A", "B", "A", "B"],
      ["A", "B", "A", "A", "B", "B", "A"]
    ]
  },
  {
    name: "The Grand Clockwork",
    shortName: "Grand Clockwork",
    time: 65,
    thread: 82,
    weightsEnabled: true,
    weightCount: 2,
    ropeAnchorY: 0,
    nodeCount: 3,
    gearsEnabled: true,
    seamGoal: 5,
    patterns: [
      ["A", "C", "B", "A", "C"],
      ["B", "A", "C", "B", "C", "A"],
      ["C", "C", "A", "B", "A", "C", "B"],
      ["A", "B", "C", "A", "C", "B", "A", "C"]
    ]
  }
];
