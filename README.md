# QA Mate

QA Mate is an AI assistant web application for manual QA engineers. It writes test cases, checklists, bug reports and UI review findings from your requirements, notes and screenshots, creates images and test data, tracks test execution with a summary report, and answers testing questions in a chat. AI use has a free daily limit, and more requests can be bought through SSLCommerz (test mode).

Developed by **Sheikh Sadi Bandan**.

**Live app:** https://qa-mate-ai-assistant-web-applicatio.vercel.app

**Source code:** https://github.com/Sk-Sadi-Bandan/QA-Mate-AI-Assistant-Web-Application-for-QA-Engineers

Guests can open every feature page. A password is needed to use the features.

To run your own copy, see [Installation](#installation-windows) or [Deployment on Vercel](#deployment-on-vercel).

## Features

### Guest mode and password

- Guests can open every module and switch between its tabs, but cannot type, upload, generate or download
- Enter the password once to use all features. It is remembered in that browser for 7 days
- **Lock app** in the sidebar returns to guest mode
- The API routes check the password on the server, so features cannot be used directly without it. The only exceptions are the two addresses SSLCommerz calls after a payment, and they verify every payment with SSLCommerz
- After 10 wrong passwords, a server instance blocks more attempts for 10 minutes

### Database

- With a Neon database, your work is saved online: test cases, checklist, bug report, screenshot analysis, test run, field test data, chat and history
- The request balance, the count for each module and the payments are stored there too
- Open the app in another browser or device, enter the password and you see the same work
- Work already saved in your browser is uploaded the first time, so nothing is lost
- The sidebar shows **Saved to database**, **Saving...**, or **Not saved to database** with a **Retry** button
- If the database is not reachable, work stays in the browser and is uploaded later
- If a browser and the database have different work, the app asks which copy to keep
- This is one shared workspace: everyone who knows the password sees and changes the same work
- Refresh the page to see changes made on another device. If two devices change the same item, the later save wins
- Guests cannot read the database
- Without `DATABASE_URL`, the app still works and saves in the browser only

### Available now: Dashboard

- The first page of the app, with an overview of your saved work
- Number of test cases and checklist items, run progress and pass rate
- Current test run board: pass rate, progress, and one colored square for each test (point at or tap a square to see the test)
- Pass, Fail, Blocked and Not Run counts, results by group, and the first 5 failed or blocked tests
- **Module reports** with a tab for each module: test cases, checklist, screenshot analysis, bug report, test data and QA chat. Each tab shows charts where useful and all saved items
- Saved work as cards: test cases, checklist, screenshot findings, latest bug report, field test data and chat questions
- Links open each module, and guests can view the dashboard too
- A pass rate chart of the last 10 test runs with the percentage of each run, once there are at least two

### Available now: History

- When you start a new test run, the old run is saved to History if it has any result, note or summary
- When a new bug report replaces the old one, the old report is saved to History
- The current run and report are shown first, marked **Current**
- View the results of a run, copy it or download it as Excel
- Compare two runs: counts, pass rate, tests that started failing and tests that were fixed. Tests are matched by group and title
- **Reopen** moves a saved run or report back to Test Execution or Bug Report Writer, and saves the current one to History
- **Delete run** in Test Execution and **Clear** in Bug Report Writer remove the item without saving it
- The last 20 runs and 50 bug reports are kept, fewer if they are very large

### Available now: Test Case Generator

- Generate test cases from a requirement or user story, with an optional module name
- Test types: Positive, Negative, Boundary and Corner
- Choose about 10, 20 or 30 test cases
- Each test case has an ID, title, type, priority, preconditions, steps, test data and expected result
- Edit any cell, add a row, delete a row or clear all
- Download as **Excel** (with Actual Result and Status columns) or **CSV**
- Test cases stay saved after a page refresh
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
- Paste with **Ctrl+V**. In compare mode, click the **Design** or **Actual** box first to choose where to paste. The selected box is highlighted, and a new image replaces the old one
- Each finding has a severity, category, location and suggestion
- Create a bug report from a finding in one click
- Send the screen description to the Test Case Generator

### Available now: Image Tools

**AI Image Generator**

- Create dummy photos, illustrations or UI mockups from a description (1024 x 1024)
- Download as JPG or PNG. A new image is also set as the background in the Test Image Maker, where the whole picture is fitted with no text on it. Use **Remove** for a plain test image, and **Use AI image** to bring it back

**Test Image Maker** (works in your browser, no API key needed)

- Choose width, height and format: PNG, JPG, WEBP or BMP
- Preview every created image, open it in full size and download it
- Set an exact file size, up to 50 MB (1 KB = 1,024 bytes)
- Boundary set for upload limits: 1 byte below, exact and 1 byte above. Enter the upload limit as the file size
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

Starting a new run replaces the current one. The old run moves to [History](#available-now-history) if it has any result, note or summary.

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
- The last 60 messages stay saved

### Available now: Billing, free limit and payment

- The whole app shares one limit: **2 free AI requests per day**. They renew at midnight, Bangladesh time
- **10 BDT** buys **4 extra requests** through SSLCommerz. Bought requests do not expire and are used after the free ones
- One request is one AI action: generating, analyzing, asking, creating an AI image, or writing a report summary. The summary written automatically when you open a report also counts
- A request that fails is not counted. Downloads, dummy data and Image Tools editing are free
- The sidebar shows how many requests are left. When none are left, a popup opens with **Buy more**
- The **Billing** page shows one box for each free and bought request, and the time until the free ones renew
- It shows how many requests each module has used, in total and today. Report summaries and report questions are counted under Test Execution
- In test mode it also shows the test card details
- The last 10 payments are listed with their status: Paid, Not completed, On hold, Failed or Cancelled
- A payment is added only after the server confirms it with SSLCommerz, and only once
- The limit and payments need the database. Without `DATABASE_URL` there is no limit

SSLCommerz does not accept payments below 10 BDT.

#### Settings (optional)

| Variable | Default | Meaning |
|---|---|---|
| `FREE_REQUESTS_PER_DAY` | `2` | Free AI requests each day |
| `PACK_PRICE_BDT` | `10` | Price of one pack in taka, 10 or more |
| `PACK_REQUESTS` | `4` | Requests in one pack |

Restart the app, or redeploy on Vercel, after changing them.

#### Test a payment

Open **Billing**, click **Pay 10 BDT**, and on the SSLCommerz sandbox page use a test card. No real money is taken.

| Field | Value |
|---|---|
| VISA card number | `4111111111111111` |
| Expiry | Any future date |
| CVV | `111` |
| OTP | `111111` or `123456` |

### Coming soon

| Feature | What it will do |
|---|---|
| User accounts | A separate account and saved work for each user |
| Per-user limit | Give each user a separate free limit and balance (needs user accounts) |

## API keys and services

### Needed now

| Service | Used for | Get it here |
|---|---|---|
| Google Gemini API | Test cases, checklists, bug reports, screenshot analysis, report summary, field test data, QA chat | [Google AI Studio](https://aistudio.google.com/apikey): https://aistudio.google.com/apikey |
| Cloudflare Workers AI (Account ID and API token) | AI image generation | [Cloudflare dashboard](https://dash.cloudflare.com): https://dash.cloudflare.com |
| Neon (PostgreSQL), optional | Saving your work online | [Neon console](https://console.neon.tech): https://console.neon.tech |
| SSLCommerz Sandbox (Store ID and Store Password), optional | Test payments | [SSLCommerz sandbox registration](https://developer.sslcommerz.com/registration/): https://developer.sslcommerz.com/registration/ |
| Vercel (Hobby plan) | Hosting the live app | [Vercel](https://vercel.com): https://vercel.com |

How to get the Gemini key: sign in with a Google account, open the link, click **Create API key** (or use the existing one) and copy it.

How to get the Cloudflare values:

1. Create a free account and open the [Cloudflare dashboard](https://dash.cloudflare.com).
2. Open **Workers AI** and select **Use REST API**.
3. Select **Create a Workers AI API Token**, then **Create API Token**, and copy the token.
4. Copy the **Account ID** shown on the same page.

Cloudflare gives a free daily allowance. When it is used up, image generation works again the next day.

How to get the Neon connection string:

1. Open https://console.neon.tech/signup and sign up with GitHub, Google or email. The Free plan needs no credit card.
2. Create a project. Keep only **Postgres database** turned on. Choose **AWS US East 1 (N. Virginia)**, which is close to Vercel's default region. The region cannot be changed later.
3. Click **Connect**, keep **Connection pooling** on, and click **Copy snippet**.
4. Use it as `DATABASE_URL`. It contains the database password, so keep it private.

You do not need to create any table. The app creates it on first use.

#### Neon: tables and viewing your data

| Table | What it holds |
|---|---|
| `app_data` | Saved work, one row for each module, as JSON |
| `usage_days` | Free requests used each day |
| `usage_modules` | Requests used by each module each day |
| `app_credits` | Bought requests left |
| `payments` | Payments and their status |

To see the data, open https://console.neon.tech, choose your project, open **SQL Editor** and run a query:

```sql
-- saved work: which items exist and when they changed
SELECT key, updated_at FROM app_data ORDER BY key;

-- one item in readable form
SELECT jsonb_pretty(value::jsonb) FROM app_data WHERE key = 'qa-mate:test-cases';

-- usage and payments
SELECT * FROM usage_days ORDER BY day DESC;
SELECT * FROM usage_modules ORDER BY day DESC, module;
SELECT balance FROM app_credits;
SELECT tran_id, amount, requests, status, created_at FROM payments ORDER BY created_at DESC;
```

Other keys for `app_data`: `qa-mate:checklist`, `qa-mate:bug-report`, `qa-mate:analysis`, `qa-mate:run`, `qa-mate:field-data`, `qa-mate:chat`, `qa-mate:run-history` and `qa-mate:bug-history`.

How to get the SSLCommerz sandbox store:

1. Open https://developer.sslcommerz.com/registration/ and click **Create Account**.
2. Fill in your application URL, business name, email and account details.
3. Check your email for the **Store ID** and **Store Password**. Check the spam folder too.

#### SSLCommerz: important links and notes

| Item | Value |
|---|---|
| Developer documentation | https://developer.sslcommerz.com/doc/v4/ |
| Sandbox registration | https://developer.sslcommerz.com/registration/ |
| Sandbox (test) server, used by this app | https://sandbox.sslcommerz.com |
| Live account registration, for real money | https://signup.sslcommerz.com/register |

- The app builds the success, fail, cancel and IPN addresses itself, so you do not need to enter them
- IPN tells the server about a payment even if the browser is closed. It cannot reach `localhost`, so it works only on the live app
- Keep the Store Password private. It is used only on the server
- Set `SSLCOMMERZ_SANDBOX=false` only with a live store ID and password

### Needed later (planned features, not used yet)

| Service | Will be used for | URL |
|---|---|---|
| Clerk | Login and signup | https://dashboard.clerk.com |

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
| Database | Neon PostgreSQL (`@neondatabase/serverless`) |
| Payment | SSLCommerz (sandbox) |
| Hosting | Vercel |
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
- A free Neon account, if you want the database
- A free SSLCommerz sandbox account, if you want to test payments
- A free Vercel account, if you want to put the app online

### Software to download and install

| Software | Required? | Download |
|---|---|---|
| Node.js (LTS, version 20.9 or newer). npm is included | Yes | https://nodejs.org |
| Git | Yes, to clone the project | https://git-scm.com/downloads |
| Visual Studio Code | Recommended | https://code.visualstudio.com |

No database needs to be installed, because Neon runs online.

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
APP_PASSWORD=
DATABASE_URL=your_neon_connection_string
SSLCOMMERZ_STORE_ID=your_store_id
SSLCOMMERZ_STORE_PASSWORD=your_store_password
SSLCOMMERZ_SANDBOX=true
FREE_REQUESTS_PER_DAY=2
PACK_PRICE_BDT=10
PACK_REQUESTS=4
```

The three SSLCommerz lines are only needed for payments, and the last three lines only change the limit and the pack. See [Settings](#settings-optional).

`DATABASE_URL` is optional. Leave it empty to save in the browser only. If your computer and the live app use the same value, they share the same work.

`APP_PASSWORD` is optional on your own computer. If it is empty, `npm run dev` asks for no password. It is required when you run `npm start` or deploy the app.

Restart the app after changing this file.

### 5. Run the app

```bash
npm run dev
```

Open http://localhost:3000 in your browser. Press `Ctrl + C` in the terminal to stop the app.

## Deployment on Vercel

The app runs on Vercel's free Hobby plan, which is for personal, non-commercial use. No `vercel.json` file is needed.

### 1. Push the latest code to GitHub

```bash
git status
git add .
git commit -m "Describe your change"
git push origin main
```

Check that `.env.local` is **not** listed by `git status`. Your keys must never be pushed.

### 2. Create a Vercel account

After you sign in, your projects are at https://vercel.com/dashboard.

1. Open https://vercel.com/signup
2. Choose **Hobby** and then **Continue with GitHub**.
3. Authorize Vercel, and verify your phone number if asked.

### 3. Import the repository

1. Open https://vercel.com/new
2. Under **Import Git Repository**, click **GitHub** and allow access to this repository (**Only select repositories** is enough).
3. Click **Import** beside the repository.

Do not paste the repository URL into the box on that page. It opens the **Clone** page (`vercel.com/new/clone`), which makes a second copy of the repository, so your later pushes would not update the app.

### 4. Configure the project

| Setting | Value |
|---|---|
| Project Name | Lowercase letters, digits and `-` only, for example `qa-mate` |
| Framework Preset | Next.js (detected automatically) |
| Root Directory | Leave as it is |
| Build and output settings | Leave as they are |

Open **Environment Variables** and add:

| Key | Value |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key |
| `GEMINI_MODEL` | `gemini-3.8-flash` |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare Account ID |
| `CLOUDFLARE_API_TOKEN` | Your Cloudflare API token |
| `APP_PASSWORD` | A password you choose, 12 or more characters |
| `DATABASE_URL` | Your Neon connection string (optional) |
| `SSLCOMMERZ_STORE_ID` | Your sandbox Store ID (optional) |
| `SSLCOMMERZ_STORE_PASSWORD` | Your sandbox Store Password (optional) |
| `SSLCOMMERZ_SANDBOX` | `true` for test payments |
| `FREE_REQUESTS_PER_DAY` | Free AI requests each day (optional, default `2`) |
| `PACK_PRICE_BDT` | Pack price in taka (optional, default `10`) |
| `PACK_REQUESTS` | Requests in one pack (optional, default `4`) |

Tip: copy all lines of your `.env.local` and paste them into the first **Key** box to fill every row at once. Do not add quotes or spaces.

### 5. Deploy

Click **Deploy** and wait a few minutes. Then open **Continue to Dashboard** and click **Visit** to get your `vercel.app` address.

### 6. Check the password protection

1. Open your app link in an incognito window. A **Guest mode** bar should appear.
2. Try to type in any box. The app should ask for the password.
3. Enter your `APP_PASSWORD` and use a feature.

If `APP_PASSWORD` is missing online, all features stay locked.

If you turned on **Vercel Authentication** with **All Deployments** (under **Security** > **Deployment Protection**), guests cannot open the site. Set it back to **Standard Protection**.

Share the password only with people you trust, because they use your API limit and your request balance. To change it, edit `APP_PASSWORD` and redeploy. This also locks every browser again.

### 7. Test the live app

- Check that the home page opens the Dashboard
- Generate test cases and download the Excel file
- Analyze a screenshot
- Generate an AI image
- Create test data and ask a question in QA Chat
- Check that the sidebar shows **Saved to database**
- Open **Billing**, make a test payment and check that the requests are added

Without a database, data saved on `localhost` does not appear on the live site, because the browser keeps data separately for each address.

### Updating the live app

- Every push to `main` is deployed automatically.
- After changing an environment variable, open **Deployments**, then **⋯**, then **Redeploy**.

### Deployment problems

| Problem | Solution |
|---|---|
| The repository is not listed | Click **Adjust GitHub App Permissions** and add the repository |
| `A Project name can only contain ... lowercase letters` | Use a lowercase name without spaces |
| The build failed | Open the build logs and look for the first error |
| `GEMINI_API_KEY is missing` or `Cloudflare keys are missing` | Check the variable names, then redeploy |
| `The app password is not set up on the server` | Add `APP_PASSWORD` and redeploy |
| `Wrong password` after changing it | Redeploy, so the new value is used |
| A key is rejected | Copy the value again, save it and redeploy |
| The sidebar shows `Saved in this browser only` | Add `DATABASE_URL` and redeploy |
| The sidebar shows `Not saved to database` | Check `DATABASE_URL` and the Neon project, then click **Retry** |
| `Payment is not set up` | Add both SSLCommerz store variables and redeploy |
| `Could not open the payment page` | Check the Store ID and Store Password, and that `SSLCOMMERZ_SANDBOX` is `true` for a sandbox store |
| The Billing page says `Payment not checked yet` | Do not pay again. Check `DATABASE_URL` and the store variables, then look at the payment history after a few minutes |
| Uploading large screenshots fails | Use fewer or smaller screenshots. Vercel limits each request to 4.5 MB |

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
| `The Gemini free limit has been reached` | Try again later, or check your limits in Google AI Studio |
| `You have used all your AI requests` | Buy more on the Billing page, wait until the next day, or raise `FREE_REQUESTS_PER_DAY` |
| The Billing page says there is no limit | Add `DATABASE_URL` and restart the app |
| `Model not found` | Change `GEMINI_MODEL` in `.env.local` |
| `Gemini is busy right now` | The app already tries other models. Wait a few minutes and try again |
| `Saved in this browser only` | Add `DATABASE_URL` to `.env.local` and restart the app |
| `Not saved to database` | Copy the connection string again, with no quotes and without `psql`. The terminal shows the reason |
| `Cloudflare keys are missing` | Add both Cloudflare lines to `.env.local` and restart the app |
| `Cloudflare rejected the keys` | Copy the token and Account ID again. Check that they are not swapped |
| `The Cloudflare free daily image limit has been reached` | Try again the next day |
| PowerShell says running scripts is disabled | Use `npm.cmd install` and `npm.cmd run dev` |
| Port 3000 is already in use | Use the address shown in the terminal, such as http://localhost:3001 |

## Project structure

```
app/            Pages and API routes (payment routes are in app/api/pay)
proxy.ts        Password check for the API routes
components/     Sidebar, icons, image picker and the screen for each module
lib/            AI calls, data format, export, database, browser sync, usage limit and payment
.env.example    Sample environment file
```

## Important notes

- There are no user accounts. Everyone who knows the password shares your API limit, balance and payment history, so use a long password.
- Payments run in SSLCommerz sandbox (test) mode. Taking real money needs a live merchant account from SSLCommerz, and a Vercel plan that allows commercial use.
- With a free Gemini key, Google may use what you send to improve its products. Do not paste or upload real or confidential client data, including in screenshots.
- AI can make mistakes. Review every test case, checklist, report summary, test value and chat answer before using it.
- Without a database, your work is stored only in your browser, and clearing browser data deletes it. With a database, it is also stored in your Neon project, and a copy stays in each browser that used it.
- **Lock app** does not remove the copy kept in that browser. Clear the browser data on a shared computer.
