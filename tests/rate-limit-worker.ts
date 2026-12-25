import { isRateLimited } from "../src/lib/contact";

async function main(): Promise<void> {
  const ip = process.argv[2] ?? "203.0.113.10";
  const count = Number(process.argv[3] ?? "1");
  const nowArg = process.argv[4];
  const now = nowArg ? Number(nowArg) : Date.now();
  const results: boolean[] = [];

  for (let remaining = count; remaining > 0; remaining -= 1) {
    results.push(await isRateLimited(ip, now));
  }

  process.stdout.write(JSON.stringify(results));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
