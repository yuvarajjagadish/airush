const PERSONA_PROFILES = {
  developer: {
    label: 'AI Developer',
    cpu: 88, gpu: 58, npu: 72, multitasking: 88, ai: 82, local: 78, battery: 58, privacy: 72,
  },
  video: {
    label: 'Video Production Pro',
    cpu: 84, gpu: 96, npu: 78, multitasking: 76, ai: 84, local: 68, battery: 48, privacy: 68,
  },
  gaming: {
    label: 'Performance Gamer',
    cpu: 82, gpu: 98, npu: 48, multitasking: 64, ai: 55, local: 48, battery: 45, privacy: 44,
  },
  creator: {
    label: 'Visual Content Creator',
    cpu: 78, gpu: 90, npu: 82, multitasking: 74, ai: 88, local: 72, battery: 52, privacy: 66,
  },
  student: {
    label: 'Study and Research Navigator',
    cpu: 58, gpu: 38, npu: 76, multitasking: 64, ai: 78, local: 82, battery: 88, privacy: 72,
  },
  business: {
    label: 'Productivity Professional',
    cpu: 68, gpu: 42, npu: 82, multitasking: 82, ai: 80, local: 76, battery: 82, privacy: 82,
  },
  multitasking: {
    label: 'Everyday Multitasker',
    cpu: 70, gpu: 48, npu: 68, multitasking: 86, ai: 66, local: 68, battery: 74, privacy: 64,
  },
};

const clamp = (value) => Math.max(0, Math.min(100, Math.round(value)));

export function calculateWorkloadProfile(answers) {
  const base = PERSONA_PROFILES[answers.usage] || PERSONA_PROFILES.multitasking;
  const workloadBoost = { light: -8, moderate: 0, heavy: 9, intensive: 16 }[answers.workload] ?? 0;
  const aiBoost = { never: -10, occasionally: 0, daily: 8, constant: 15 }[answers.aiFrequency] ?? 0;
  const localBoost = answers.internet === 'offline' ? 12 : answers.internet === 'sometimes' ? 6 : 0;
  const privacyBoost = answers.priorities?.includes('privacy') ? 8 : 0;
  const batteryBoost = answers.priorities?.includes('battery') ? 8 : 0;
  const multitaskingBoost = answers.priorities?.includes('multitasking') ? 8 : 0;
  const aiPriorityBoost = answers.priorities?.includes('ai') ? 8 : 0;
  const portabilityBoost = answers.priorities?.includes('portability') ? 5 : 0;

  const scores = {
    cpu: clamp(base.cpu + workloadBoost + (answers.usage === 'gaming' ? 3 : 0)),
    gpu: clamp(base.gpu + workloadBoost * (answers.usage === 'video' || answers.usage === 'gaming' || answers.usage === 'creator' ? 0.8 : 0.3)),
    npu: clamp(base.npu + aiBoost + aiPriorityBoost),
    multitasking: clamp(base.multitasking + multitaskingBoost + workloadBoost * 0.4),
    ai: clamp(base.ai + aiBoost + aiPriorityBoost),
    local: clamp(base.local + localBoost + privacyBoost),
    battery: clamp(base.battery + batteryBoost + portabilityBoost),
    privacy: clamp(base.privacy + privacyBoost + (answers.internet === 'offline' ? 5 : 0)),
  };

  const suitability = clamp(
    scores.ai * 0.24 +
    scores.npu * 0.18 +
    scores.cpu * 0.16 +
    scores.gpu * 0.12 +
    scores.multitasking * 0.12 +
    scores.local * 0.10 +
    scores.battery * 0.08
  );

  return { persona: base.label, ...scores, suitability, usage: answers.usage };
}

export function getWorkloadRecommendations(answers, profile) {
  const hardware = [];
  if (profile.cpu >= 75) hardware.push(['Strong multicore CPU', 'Your workload benefits from responsive application execution and parallel processing.']);
  if (profile.gpu >= 70) hardware.push(['Dedicated GPU with capable graphics memory', 'Parallel processing helps rendering, media effects, gaming and compatible AI workloads.']);
  if (profile.npu >= 65) hardware.push(['NPU-capable platform', 'Look for supported on-device features; actual execution depends on drivers, OS and applications.']);
  if (profile.multitasking >= 75) hardware.push(['16GB RAM or more', 'More memory helps keep creative apps, development tools and browser workloads open together.']);
  if (profile.local >= 70) hardware.push(['Local AI and privacy-friendly settings', 'Prefer software that can keep supported tasks on-device when connectivity or privacy matters.']);
  hardware.push(['Fast SSD storage', 'Quick loading and project access reduce wait time across all workloads.']);

  const personaCopy = {
    developer: ['AI code assistance', 'Local and cloud coding models', 'Containers and virtualisation', 'Code summarisation'],
    video: ['AI-assisted editing', 'Media encoding and decoding', 'Object and scene effects', 'Speech cleanup'],
    gaming: ['AI frame generation or upscaling', 'Game-aware performance settings', 'AI noise cancellation', 'Streaming acceleration'],
    creator: ['Generative image tools', 'AI video effects', 'Background removal', 'Content search and organisation'],
    student: ['AI summarisation', 'Offline transcription', 'Research assistance', 'Live captions and notes'],
    business: ['Meeting transcription', 'Noise cancellation', 'Document assistance', 'Private on-device search'],
    multitasking: ['Copilot-style assistants', 'System-wide search', 'Live captions', 'Background effects'],
  };

  const explanations = {
    developer: 'A stronger CPU and ample memory keep compilers and development tools responsive, while an NPU can accelerate supported local AI features.',
    video: 'A strong GPU, media acceleration and fast storage are usually more important than peak NPU capability for typical editing pipelines.',
    gaming: 'Gaming still depends primarily on CPU, GPU and thermals. An NPU is useful for supported AI overlays, upscaling and communications, not every game task.',
    creator: 'Balanced CPU and GPU acceleration plus NPU-supported effects can shorten export and editing workflows; support varies by application.',
    student: 'Battery efficiency, portability and supported on-device AI can help with research, summarisation and study tasks away from reliable Wi-Fi.',
    business: 'The platform should handle calls and multitasking smoothly while supporting private, efficient AI features for meetings and documents.',
    multitasking: 'Balanced CPU performance, memory and efficient AI acceleration provide a responsive everyday experience across browser, office and media tasks.',
  };

  return {
    capabilities: personaCopy[answers.usage] || personaCopy.multitasking,
    hardware,
    explanation: explanations[answers.usage] || explanations.multitasking,
  };
}

export function createSharePayload(profile, answers) {
  const compact = {
    u: answers.usage,
    f: answers.aiFrequency,
    w: answers.workload,
    i: answers.internet,
    p: (answers.priorities || []).join(','),
    b: answers.budget,
    s: profile.suitability,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSharePayload(payload) {
  try {
    const padded = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const compact = JSON.parse(new TextDecoder().decode(bytes));
    const answers = { usage: compact.u, aiFrequency: compact.f, workload: compact.w, internet: compact.i, priorities: compact.p ? compact.p.split(',') : [], budget: compact.b };
    return { profile: calculateWorkloadProfile(answers), answers };
  } catch {
    return null;
  }
}
