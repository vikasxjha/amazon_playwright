import * as dotenv from "dotenv";
import * as path from "path";

/**
 * Environment configuration interface
 */
export interface EnvironmentConfig {
  BASE_URL: string;
  ENV: "dev" | "qa" | "staging" | "prod";
  HEADLESS: boolean;
  BROWSER: string;
  DEFAULT_TIMEOUT: number;
  EXPECT_TIMEOUT: number;
  RETRY_COUNT: number;
  WORKERS: number;
}

/**
 * Load environment-specific configuration.
 * Priority: process.env > .env.<ENV> > .env
 */
export function loadEnvConfig(): EnvironmentConfig {
  const env = process.env.ENV || "dev";

  // Load base .env first, then environment-specific override
  dotenv.config({ path: path.resolve(process.cwd(), ".env") });
  dotenv.config({
    path: path.resolve(process.cwd(), `.env.${env}`),
    override: true,
  });

  return {
    BASE_URL: process.env.BASE_URL || "https://www.amazon.in",
    ENV: (process.env.ENV as EnvironmentConfig["ENV"]) || "dev",
    HEADLESS: process.env.HEADLESS === "true",
    BROWSER: process.env.BROWSER || "chromium",
    DEFAULT_TIMEOUT: parseInt(process.env.DEFAULT_TIMEOUT || "30000", 10),
    EXPECT_TIMEOUT: parseInt(process.env.EXPECT_TIMEOUT || "10000", 10),
    RETRY_COUNT: parseInt(process.env.RETRY_COUNT || "0", 10),
    WORKERS: parseInt(process.env.WORKERS || "4", 10),
  };
}

/** Singleton config instance */
export const envConfig = loadEnvConfig();
