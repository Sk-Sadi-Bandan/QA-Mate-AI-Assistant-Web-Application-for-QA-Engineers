# QA Mate

QA Mate is an AI assistant web application for manual QA engineers. It writes test cases, bug reports and UI review findings from your requirements, notes and screenshots.

Developed by **Sheikh Sadi Bandan**.

## Features

### Available now: Test Case Generator

- Generate test cases from a requirement or user story, with an optional module name
- Test types: Positive, Negative, Boundary and Corner
- Choose about 10, 20 or 30 test cases
- Each test case has an ID, title, type, priority, preconditions, steps, test data and expected result
- Edit any cell, add a row, delete a row or clear all
- Download as **Excel** (with Actual Result and Status columns) or **CSV**
- Test cases stay saved in your browser after a page refresh
- Automatically retries and switches to another Gemini model when one is busy

### Available now: Bug Report Writer

- Turn rough notes, screenshots or both into a structured bug report
- Title, severity, priority, environment, preconditions, steps, expected and actual result
- Lists the details that are missing from your notes
- Add up to 3 screenshots by choosing, dragging or pasting (Ctrl+V)
- Edit the report, copy it or download it as a Markdown file

### Available now: Screenshot Analyzer

- Find UI bugs in one screenshot, or compare the design with the actual screen
- Each finding has a severity, category, location and suggestion
- Create a bug report from a finding in one click
- Send the screen description to the Test Case Generator

### Coming soon

| Module | What it will do |
|---|---|
| Image Tools | Generate dummy images for upload testing |
| Checklist Generator | Create smoke, sanity and regression checklists |
| Test Execution | Mark Pass or Fail and create a summary report |
| Test Data Generator | Create dummy, invalid and edge case data |
| QA Chat | Ask questions about testing |

## API keys and services

### Needed now

| Service | Used for | Get it here |
|---|---|---|
| Google Gemini API | All current AI features | [Google AI Studio](https://aistudio.google.com/apikey): https://aistudio.google.com/apikey |

How to get the key: sign in with a Google account, open the link, click **Create API key** (or use the existing one) and copy it.

### Needed later (planned features, not used yet)

| Service | Will be used for | URL |
|---|---|---|
| Cloudflare Workers AI (API token and Account ID) | Image generation | https://dash.cloudflare.com |
| Clerk | Login and signup | https://dashboard.clerk.com |
| Neon (PostgreSQL) | Database | https://neon.com |
| SSLCommerz Sandbox | Test payments | https://developer.sslcommerz.com/registration/ |
| Vercel | Hosting | https://vercel.com |

> Never commit or share your API keys. `.env.local` is listed in `.gitignore`, so it is not pushed to GitHub.

## Tools and technologies

| Area | Tool |
|---|---|
| Language | TypeScript 5.9 |
| Frontend | Next.js 16, React 19, Tailwind CSS 4 |
| Backend | Next.js API routes (Node.js) |
| AI | Google Gemini API (`@google/genai`) |
| Validation | Zod 4 |
| Excel export | ExcelJS |
| Icons | Custom SVG icons |
| Editor | Visual Studio Code |
| Version control | Git and GitHub |
| Development assistant | Claude (AI) |

## Laptop requirements

- Windows 10 or 11, macOS or Linux
- Internet connection
- A modern browser such as Google Chrome
- A Google account for the Gemini API key

### Software to download and install

| Software | Required? | Download |
|---|---|---|
| Node.js (LTS, version 20.9 or newer). npm is included | Yes | https://nodejs.org |
| Git | Yes, to clone the project | https://git-scm.com/downloads |
| Visual Studio Code | Recommended | https://code.visualstudio.com |

No database needs to be installed.

## Installation (Windows)

### 1. Install the software

1. Download the **LTS** installer of Node.js, run it and keep the default options.
2. Download Git, run it and keep the default options.
3. Download VS Code and install it.

Open a new terminal and check the installation:

```bash
node -v
npm -v
git --version
```

Each command should print a version number.

### 2. Get the project

```bash
git clone https://github.com/Sk-Sadi-Bandan/QA-Mate-AI-Assistant-Web-Application-for-QA-Engineers.git
cd QA-Mate-AI-Assistant-Web-Application-for-QA-Engineers
```

Open this folder in VS Code and open the terminal with ``Ctrl + ` ``.

### 3. Install the packages

```bash
npm install
```

### 4. Add your API key

```bash
copy .env.example .env.local
```

On macOS or Linux use `cp .env.example .env.local`.

Open `.env.local` and paste your key without quotes or spaces:

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.8-flash
```

### 5. Run the app

```bash
npm run dev
```

Open http://localhost:3000 in your browser. Press `Ctrl + C` in the terminal to stop the app.

## Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the app for development |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run typecheck` | Check for TypeScript errors |

## Troubleshooting

| Problem | Solution |
|---|---|
| `GEMINI_API_KEY is missing` | Check that the file is named `.env.local` (not `.env.local.txt`), then restart the app |
| `Gemini rejected the request` | Copy the API key again and check the model name |
| `The free usage limit has been reached` | Try again later, or check your limits in Google AI Studio |
| `Model not found` | Change `GEMINI_MODEL` in `.env.local` |
| `Gemini is busy right now` | The app already tries other models. Wait a few minutes and try again |
| PowerShell says running scripts is disabled | Use `npm.cmd install` and `npm.cmd run dev` |
| Port 3000 is already in use | Use the address shown in the terminal, such as http://localhost:3001 |

## Project structure

```
app/            Pages and API routes
components/     Sidebar, icons, image picker and the screen for each module
lib/            AI calls, data format, export and module list
.env.example    Sample environment file
```

## Important notes

- There is no login yet, so do not deploy the app publicly. Anyone could use up your API limit.
- With a free Gemini key, Google may use what you send to improve its products. Do not paste or upload real or confidential client data, including in screenshots.
- AI can make mistakes. Review every test case before using it.
