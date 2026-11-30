# Body Twin

Understand your lab report on a 3D body in plain English or Hindi.

## What it is

Body Twin turns a photographed or uploaded blood or lab report (JPG, PNG, WebP, or PDF) into a translucent 3D human body whose organs light up by result: calm teal when every test for that organ is inside the range printed on the report, amber when a result is slightly outside it, and red when clearly outside it. Tapping an organ or choosing it from the accessible list opens its test values, the printed reference range, and a plain-language explanation in English or Hindi. Gemini only reads the report; all status is computed in code from the printed ranges. It does not diagnose, never gives treatment advice, never stores the file, and always labels the bundled synthetic sample as a sample.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Test

```bash
npm test
```

## Deploy

Import this repository into Vercel, add the `GEMINI_API_KEY` environment variable in project settings, and deploy with zero extra configuration.

## Privacy

Your file is read in memory once, sent to Google's Gemini API for reading, and never stored or logged. There is no database and no analytics. Your language choice (`EN` / `हिन्दी`) is the only thing saved, in your browser's `localStorage`.

## How status works

Status is computed deterministically in code from the reference range printed on your report—never by AI:
- **In range**: value is inside the printed range (bounds inclusive).
- **Borderline**: value is outside the printed range by at most 10% of the crossed bound.
- **Out of range**: value is outside by more than 10% and up to 50% of the crossed bound.
- **Far out of range (critical)**: value is more than 50% beyond the crossed bound.
- **Not rated**: no reference range is printed on the report (or the value is non-numeric).

Only ranges printed on the report itself are used.

## Limitations

- Not a medical device and not a diagnosis; always talk to a doctor about your results.
- Optical/AI reading of a report can be wrong—always check values and ranges against the paper report.
- Only ranges printed on the report are used; tests without a printed range are marked as having no range printed.
- Handwritten or blurry reports may fail to read.
- Hosted upload limit: photos are compressed in the browser (8 MB max raw file); PDFs must be under about 4 MB because of the serverless request-size cap.
- The bundled sample data is synthetic and does not represent a real person.
