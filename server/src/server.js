import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.port, () =>
  console.log(
    `Manara server running on \x1b[32;1mhttp://localhost:${env.port}\x1b[0m`,
  ),
);
