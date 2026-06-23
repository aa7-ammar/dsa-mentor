import { cookies } from "next/headers";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import {
  verifyPassword,
  signSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { fail, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return fail("Email and password are required.");

    await dbConnect();

    const user = await User.findOne({ email: String(email).toLowerCase() });
    // Same generic message whether the email or password is wrong (no enumeration).
    if (!user) return fail("Invalid email or password.", 401);

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return fail("Invalid email or password.", 401);

    const publicUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
    const token = await signSession(publicUser);
    cookies().set(SESSION_COOKIE, token, sessionCookieOptions());

    return ok({ user: publicUser });
  } catch (err) {
    return fail((err as Error).message || "Login failed.", 500);
  }
}
