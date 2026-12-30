# CHANGEGUARD AI
Detecting unrequested behaviour in AI-generated code. **Team Silent Killers:** Purvesh Panchal, Nency Patel, Jeel Joshi.

## Problem
You ask an AI for one change; it may silently change other behaviour.

## How it works
1. Old and new `checkout` run on the same input (server side).
2. A rule-based oracle applies the old logic to the discounted price.
3. Verdict: PASS, UNREQUESTED or UNCERTAIN, with a change receipt and test lines.
4. Every run is saved in SQLite.

## Run
Needs Node.js 22.13+. No `npm install`.

    npm start      # http://localhost:3000
    npm test

## API
`POST /api/verify` `{price, discount}` · `GET /api/runs` · `DELETE /api/runs` · `GET /api/code`

## Limits
Prototype verifies the bundled checkout example only; it does not execute user-submitted code and does not use an LLM yet.

## Roadmap
Sandboxed custom code, LLM-generated edge cases, pull request CI gate.
