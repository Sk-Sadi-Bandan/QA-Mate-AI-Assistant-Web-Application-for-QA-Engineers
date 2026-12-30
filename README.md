# QA Mate

QA Mate is an AI assistant web application for manual QA engineers. It writes test cases, checklists, bug reports and UI review findings from your requirements, notes and screenshots, creates images and test data, tracks test execution with a summary report, and answers testing questions in a chat.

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
- **Start Execution** turns the test cases into a test run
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

### Available now: Image Tools

**AI Image Generator**

- Create dummy photos, illustrations or UI mockups from a description (1024 x 1024)
- Download as JPG or PNG, or use it in the Test Image Maker, where the whole picture is fitted with no text on it

**Test Image Maker** (works in your browser, no API key needed)

- Choose width, height and format: PNG, JPG, WEBP or BMP
- Preview every created image, open it in full size and download it
- Set an exact file size, up to 50 MB (1 KB = 1,024 bytes)
- Boundary set for upload limits: 1 byte below, exact and 1 byte above
- Invalid files for negative testing: an empty file and a text file renamed to .jpg

### Available now: Checklist Generator

- Create Smoke, Sanity, Regression, Functional or UI/UX checklists from a feature description
- Each check has an ID, section and priority
- Edit any cell, add a row, delete a row or clear all
- Download as **Excel** or **CSV**, or start a test run from the checklist

### Available now: Test Execution and Report

- Start a run from your test cases or your checklist
- Record the run name, build, environment and tester
- Mark each test Pass, Fail or Blocked, add notes and filter by status
- Turn a failed test into a bug report with **Report Bug**
- Report with totals, pass rate, progress bar and the lists of failed, blocked, passed and not run tests
- The summary, with risks and a release recommendation, is written automatically when you open the report and updated when results change. If you edit it, your text is not replaced automatically
- **Ask AI about this run:** ask questions or concerns, such as the risk level of failed tests. Each answer is shown with its question, and the summary is not changed unless you choose **Add to summary**
- Copy the report, download it as **Excel**, or **Print / Save PDF**

Pass rate = passed tests ÷ executed tests (Pass, Fail and Blocked).

The current run is saved in your browser only. Starting a new run replaces it, so download the report first.

### Available now: Test Data Generator

**Field Test Data (AI)**

- Enter a field name and its validation rules, such as length or format
- Choose Valid, Invalid, Boundary, Edge and Special characters values
- Each value shows its exact length, a description and the expected result (Accept or Reject)
- **Copy** gives the exact value, including leading and trailing spaces
- Download as **Excel**, **CSV** or **JSON**

**Bulk Dummy Data** (works without AI and uses no API limit)

- Choose columns such as name, email, username, password, phone (Bangladesh format), address, date, amount and UUID
- Create 1 to 1,000 records and download them as **Excel**, **CSV** or **JSON**
- Emails use `example.com`. Phone numbers are random and may belong to real people, so do not call or send SMS to them

In CSV files, values that start like a spreadsheet formula get a leading `'` for safety. Use Copy or JSON when you need the exact value. Spreadsheet programs may also remove the leading zero of a phone number when opening a CSV, so use the Excel file for that.

### Available now: QA Chat

- Ask questions about testing, test design, bugs and QA work
- Start with a suggested question or type your own
- Press Enter to send and Shift+Enter for a new line
- Follow-up questions work, because recent messages are sent with each question
- Answers are in English. Copy any answer or clear the chat
- The last 60 messages stay saved in your browser

### Coming soon

| Feature | What it will do |
|---|---|
| Login and dashboard | A separate account and overview for each user |
| Free usage limit | Limit how much each user can use for free |
| Deployment | Put the app online |

## API keys and services

### Needed now

| Service | Used for | Get it here |
|---|---|---|
| Google Gemini API | Test cases, checklists, bug reports, screenshot analysis, report summary, field test data, QA chat | [Google AI Studio](https://aistudio.google.com/apikey): https://aistudio.google.com/apikey |
| Cloudflare Workers AI (Account ID and API token) | AI image generation | [Cloudflare dashboard](https://dash.cloudflare.com): https://dash.cloudflare.com |

How to get the Gemini key: sign in with a Google account, open the link, click **Create API key** (or use the existing one) and copy it.

How to get the Cloudflare values:

1. Create a free account and open the [Cloudflare dashboard](https://dash.cloudflare.com).
2. Open **Workers AI** and select **Use REST API**.
3. Select **Create a Workers AI API Token**, then **Create API Token**, and copy the token.
4. Copy the **Account ID** shown on the same page.

Cloudflare gives a free daily allowance. When it is used up, image generation works again the next day.

### Needed later (planned features, not used yet)

| Service | Will be used for | URL |
|---|---|---|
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
| AI (text and vision) | Google Gemini API (`@google/genai`) |
| AI (images) | Cloudflare Workers AI, FLUX.1 schnell |
| Test images | Browser Canvas |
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
- A free Cloudflare account for AI image generation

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

### 4. Add your API keys

```bash
copy .env.example .env.local
```

On macOS or Linux use `cp .env.example .env.local`.

Open `.env.local` and paste your keys without quotes or spaces:

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.8-flash
CLOUDFLARE_ACCOUNT_ID=your_account_id_here
CLOUDFLARE_API_TOKEN=your_token_here
```

Restart the app after changing this file.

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
| `Cloudflare keys are missing` | Add both Cloudflare lines to `.env.local` and restart the app |
| `Cloudflare rejected the keys` | Copy the token and Account ID again. Check that they are not swapped |
| `The free daily image limit has been reached` | Try again the next day |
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
- AI can make mistakes. Review every test case, checklist, report summary, test value and chat answer before using it.
- Test cases, checklists, bug reports, test runs, field test data and chat messages are stored in your browser. Clearing browser data deletes them.
