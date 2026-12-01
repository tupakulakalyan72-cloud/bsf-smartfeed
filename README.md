# BSF SmartFeed

A React + Vite prototype for the BSF Larvae Production Program: standardising food waste before feeding Black Soldier Fly larvae.

## Features
- Dashboard with simulated temperature, moisture, pH and weight readings
- Demo ACCEPT / ADJUST / REJECT analysis
- Illustrative food-waste blend calculator
- Batch records saved in browser localStorage
- CSV export
- Charts, quality-control overview and proposed IoT workflow
- GitHub Pages deployment using GitHub Actions

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## GitHub Pages
The Vite base path is configured for repository `bsf-smartfeed`. If your repository has another name, update `base` in `vite.config.js` to `/<your-repository-name>/`.

Then in GitHub: Settings → Pages → Build and deployment → Source → GitHub Actions.

## Important prototype note
All sensor values and trends are demonstration data. The analysis uses illustrative rules, not a trained or validated machine-learning model. The project report does not specify validated sensor thresholds. Do not use the demo result as an operational feed-safety decision. Connect calibrated sensors, approved process ranges, labelled batches and a validated model before real use.
