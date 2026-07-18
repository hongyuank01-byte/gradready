# New Grad Interview — Version 1

A simple mobile-first website for reviewing 100 NSW Health graduate RN interview questions.

## Included

- All 100 questions across 6 Criteria
- Criteria 2 split into **Prioritisation** and **What would you do?**
- Preview, study in order, and random modes
- Random from all 100
- One-question screen
- Expandable suggested responses and notes
- Notes auto-saved in the browser
- Four confidence levels: 不会 / 有思路 / 基本会 / 熟练
- Review by confidence
- Search by question number or keyword
- Mobile-first and desktop-friendly

## Run locally

No build step is required. Start any small static server in this folder, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Deploy to Vercel

1. Unzip the project.
2. Go to https://vercel.com/new
3. Upload/import this folder.
4. Framework Preset: **Other**
5. Build Command: leave empty
6. Output Directory: leave empty
7. Deploy.

The same link can be shared with friends. Notes and confidence are saved in each person's own browser, so users do not see or overwrite one another's data.

## Data files

- `questions.json`: readable structured source data
- `questions.js`: the same dataset loaded directly by the website

To update questions, update both files or regenerate `questions.js` from `questions.json`.
