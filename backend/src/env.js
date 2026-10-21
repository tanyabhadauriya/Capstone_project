const dotenv = require("dotenv");
const path = require("node:path");
const here = __dirname;
dotenv.config({ path: path.resolve(here, "../../.env") });
