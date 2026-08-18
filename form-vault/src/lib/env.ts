/**
 * Env vars are read lazily (inside the functions that need them), never at
 * module load time — `next build` traces route handler modules without
 * executing them, but a top-level `process.env` read+parse would still run
 * on import and break builds in environments where secrets aren't set yet
 * (e.g. CI, or before the developer has filled in .env).
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. See .env.example.`
    );
  }
  return value;
}

export function optionalEnv(name: string): string | undefined {
  return process.env[name] || undefined;
}

export function isDemoModeEnabled(): boolean {
  return process.env.DEMO_MODE_ENABLED === "true";
}
