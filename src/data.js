export const TASKS = [
  {
    id: 'blur',
    icon: '📹',
    title: 'Video call in 3 seconds',
    instr: 'Tap BLUR before the call starts!',
    why: 'The Intel AI PC has an NPU, a chip built just for AI. It blurs your background right on the laptop, instantly.',
    feature: 'AI video effects',
  },
  {
    id: 'captions',
    icon: '🎙️',
    title: 'Wi-Fi died in class',
    instr: 'Tap to turn on live captions!',
    why: 'Local AI runs on the laptop itself, so captions keep working with zero internet. Cloud AI stops when the Wi-Fi drops.',
    feature: 'Offline AI',
  },
  {
    id: 'photo',
    icon: '🤳',
    title: 'Photobomber alert',
    instr: 'Tap the stranger to erase him!',
    why: 'On-device AI edits your photo on the laptop. Nothing gets uploaded, so your photos stay private.',
    feature: 'Private AI',
  },
  {
    id: 'battery',
    icon: '🔋',
    title: 'Midnight deadline, no charger',
    instr: 'Tap FAST to finish your assignment!',
    why: 'Everyday AI runs on the low-power NPU instead of the CPU, which helps the battery go further. Real battery life varies by laptop.',
    feature: 'Battery efficiency',
  },
];

export const MODES = {
  cheap: { label: 'Regular ₹40k laptop', short: 'Regular laptop', icon: '🐌', round: 'Round A' },
  ai: { label: 'Intel AI PC', short: 'Intel AI PC', icon: '⚡', round: 'Round B' },
};

export const PERSONAS = [
  {
    id: 'student', emoji: '📚', label: 'Student', color: '#FFB547',
    why: 'You need a laptop that lasts from the first lecture to the last submission, and keeps working when college Wi-Fi gives up.',
    rec: { title: 'Intel Core Ultra 5 AI PC', chip: 'Thin & light · Long battery', points: [['🔋', 'Efficient enough for a full day of classes'], ['✍️', 'Live captions & notes that work offline'], ['🎒', 'Light enough to carry everywhere']] },
  },
  {
    id: 'creator', emoji: '🎨', label: 'Creator', color: '#FF5C8A',
    why: 'You edit a lot. You need AI effects that run fast on the laptop itself, without uploading your raw clips anywhere.',
    rec: { title: 'Intel Core Ultra 7 AI PC', chip: 'Intel Arc graphics · NPU + GPU AI', points: [['🎬', 'AI background removal & effects, done locally'], ['⚡', 'CPU, GPU and NPU share the heavy lifting'], ['🔒', 'Your raw clips never have to leave the laptop']] },
  },
  {
    id: 'gamer', emoji: '🎮', label: 'Gamer', color: '#B6FF3B',
    why: 'You want frames, not just lights. AI upscaling boosts performance, and every Windows game runs natively.',
    rec: { title: 'Intel Core Ultra 9 / X9 AI PC', chip: 'Intel Arc · XeSS AI upscaling', points: [['🚀', 'XeSS uses AI to boost frame rates'], ['🕹️', 'x86 native, so your Windows games & anti-cheat just work'], ['🎙️', 'AI noise cancel for comms runs on the NPU']] },
  },
  {
    id: 'hustler', emoji: '💼', label: 'Hustler', color: '#3DDCFF',
    why: 'You live on calls and docs. You need AI that cleans up your meetings and keeps client work private.',
    rec: { title: 'Intel Core Ultra 7 AI PC (Intel Evo)', chip: 'Evo certified · Copilot+ ready', points: [['📹', 'AI blur, framing & noise cancel on calls'], ['🛡️', 'On-device AI for private docs & client files'], ['⏱️', 'Quick wake and long battery, verified by Intel Evo']] },
  },
];
