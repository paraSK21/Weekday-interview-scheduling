import fs from "fs";
import csv from "csv-parser";
import { Parser } from "json2csv";

const INPUT = "./output/test_step2_emailed.csv";
const OUTPUT = "./output/test_final_interviews.csv";

let rows = [];

fs.createReadStream(INPUT)
  .pipe(csv())
  .on("data", row => {
    if (row["Email Sent Time"] && row["Added On"]) {
      const tat =
        (new Date(row["Email Sent Time"]) - new Date(row["Added On"])) / 36e5;
      row["TAT (hours)"] = tat.toFixed(2);
    } else {
      row["TAT (hours)"] = "";
    }
    rows.push(row);
  })
  .on("end", () => {
    const parser = new Parser();
    fs.writeFileSync(OUTPUT, parser.parse(rows));
    console.log("✅ Test Step 3 complete: TAT calculated");
    console.log(`   Output: ${OUTPUT}`);
  });
