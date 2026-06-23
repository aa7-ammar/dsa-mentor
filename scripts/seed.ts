/* ----------------------------------------------------------------------------
 *  Standalone database seeder  —  run with:  npm run seed
 *
 *  Creates (or reuses) a demo user and loads the realistic sample problem set,
 *  so you can log in and see a fully-populated dashboard immediately.
 *
 *  It reads MONGODB_URI from `.env.local` (falling back to `.env`) with a tiny
 *  built-in parser, so there are no extra runtime dependencies. The script is
 *  intentionally self-contained: it talks to MongoDB directly via Mongoose
 *  rather than importing the app's server-only modules.
 * -------------------------------------------------------------------------- */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";
import { sampleProblems } from "../src/lib/sample-data";

/** Load KEY=value pairs from a dotenv-style file without pulling in `dotenv`. */
function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      const txt = readFileSync(resolve(process.cwd(), file), "utf8");
      for (const line of txt.split("\n")) {
        const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
        if (!m || line.trim().startsWith("#")) continue;
        const key = m[1];
        let val = m[2].trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!(key in process.env)) process.env[key] = val;
      }
    } catch {
      /* file may not exist — that's fine */
    }
  }
}

const DEMO_EMAIL = process.env.SEED_EMAIL || "demo@dsamentor.dev";
const DEMO_PASSWORD = process.env.SEED_PASSWORD || "demo12345";
const DEMO_NAME = process.env.SEED_NAME || "Demo Learner";

async function main() {
  loadEnv();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("✗ MONGODB_URI is not set. Add it to .env.local first (see .env.example).");
    process.exit(1);
  }

  await mongoose.connect(uri);

  // Permissive schemas (model names match the app, so collections line up).
  const User =
    mongoose.models.User ||
    mongoose.model("User", new Schema({}, { strict: false, timestamps: true }));
  const Problem =
    mongoose.models.Problem ||
    mongoose.model("Problem", new Schema({}, { strict: false, timestamps: true }));

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
    });
    console.log(`✓ Created demo user  ${DEMO_EMAIL}  (password: ${DEMO_PASSWORD})`);
  } else {
    console.log(`• Demo user already exists: ${DEMO_EMAIL}`);
  }

  const existing = await Problem.countDocuments({ userId: user._id });
  if (existing > 0) {
    console.log(`• User already has ${existing} problems — skipping insert.`);
  } else {
    const docs = sampleProblems().map((p) => ({
      ...p,
      userId: user._id,
      solvedAt: p.solvedAt ? new Date(p.solvedAt) : undefined,
    }));
    await Problem.insertMany(docs);
    console.log(`✓ Inserted ${docs.length} sample problems.`);
  }

  await mongoose.disconnect();
  console.log("Done. Log in with the credentials above to explore the dashboard.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
