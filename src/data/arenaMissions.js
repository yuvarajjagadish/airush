export const ARENA_MISSIONS = [
  {
    id: 'npu-id',
    name: 'NPU Identification',
    icon: '◉',
    reward: 75,
    instruction: 'Identify every task that could benefit from supported NPU acceleration.',
    options: ['Background blur in a call', 'Compiling an entire desktop project', 'Supported live captions', 'Rendering a 3D model'],
    correct: [0, 2],
  },
  {
    id: 'cloud-local',
    name: 'Cloud or Local',
    icon: '⇄',
    reward: 100,
    instruction: 'Choose the better processing approach for each privacy-sensitive scenario.',
    options: ['Offline notes summarisation', 'Heavy cloud model unavailable locally', 'Private selfie cleanup', 'Collaborative remote translation'],
    correct: [0, 2],
  },
  {
    id: 'hardware',
    name: 'Hardware Detective',
    icon: '⌘',
    reward: 125,
    instruction: 'Identify hardware-component matches for the highlighted workloads.',
    options: ['GPU — 3D and video rendering', 'CPU — general application execution', 'NPU — supported efficient AI effects', 'SSD — processor instruction cache'],
    correct: [0, 1, 2],
  },
];
