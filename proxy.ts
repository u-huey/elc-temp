import { proxy as sharedProxy } from "@/shared/proxy";
import { captureAttribution } from "@/shared/lib/attribution-capture";
import { ROUTE_HEADER, badEncoding, routeWithNote } from "@/shared/lib/routing/route";
import { NextResponse, type NextRequest } from "next/server";

// Files: the router looks at them (a row must never hide one), nothing after it does.
const FILE = /^\/favicon\.ico|\.(?:svg|png|jpg|jpeg|gif|webp)$/;

function decodes(pathname: string) {
  try {
    // A NUL byte decodes fine, but Go refuses it as a slug and the [slug] page answers 500.
    return !decodeURIComponent(pathname).includes("\0");
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  // Log only unless ROUTING=enforce: nginx still answers the redirects and the 410s.
  const { response: routed, note } = routeWithNote(request);
  if (routed) return routed;
  const response = await afterRouter(request, note);
  // Let through under enforce: whatever Next answers (page, API, 404, login redirect) says what the router decided.
  // The header is only a label: if it cannot be set, the answer goes on without it.
  try {
    if (note && !response.headers.has(ROUTE_HEADER)) response.headers.set(ROUTE_HEADER, note);
  } catch (error) {
    console.error("[routing] cannot set x-elc-route:", error);
  }
  return response;
}

async function afterRouter(request: NextRequest, note: string | null): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // A path like /%E0%A4%A cannot be decoded. Next answers it with a 500 (elc-temp#80): it picks 400,
  // then finds no page to render a 400 with in an App Router build. Answer it here, as nginx does.
  if (!decodes(pathname)) {
    return new NextResponse("400 Bad Request: the path is not valid percent-encoded UTF-8", {
      status: 400,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
        ...(note ? { [ROUTE_HEADER]: badEncoding(note) } : {}),
      },
    });
  }

  if (FILE.test(pathname)) return NextResponse.next();

  const response = await sharedProxy(request);
  captureAttribution(request, response);
  return response;
}

export const config = {
  matcher: [
    // Skipped by folder, never by extension: a path ending like a file may still be a row of `urls`.
    // api/inquiries/files is excluded: a proxied body is buffered and truncated at 10 MB, and customer
    // files go up to 15 MB. The route does its own checks and elc-go enforces the limits.
    "/((?!_next/|images/|logo/|brands/|fonts/|api/inquiries/files).*)",
  ],
};
