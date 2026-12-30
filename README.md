# QA Mate

Manual QA tester der jonno AI helper. Ekhon ready: **Test Case Generator** (Excel/CSV download soho).

## Chalano (run)
1. [Node.js LTS](https://nodejs.org) install koro (20.9 ba tar upore).
2. Zip ta extract koro, `qa-mate` folder ta VS Code e kholo.
3. Terminal (Ctrl + `) e: `npm install`
4. `.env.example` file ta copy kore naam dao `.env.local`
5. https://aistudio.google.com/apikey theke key niye boshao: `GEMINI_API_KEY=tomar_key`
6. `npm run dev`
7. Browser e kholo: http://localhost:3000

`.env.local` e kichu bodlale server bondho kore (Ctrl + C) abar chalu koro.

## Somossa hole
| Ki dekhacche | Ki korbe |
|---|---|
| GEMINI_API_KEY paoa jayni | File er naam thik `.env.local` kina dekho (`.env.local.txt` na) |
| Gemini request reject korse | Key ta abar copy koro |
| Free limit sesh | Kichukkhon por try koro, ba AI Studio te limit dekho |
| Model paoa jayni | `.env.local` e `GEMINI_MODEL` bodlao |
| Gemini ekhon busy | App nije 2 ta onno model o try kore. Tarpor o hole kichukkhon por abar try koro |
| PowerShell e npm "running scripts is disabled" | `npm.cmd install` ar `npm.cmd run dev` use koro |

## Jene rakho
- Test case gulo ekhon browser ei save hoy (database pore add hobe).
- Ekhono login nai, tai online e deploy koro na. Je keu tomar key er limit sesh kore dite parbe.
- Free Gemini key diye client er real ba gopon data use koro na.

## Code kothay ki
- `app/api/generate/route.ts`: AI prompt ar Gemini call
- `components/TestCaseGenerator.tsx`: page er UI
- `lib/export.ts`: Excel/CSV banano
- `lib/testcase.ts`: data r format
