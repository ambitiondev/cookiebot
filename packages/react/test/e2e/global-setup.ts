import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const getPath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Build the packages, and then the apps that use them */
export default async function setup() {
  const build = ["-p", "tsconfig.build.json"];
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NODE_ENV: "production" };

  await run("npx", ["tsc", ...build], { cwd: getPath("../../../common") });
  await run("npm", ["run", "build"], { cwd: getPath("../..") });
  await Promise.all([
    run("npx", ["next", "build"], { cwd: getPath("./fixtures/next"), env }),
    run("npx", ["vite", "build"], { cwd: getPath("./fixtures/start"), env }),
  ]);
}
