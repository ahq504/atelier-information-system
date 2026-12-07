import { existsSync } from "node:fs";

if (process.env.HUSKY === "0") {
  console.log("Husky is disabled for this run.");
} else if (!existsSync(new URL("../.git", import.meta.url))) {
  console.log("Husky skipped: frontend is part of the combined repository.");
} else {
  const { default: husky } = await import("husky");
  const message = husky();
  if (message) {
    console.error(message);
    process.exitCode = 1;
  }
}
