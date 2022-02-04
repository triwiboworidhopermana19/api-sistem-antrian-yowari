export interface EnvironmentVariables {
  NODE_ENV: string;
  DATABASE_URL: string;
  PORT: number;
  JWT_SECRET: string;
  JWT_EXP: number;
  REFRESH_TOKEN_SECRET: string;
  REFRESH_TOKEN_EXP: number;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_USERNAME: string;
  REDIS_PASSWORD: string;
  REDIS_DATABASE: number;
  COOKIE_SECRET: string;
  COOKIE_MAX_AGE: number;
  CACHE_TTL: number;
  CACHE_MAX: number;
}
