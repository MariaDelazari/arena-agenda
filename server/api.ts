import type { User } from "../lib/types";
import { AppError, ensure } from "../domain/errors";
import {
  authState,
  changePassword,
  guardWrite,
  login,
  logout,
  register,
  requireAdmin,
  requireUser,
} from "./auth";
import * as schemas from "./contracts";
import { all, one, type Database } from "./db";
import {
  availability,
  cancelEntry,
  createEntry,
  editEntry,
  entryHistory,
  getEntry,
  listEntries,
} from "./entries";
import {
  deleteException,
  deleteGym,
  getExceptions,
  getGym,
  getHours,
  listGyms,
  saveException,
  saveGym,
  saveHours,
} from "./gyms";
import { errorResponse, jsonBody } from "./http";
import { listUsers, updateProfile, updateUser } from "./users";

type Context = {
  db: Database;
  request: Request;
  now: number;
  url: URL;
  method: string;
  resource: string;
  id: string;
  action: string;
  subId: string;
};
const ok = (data: unknown, status = 200, cookie?: string) =>
  Response.json(
    { data },
    { status, headers: cookie ? { "Set-Cookie": cookie } : undefined },
  );
async function authRoute(context: Context): Promise<Response | undefined> {
  const { db, request, now, method, id } = context;

  if (id === "me" && method === "GET")
    return ok(await authState(db, request, now));
  if (id === "register" && method === "POST") {
    const result = await register(
      db,
      request,
      schemas.registerSchema.parse(await jsonBody(request)),
      now,
    );
    return ok(result.user, 201, result.cookie);
  }
  if (id === "login" && method === "POST") {
    const result = await login(
      db,
      request,
      schemas.loginSchema.parse(await jsonBody(request)),
      now,
    );
    return ok(result.user, 200, result.cookie);
  }
  if (id === "logout" && method === "POST")
    return ok({ loggedOut: true }, 200, await logout(db, request));
  if (id === "password" && method === "POST") {
    await changePassword(
      db,
      await requireUser(db, request, now),
      schemas.passwordSchema.parse(await jsonBody(request)),
      now,
    );
    return ok({ changed: true }, 200, await logout(db, request));
  }
}

async function gymsRoute(
  context: Context,
  user: User,
): Promise<Response | undefined> {
  const { db, request, now, url, method, id, action, subId } = context;

  if (!id && method === "GET")
    return ok(
      await listGyms(
        db,
        user,
        (url.searchParams.get("q") ?? "").slice(0, 120),
        url.searchParams.get("active") ?? "",
      ),
    );
  if (!id && method === "POST")
    return ok(
      await saveGym(
        db,
        user,
        schemas.gymSchema.parse(await jsonBody(request)),
        now,
      ),
      201,
    );
  if (id && !action) {
    if (method === "GET") return ok(await getGym(db, id));
    if (method === "PATCH")
      return ok(
        await saveGym(
          db,
          user,
          schemas.gymPatchSchema.parse(await jsonBody(request)),
          now,
          id,
        ),
      );
    if (method === "DELETE") {
      await deleteGym(
        db,
        user,
        id,
        schemas.versionSchema.parse(await jsonBody(request)).version,
        now,
      );
      return ok({ deleted: true });
    }
  }
  if (id && action === "hours") {
    if (method === "GET")
      return ok({
        gym: await getGym(db, id),
        hours: await getHours(db, id),
        exceptions: await getExceptions(db, id),
      });
    if (method === "PUT") {
      const data = schemas.hoursSchema.parse(await jsonBody(request));
      return ok(await saveHours(db, user, id, data.version, data.hours, now));
    }
  }
  if (id && action === "exceptions") {
    if (method === "PUT")
      return ok(
        await saveException(
          db,
          user,
          id,
          schemas.exceptionSchema.parse(await jsonBody(request)),
          now,
        ),
      );
    if (method === "DELETE" && subId)
      return ok(
        await deleteException(
          db,
          user,
          id,
          subId,
          schemas.versionSchema.parse(await jsonBody(request)).version,
          now,
        ),
      );
  }
  if (id && action === "availability" && method === "GET")
    return ok(
      await availability(
        db,
        user,
        id,
        url.searchParams.get("date") ?? "",
        Number(url.searchParams.get("duration")),
        now,
        url.searchParams.get("excludeId") ?? undefined,
      ),
    );
}

async function entriesRoute(
  context: Context,
  user: User,
): Promise<Response | undefined> {
  const { db, request, now, url, method, resource, id, action } = context;

  const kind = resource === "blocks" ? "BLOCK" : "BOOKING";
  if (kind === "BLOCK") requireAdmin(user);
  if (!id && method === "GET") {
    const params = new URLSearchParams(url.searchParams);
    params.set("kind", kind);
    return ok(await listEntries(db, user, params, now));
  }
  if (!id && method === "POST")
    return ok(
      await createEntry(
        db,
        user,
        kind === "BLOCK"
          ? schemas.blockSchema.parse(await jsonBody(request))
          : schemas.bookingSchema.parse(await jsonBody(request)),
        kind,
        now,
      ),
      201,
    );
  if (id) {
    const entry = await getEntry(db, user, id, now);
    ensure(entry.kind === kind, "NOT_FOUND", "Registro não encontrado.", 404);
    if (action === "history" && method === "GET")
      return ok(await entryHistory(db, user, id, now));
    if (action === "cancel" && method === "POST")
      return ok(
        await cancelEntry(
          db,
          user,
          id,
          schemas.versionSchema.parse(await jsonBody(request)).version,
          now,
        ),
      );
    if (!action && method === "GET") return ok(entry);
    if (!action && method === "PATCH")
      return ok(
        await editEntry(
          db,
          user,
          id,
          kind === "BLOCK"
            ? schemas.blockPatchSchema.parse(await jsonBody(request))
            : schemas.entryPatchSchema.parse(await jsonBody(request)),
          now,
        ),
      );
  }
}

async function managementRoute(
  context: Context,
  user: User,
): Promise<Response | undefined> {
  const { db, request, now, url, method, resource, id } = context;
  if (resource === "profile" && method === "PATCH")
    return ok(
      await updateProfile(
        db,
        user,
        schemas.profileSchema.parse(await jsonBody(request)),
        now,
      ),
    );
  if (resource === "users") {
    if (!id && method === "GET")
      return ok(
        await listUsers(
          db,
          user,
          (url.searchParams.get("q") ?? "").slice(0, 120),
        ),
      );
    if (id && method === "PATCH")
      return ok(
        await updateUser(
          db,
          user,
          id,
          schemas.userPatchSchema.parse(await jsonBody(request)),
          now,
        ),
      );
  }
  if (resource === "overview" && method === "GET") {
    requireAdmin(user);
    const epoch = Math.floor(now / 1000);
    const counts = await one(
      db,
      "SELECT (SELECT COUNT(*) FROM gyms WHERE active=1) AS gyms,(SELECT COUNT(*) FROM users WHERE active=1) AS users,(SELECT COUNT(*) FROM entries WHERE kind='BOOKING' AND status='CONFIRMED' AND end_epoch>?) AS bookings,(SELECT COUNT(*) FROM entries WHERE kind='BLOCK' AND status='CONFIRMED' AND end_epoch>?) AS blocks",
      [epoch, epoch],
    );
    const recent = await all(
      db,
      "SELECT a.action,a.entity_type,a.created_at,u.name AS actor_name FROM audit_events a JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT 8",
    );
    return ok({ counts, recent });
  }
}
async function dispatch(
  db: Database,
  request: Request,
  now: number,
): Promise<Response> {
  const url = new URL(request.url);
  const [resource, id, action, subId] = url.pathname
    .replace(/^\/api\/?/, "")
    .split("/");
  const method = request.method;
  if (method !== "GET") guardWrite(request);
  const context = {
    db,
    request,
    now,
    url,
    method,
    resource,
    id,
    action,
    subId,
  };
  if (resource === "auth") {
    const result = await authRoute(context);
    if (result) return result;
  }
  const user = await requireUser(db, request, now);
  const result =
    resource === "gyms"
      ? await gymsRoute(context, user)
      : resource === "bookings" || resource === "blocks"
        ? await entriesRoute(context, user)
        : await managementRoute(context, user);
  if (result) return result;
  throw new AppError("NOT_FOUND", "Endpoint não encontrado.", 404);
}
export async function handleApi(
  db: Database,
  request: Request,
  now = Date.now(),
): Promise<Response> {
  let response: Response;
  try {
    response = await dispatch(db, request, now);
  } catch (error) {
    response = errorResponse(error);
  }
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}
