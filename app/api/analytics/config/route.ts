import { NextResponse } from "next/server";

// Public, unauthenticated by design: these are client-side tag IDs that end up
// in the browser anyway. Served at runtime so IDs can be changed in the
// droplet's .env without rebuilding the image (.env is not in the build context).
export const dynamic = "force-dynamic";

// Only well-formed IDs are returned, since they are interpolated into inline scripts.
const read = (name: string, pattern: RegExp) => {
  const v = process.env[name]?.trim() || "";
  return pattern.test(v) ? v : "";
};

export async function GET() {
  return NextResponse.json(
    {
      gtmId: read("GTM_CONTAINER_ID", /^GTM-[A-Z0-9]+$/),
      linkedinPartnerId: read("LINKEDIN_PARTNER_ID", /^\d+$/),
      linkedinConversionId: read("LINKEDIN_CONVERSION_ID", /^\d+$/),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
