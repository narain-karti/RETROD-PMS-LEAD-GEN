# Contributing to Retrod PMS Lead Gen

Thank you for considering contributing to **Retrod PMS Lead Gen**! This document outlines how to get started.

## Getting Started

1. **Fork** the repository on GitHub.
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/RETROD-PMS-LEAD-GEN.git
   cd RETROD-PMS-LEAD-GEN
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Run the dev server**:
   ```bash
   npm run dev
   ```
5. **Create a branch** for your feature or fix:
   ```bash
   git checkout -b feat/my-feature
   ```

## Development Guidelines

- **TypeScript**: All code must pass `npm run build` with zero errors.
- **Style**: Match the existing Neo-Brutalist design system. Use the CSS variables defined in `app/globals.css`.
- **Commits**: Use [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `docs:`, `refactor:`, `test:`.
- **No speculative abstractions**: If a feature has one caller, it doesn't need an interface. Keep it simple.
- **Security guardrails**: Never bypass SSRF filtering (`lib/security/ssrf-filter.ts`) or prompt injection fences (`lib/security/prompt-guard.ts`).
- **Evidence transparency**: The system must never hallucinate or invent unverified claims about hotels. Use "PMS not identified from available public evidence" instead of "Hotel has no PMS".

## Pull Request Process

1. Ensure `npm run build` passes with zero errors.
2. Update documentation if your change affects user-facing behavior.
3. Fill in the PR template when submitting.
4. One approval from a maintainer is required before merge.

## Reporting Bugs

Use the [Bug Report](https://github.com/narain-karti/RETROD-PMS-LEAD-GEN/issues/new?template=bug_report.md) issue template.

## Requesting Features

Use the [Feature Request](https://github.com/narain-karti/RETROD-PMS-LEAD-GEN/issues/new?template=feature_request.md) issue template.

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.
