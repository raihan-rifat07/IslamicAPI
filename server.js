"use strict";

const app  = require("./src/app");
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`IslamicAPI  →  http://localhost:${PORT}`);
  console.log(`Docs        →  http://localhost:${PORT}/api/v1`);
});
