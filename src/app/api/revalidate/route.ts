import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const revalidateBodySchema = z.object({
    tags: z.array(z.string().min(1)).min(1),
});

export async function POST(request: NextRequest) {
    const secret = request.headers.get("x-revalidate-secret");
    const expectedSecret = process.env.REVALIDATE_SECRET;

    if (!expectedSecret || secret !== expectedSecret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = revalidateBodySchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid tags payload" },
            { status: 400 }
        );
    }

    for (const tag of parsed.data.tags) {
        revalidateTag(tag, "max");
    }

    return NextResponse.json({
        revalidated: true,
        tags: parsed.data.tags,
        timestamp: Date.now(),
    });
}