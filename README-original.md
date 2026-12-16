# Şero Companion Game (expanded fan-game)

## Included
- Original kiss counter and sprite sheet retained.
- Care activities: feed, pet, groom, play, water, nap.
- Date-night activities with five selectable illustrated CSS scenes.
- Care meters and persistent local progress.
- Dialogue generator: 22 × 22 × 22 = **10,648 combinations per interaction** (not 10,648 separately hand-written files). Each action has its own vocabulary and lines are not repeated until its pool is exhausted.
- Live AI chat using the OpenAI Responses API through a small Node server. The API key stays on the server, never in browser code.
- Optional location sharing. Nothing requests location until the player taps the location button; a manually typed place also works.

## Run it
1. Install Node.js 20+.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your API key in `.env` as `OPENAI_API_KEY=...`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

The offline game functions work without an API key. The live chat requires a valid API key and API billing/credits. The default model is gpt-6-luna to keep text-chat costs lower; you can change OPENAI_MODEL in .env to another model enabled for your API project. API usage is billed separately from a ChatGPT subscription. Never paste your key into the HTML or share your `.env` file.

To change the model, edit `OPENAI_MODEL` in `.env` to a model available to your API project.

## Scenes
The game includes six original generated Istanbul-inspired background illustrations in `assets/`: alley, apartment, rooftop, café, seaside, and night market.
