import "dotenv/config";

/** Read a required environment variable. The value is never logged. */
export function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value || value.startsWith("your_")) {
    console.error(`Missing ${name}. Copy .env.example to .env and set it.`);
    process.exit(1);
  }
  return value;
}
