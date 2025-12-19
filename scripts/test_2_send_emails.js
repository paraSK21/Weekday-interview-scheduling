import fs from "fs";
import fetch from "node-fetch";
import { Parser } from "json2csv";
import csv from "csv-parser";

const INPUT = "./output/test_step1_split.csv";
const OUTPUT = "./output/test_step2_emailed.csv";

const API_KEY = "";
const SENDER_EMAIL = "";
const SENDER_NAME = "Weekday Interview Team";

let rows = [];

fs.createReadStream(INPUT)
  .pipe(csv())
  .on("data", row => rows.push(row))
  .on("end", async () => {
    let sentCount = 0;
    let failedCount = 0;
    let skippedCount = 0;

    for (let r of rows) {
      if (r["Email Status"] === "Sent") {
        skippedCount++;
        continue;
      }

      if (!r["Candidate Email"] || !r["Calendly Link"]) {
        console.log(`⚠️  Skipping ${r.Candidate}: Missing email or Calendly link`);
        skippedCount++;
        continue;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(r["Candidate Email"])) {
        console.log(`❌ Invalid email format for ${r.Candidate}: ${r["Candidate Email"]}`);
        r["Email Status"] = "Failed - Invalid Email";
        failedCount++;
        continue;
      }

      // Check for fake email domains
      if (r["Candidate Email"].includes("gmail1234.com")) {
        console.log(`❌ Invalid email domain for ${r.Candidate}: ${r["Candidate Email"]} (gmail1234.com is not a real domain)`);
        r["Email Status"] = "Failed - Invalid Domain";
        failedCount++;
        continue;
      }

      try {
        const res = await fetch("https://api.mailersend.com/v1/email", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: { email: SENDER_EMAIL, name: SENDER_NAME },
            to: [{ email: r["Candidate Email"], name: r.Candidate }],
            subject: `Interview Round ${r["Round Number"]} - ${r.Company}`,
            html: `
              <p>Hello ${r.Candidate},</p>
              <p>Your interview round ${r["Round Number"]} with ${r.Company} is scheduled.</p>
              <p><a href="${r["Calendly Link"]}">Schedule Interview</a></p>
            `
          })
        });

        const responseText = await res.text();
        
        if (res.status === 202) {
          r["Email Status"] = "Sent";
          r["Email Sent Time"] = new Date().toISOString();
          sentCount++;
          console.log(`✅ Email sent to ${r.Candidate} (${r["Candidate Email"]})`);
        } else {
          r["Email Status"] = `Failed - HTTP ${res.status}`;
          failedCount++;
          console.log(`❌ Failed to send to ${r.Candidate}: HTTP ${res.status}`);
          console.log(`   Response: ${responseText}`);
        }
      } catch (error) {
        r["Email Status"] = "Failed - Error";
        failedCount++;
        console.log(`❌ Error sending to ${r.Candidate}: ${error.message}`);
      }

      await new Promise(r => setTimeout(r, 6000)); // 6 seconds to avoid rate limit (10 req/min)
    }

    const parser = new Parser();
    fs.writeFileSync(OUTPUT, parser.parse(rows));
    console.log("\n📊 Summary:");
    console.log(`   ✅ Sent: ${sentCount}`);
    console.log(`   ❌ Failed: ${failedCount}`);
    console.log(`   ⏭️  Skipped: ${skippedCount}`);
    console.log(`\n✅ Test Step 2 complete: Results saved to ${OUTPUT}`);
  });
