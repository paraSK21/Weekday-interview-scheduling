# Weekday Interview Assignment

Automated interview scheduling system with email notifications and TAT tracking. Just find and write your mailersend API and email in the script 2(of test also) and run this.

## Explanation for Local Execution

Airtable scripting and automation features are currently available only on paid plans. To avoid unnecessary upgrades, the data processing and email automation were implemented as local Node.js scripts.

## Project Structure

```
weekday-interview-assignment/
├── input/
│   ├── raw_interviews.csv        ← Original input CSV file
│   └── test_interviews.csv       ← Test CSV with valid emails
├── output/
│   ├── step1_split.csv          ← After cleaning & splitting
│   ├── step2_emailed.csv        ← After sending emails
│   ├── final_interviews.csv     ← Final result with TAT
│   ├── test_step1_split.csv     ← Test output: cleaned & split
│   ├── test_step2_emailed.csv   ← Test output: emails sent
│   └── test_final_interviews.csv ← Test output: final with TAT
├── scripts/
│   ├── 1_clean_and_split.js     ← Parse & split rounds
│   ├── 2_send_emails.js         ← Send via MailerSend
│   ├── 3_calculate_tat.js       ← Calculate turnaround time
│   ├── test_1_clean_and_split.js ← Test version of step 1
│   ├── test_2_send_emails.js     ← Test version of step 2
│   └── test_3_calculate_tat.js   ← Test version of step 3
├── explanation.txt
├── README.md
└── package.json
```

## Setup

1. Install dependencies:
```bash
npm install
```

## Usage

### Production Scripts (Original Data)

Run all steps sequentially:
```bash
npm run all
```

Or run individual steps:
```bash
npm run step1  # Clean and split data
npm run step2  # Send emails
npm run step3  # Calculate TAT
```

### Test Scripts (Valid Email Addresses)

**Important:** The original `raw_interviews.csv` contains invalid email addresses (`@gmail1234.com` domain). For testing with real email delivery, use the test scripts:

```bash
node scripts/test_1_clean_and_split.js  
node scripts/test_2_send_emails.js
node scripts/test_3_calculate_tat.js

## Features

✅ Handles multiline CSV fields (quoted scheduling methods)
✅ Splits multiple rounds into separate rows
✅ Parses dates correctly (e.g., "04 Nov 1:18")
✅ Sends emails via MailerSend API
✅ Tracks email status and sent time
✅ Calculates TAT (Turnaround Time) in hours

## Output

Final CSV includes:
- Company, Interviewer, Candidate details
- Round Number & Calendly Link
- Email Status & Sent Time
- TAT (hours) = Email Sent Time - Added On Time

