import mongoose from "mongoose";

/* ----------------------------------------------------------------------------
 *  In a serverless environment (Vercel) every request can spin up a fresh
 *  function instance. Without caching we'd open a new DB connection on every
 *  invocation and quickly exhaust the connection pool. We stash the connection
 *  promise on the Node global so it survives hot reloads and warm invocations.
 * -------------------------------------------------------------------------- */

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongoose ?? { conn: null, promise: null };
global._mongoose = cached;

export async function dbConnect(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Add it to your environment (.env.local) — see .env.example."
    );
  }
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
