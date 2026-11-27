<<<<<<< HEAD
# AI Rush

**Same task. Two laptops. Feel the difference.**

AI Rush is an interactive demo created for the CMRIT x Intel "1 Million Minds" hackathon. It compares four timed tasks on a regular laptop and an Intel AI PC, then shows a score, a persona-based recommendation, and a QR ticket.

The laptop comparisons are illustrative simulations, not hardware benchmarks. Actual performance and battery life vary by device and usage.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm ci
npm run dev
```

Vite prints the local development URL after the server starts.

## Build and lint

```bash
npm run build
npm run lint
```

The production build is written to `dist/`.

## Deploy to Vercel

1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New Project** and import that repository.
3. Keep the Vite framework preset and use:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy the project.

No environment variables or backend services are required. Vercel can also deploy subsequent commits from the connected GitHub repository.
=======
# airush
>>>>>>> 9f232320f8efda3979475520568efb90914e7832
