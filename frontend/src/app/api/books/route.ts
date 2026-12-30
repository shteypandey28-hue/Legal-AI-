import { books } from "@/lib/books";
const maximum = 25 * 1024 * 1024;
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  const book = books.find((b) => b.id === id);
  if (!book) return new Response(null, { status: 404 });
  try {
    const source = await fetch(book.url, {
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!source.ok || !source.body || Number(source.headers.get("content-length")) > maximum)
      throw new Error();
    const reader = source.body.getReader();
    const parts: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maximum) {
        await reader.cancel();
        throw new Error();
      }
      parts.push(value.slice());
    }
    const pdf = new Blob(parts, { type: "application/pdf" });
    if ((await pdf.slice(0, 5).text()) !== "%PDF-" || !(await pdf.slice(-1024).text()).includes("%%EOF"))
      throw new Error();
    return new Response(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="' + book.id + '.pdf"',
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
