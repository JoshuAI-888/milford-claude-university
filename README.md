# Milford AI University — Claude Certification Enhanced

A GitHub-ready static/PWA learning portal with:

- Claude certification-style tracks
- official-source-grounded Claude knowledge
- flashcards with explanations and links
- random quizzes with right/wrong explanations and source links
- certification mode with diagnostic/mock exam structure
- investment formulas and Milford-style AI enablement framing
- GitHub Pages deployment workflow

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

Or use VS Code Live Server.

## Validate content

```bash
python3 scripts/validate_content.py
```

The validator fails if any quiz, certification question or flashcard lacks explanations and source links.

## Source rule

The third-party certification guide is used for structure inspiration only. Claude product facts are grounded in official Anthropic documentation and repositories.

## Logo

Replace `assets/milford-logo.svg` with an approved Milford logo asset.

## Disclaimer

Educational only. Not financial advice.


## Agent deep-dive update

This version adds `content/agents/agents.json`, a profile for each of Anthropic's ten financial-services agents:

- Pitch Agent
- Meeting Prep Agent
- Market Researcher
- Earnings Reviewer
- Model Builder
- Valuation Reviewer
- GL Reconciler
- Month-End Closer
- Statement Auditor
- KYC Screener

Each profile includes what it is trained to do, what it can/cannot do, core financial concepts, abbreviation definitions, ELI10 explanation, analyst/quant/PM use, Milford return-improvement mechanism, cautions and source links.

## UI fixes

- Reset quiz now clears previous answer state by regenerating the quiz.
- Flashcards are larger and easier to read.
- Desktop and ultra-wide layouts scale to larger browser widths.
- Mobile card and flashcard sizing has been improved.


## Topic-driven learning upgrade

This version adds:
- shared topic taxonomy
- topic filters for modules, flashcards, quizzes and certification exams
- weak-area tracking
- stronger quiz reset behaviour
- source-watch automation for official documentation changes

## GitHub Actions included

- `.github/workflows/pages.yml` deploys the static portal to GitHub Pages.
- `.github/workflows/source-watch.yml` checks official documentation weekly and opens a review issue if source pages change.

See:
- `docs/topic-learning-design.md`
- `docs/source-watch-workflow.md`
