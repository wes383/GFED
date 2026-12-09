import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

/** Shared Redis client; null when Upstash is not configured (e.g. local dev). */
export const redis = url && token ? new Redis({ url, token }) : null;
