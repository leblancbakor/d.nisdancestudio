import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = { _type?: string; _id?: string };

/**
 * Sanity publish webhook. In sanity.io/manage → API → Webhooks:
 *   URL:        https://<domain>/api/revalidate
 *   Trigger on: create, update, delete   Filter: (leave empty)
 *   Projection: {_type, _id}             Secret: SANITY_REVALIDATE_SECRET
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });
  }

  try {
    // `true`: wait until the change is queryable before revalidating.
    const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret, true);
    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }
    if (!body?._type) {
      return NextResponse.json({ message: "Missing _type" }, { status: 400 });
    }

    // Page singletons are tagged by _id (= _type for singletons).
    const tags = new Set([body._type, body._id].filter((t): t is string => !!t && !t.startsWith("drafts.")));
    // Expire now so the next visitor gets fresh content, not a stale render.
    tags.forEach((tag) => revalidateTag(tag, { expire: 0 }));

    return NextResponse.json({ revalidated: [...tags] });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Error revalidating" }, { status: 500 });
  }
}
