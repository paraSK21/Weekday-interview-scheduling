import fs from "fs";
import csv from "csv-parser";
import { Parser } from "json2csv";

const inputFile = "./input/test_interviews.csv";
const outputFile = "./output/test_step1_split.csv";

const monthMap = {
  Jan:"01", Feb:"02", Mar:"03", Apr:"04", May:"05", Jun:"06",
  Jul:"07", Aug:"08", Sep:"09", Oct:"10", Nov:"11", Dec:"12"
};

let results = [];

fs.createReadStream(inputFile)
  .pipe(csv({ skipLines: 0 }))
  .on("data", (row) => {
    // Parse Added On
    let addedOn = "";
    const dateMatch = row["Added On"]?.match(/(\d+)\s(\w+)\s(\d+):(\d+)/);
    if (dateMatch) {
      const [, d, m, h, min] = dateMatch;
      addedOn = `2024-${monthMap[m]}-${d.padStart(2,"0")}T${h.padStart(2,"0")}:${min}:00`;
    }

    // Extract rounds (multiline-safe)
    const rounds = [...(row["Scheduling method"] || "")
      .matchAll(/Round(\d+):\s*(https:\/\/calendly\.com\/interview\/\d+)/g)];

    if (rounds.length === 0) {
      results.push({ ...row, "Added On": addedOn });
    } else {
      rounds.forEach(r => {
        results.push({
          Company: row.Company,
          Interviewer: row.Interviewer,
          "Interviewer Email": row["Interviewer Email"],
          Candidate: row.Candidate,
          "Candidate Email": row["Candidate Email"],
          "Round Number": Number(r[1]),
          "Calendly Link": r[2],
          "Added On": addedOn,
          "Email Status": "Not Sent",
          "Email Sent Time": ""
        });
      });
    }
  })
  .on("end", () => {
    const parser = new Parser();
    fs.writeFileSync(outputFile, parser.parse(results));
    console.log("✅ Test Step 1 complete: Data cleaned & split");
    console.log(`   Output: ${outputFile}`);
  });
