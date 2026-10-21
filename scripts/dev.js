import { spawn } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const children = [
  ["API", ["run", "dev", "--workspace", "backend"]],
  ["WEB", ["run", "dev", "--workspace", "frontend"]],
].map(([label, args]) => {
  const child = spawn(npm, args, { stdio: ["inherit", "pipe", "pipe"], shell: process.platform === "win32" });
  for (const stream of ["stdout", "stderr"]) {
    child[stream]?.on("data", (chunk) => process[stream].write(`[${label}] ${chunk}`));
  }
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[${label}] stopped with code ${code}`);
      for (const running of children) running.kill();
      process.exitCode = code;
    }
  });
  return child;
});

function stop() { for (const child of children) child.kill(); }
process.on("SIGINT", stop);
process.on("SIGTERM", stop);


