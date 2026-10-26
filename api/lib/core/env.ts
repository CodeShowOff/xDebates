import "dotenv/config";

function required(name: string, devFallback = ""): string {
  const value = process.env[name]?.trim();
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value || devFallback;
}

export const env = {
  appId: required("APP_ID", "xdebates-local"),
  appSecret: required("APP_SECRET", "xdebates-dev-jwt-secret-change-in-prod"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),
  databaseReadUrl: process.env.DATABASE_READ_URL?.trim() ?? "",
  databasePoolSize: Number(process.env.DATABASE_POOL_SIZE || 20),
  databaseReadPoolSize: Number(process.env.DATABASE_READ_POOL_SIZE || 30),
};
