import { NextResponse, type NextRequest } from "next/server";
import { getGiftById } from "@/data/gifts";
import { getGiftProvider, isLiveProductsEnabled } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/products?id=<gift id>
 *
 * Only used when the Amazon Creators API is switched on. The browser never sees API keys:
 * this route asks the provider on the server, which caches results and falls back to the
 * plain Amazon link if Amazon fails.
 */
export async function GET(request: NextRequest) {
  if (!isLiveProductsEnabled()) {
    return NextResponse.json({ error: "Live product data is turned off." }, { status: 404 });
  }

  const id = request.nextUrl.searchParams.get("id") ?? "";
  const gift = id.length <= 80 ? getGiftById(id) : undefined;
  if (!gift) {
    return NextResponse.json({ error: "Unknown gift." }, { status: 400 });
  }

  try {
    const [offer] = await getGiftProvider().getProducts([gift]);
    return NextResponse.json(
      { offer },
      { headers: { "Cache-Control": "private, max-age=300" } },
    );
  } catch {
    return NextResponse.json({ error: "Product details are unavailable right now." }, { status: 502 });
  }
}
