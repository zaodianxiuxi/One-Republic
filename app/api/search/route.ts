import { ok } from "@/lib/api-response";
import { globalSearch } from "@/services/search.service";

export async function GET(request: Request) {
  return ok(await globalSearch(new URL(request.url).searchParams));
}
