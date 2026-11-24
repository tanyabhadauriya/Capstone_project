require("./env.js");
const app = require("./app.js");
const { ensureRuntime } = require("./runtime.js");

async function start() {
  await ensureRuntime();
  console.log("Connected to MongoDB.");
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`FoodShare API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error(`FoodShare API could not start: ${error.message}`);
  process.exitCode = 1;
});
