const https = require("https");

const url = "https://vegapast-backend.vercel.app/api/doctors";
https
  .get(url, (res) => {
    let data = "";
    res.on("data", (chunk) => (data += chunk));
    res.on("end", () => {
      console.log("STATUS:", res.statusCode);
      try {
        const json = JSON.parse(data);
        console.log("SUCCESS:", json.success);
        console.log("COUNT:", json.count);
        console.log("DATA LENGTH:", json.data ? json.data.length : null);
        console.log("DOCTORS LENGTH:", json.doctors ? json.doctors.length : null);
        if (json.data && json.data.length > 0) {
          console.log("Sample Doctor 1:", json.data[0].name, json.data[0].rating);
          console.log("Sample Doctor 2:", json.data[1].name, json.data[1].rating);
        }
      } catch (e) {
        console.log("RESPONSE BODY:", data.slice(0, 300));
      }
    });
  })
  .on("error", (e) => console.log("ERROR:", e.message));
