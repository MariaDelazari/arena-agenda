import { getDatabase } from "../../../db/index";
import { handleApi } from "../../../server/api";
export const dynamic = "force-dynamic";
async function handle(request: Request): Promise<Response> {
  return handleApi(await getDatabase(), request);
}
export {
  handle as GET,
  handle as POST,
  handle as PATCH,
  handle as PUT,
  handle as DELETE,
};
