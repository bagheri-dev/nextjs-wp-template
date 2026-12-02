"use server";

import {
    commentSchema,
    type CommentFormValues,
} from "@/lib/schemas/comment";

export interface BlogCommentItem {
    id: number;
    authorName: string;
    date: string;
    contentHtml: string;
}

export interface CommentActionState {
    status: "idle" | "success" | "error";
    message: string;
}

interface WpCommentRaw {
    id: number;
    author_name: string;
    date: string;
    content: {
        rendered: string;
    };
}

function formatPersianDate(dateString: string): string {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(date);
}

export async function getPostComments(
    postId: number
): Promise<BlogCommentItem[]> {
    const wpUrl = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    if (!wpUrl) return [];

    try {
        const response = await fetch(
            `${wpUrl}/wp-json/wp/v2/comments?post=${postId}&status=approve&per_page=50&order=desc`,
            {
                next: {
                    tags: ["comments", `comments-${postId}`],
                    revalidate: 300,
                },
                signal: AbortSignal.timeout(10000),
            }
        );

        if (!response.ok) return [];

        const data = (await response.json()) as WpCommentRaw[];
        return data.map((item) => ({
            id: item.id,
            authorName: item.author_name,
            date: formatPersianDate(item.date),
            contentHtml: item.content.rendered,
        }));
    } catch {
        return [];
    }
}

export async function submitBlogComment(
    values: CommentFormValues
): Promise<CommentActionState> {
    const parsed = commentSchema.safeParse(values);

    if (!parsed.success) {
        return {
            status: "error",
            message:
                parsed.error.issues[0]?.message || "اطلاعات واردشده نامعتبر است.",
        };
    }

    const wpUrl = process.env.WORDPRESS_URL?.replace(/\/+$/, "");
    if (!wpUrl) {
        return {
            status: "error",
            message: "خطا در پیکربندی سرور.",
        };
    }

    try {
        const response = await fetch(`${wpUrl}/wp-json/wp/v2/comments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                post: parsed.data.postId,
                author_name: parsed.data.authorName,
                author_email: parsed.data.authorEmail,
                content: parsed.data.content,
            }),
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            return {
                status: "error",
                message:
                    data?.message ||
                    "ثبت دیدگاه با خطا مواجه شد. لطفاً دوباره تلاش کنید.",
            };
        }

        return {
            status: "success",
            message:
                "دیدگاه شما با موفقیت ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.",
        };
    } catch {
        return {
            status: "error",
            message: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
        };
    }
}