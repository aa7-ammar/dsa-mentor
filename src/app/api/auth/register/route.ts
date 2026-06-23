import { cookies } from "next/headers";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import {
  hashPassword,
  signSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { fail, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return fail("Name, email and password are required.");
    }
    if (typeof password !== "string" || password.length < 6) {
      return fail("Password must be at least 6 characters.");
    }

    await dbConnect();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return fail("An account with that email already exists.", 409);

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
    });

    const publicUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
    const token = await signSession(publicUser);
    cookies().set(SESSION_COOKIE, token, sessionCookieOptions());

    return ok({ user: publicUser }, 201);
  } catch (err) {
    return fail((err as Error).message || "Registration failed.", 500);
  }
}
