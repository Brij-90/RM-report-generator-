# RM Document Generator

ICICI Bank RM report/presentation/proposal generator. Static frontend (`public/index.html`) served by a small Express server that also proxies AI calls to Anthropic so the API key stays server-side.

## Run locally

```
npm install
cp .env.example .env   # then fill in ANTHROPIC_API_KEY
npm start
```

Visit http://localhost:3000

## Deploy

See `DEPLOYMENT_GUIDE.md` in the project root for step-by-step GitHub + Render deployment instructions.
