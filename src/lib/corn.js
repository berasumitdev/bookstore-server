import cron from "cron";
import https from "https";

const job = new cron.CronJob("*/14 * * * *", function () {
   const url = process.env.API_URL;

  if (!url) {
    console.error("API_URL not set in environment variables.");
    return;
  }
  https
    .get(url, (res) => {
      if (res.statusCode === 200)
        console.log("GET request sent successfully");
      else console.log("GET request failed", res.statusCode);
    })
    .on("error", (e) =>
      console.error("Error while sending request", e)
    );
});

export default job;
