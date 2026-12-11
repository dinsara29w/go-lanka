import { readFile } from "node:fs/promises";

import { parseCurrency } from "@/lib/currency";
import { parseQuotationSource, renderQuotationPdf } from "@/server/ai/quotation-pdf";
import { getPublicPool } from "@/server/db/pools";
import { hashToken } from "@/server/security/request";
import { privateDocumentPath } from "@/server/storage/local";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!token || token.length < 20 || token.length > 200) {
    return new Response("Not found", { status: 404 });
  }

  const result = await getPublicPool().query<{ file_path: string; source: unknown }>(
    "SELECT file_path, source FROM get_tour_document($1::text)",
    [hashToken(token)],
  );
  const row = result.rows[0];
  if (!row) return new Response("Not found", { status: 404 });

  const headers = {
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="go-lanka-quotation.pdf"',
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  // The PDF follows the site currency: if the traveller switched currency after the quotation
  // was made, draw it again in the one they are looking at now.
  const requested = parseCurrency(new URL(request.url).searchParams.get("currency"));
  const source = parseQuotationSource(row.source);
  if (requested && source && requested !== source.currency) {
    try {
      const pdf = await renderQuotationPdf(source, requested);
      return new Response(new Uint8Array(pdf), { headers });
    } catch {
      // Fall through to the stored file rather than failing the download.
    }
  }

  const resolved = privateDocumentPath(row.file_path);
  if (!resolved) return new Response("Not found", { status: 404 });

  try {
    const file = await readFile(resolved);
    return new Response(new Uint8Array(file), {
      headers,
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
