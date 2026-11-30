import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RetroContainer } from "@/components/RetroContainer";
import { BlockRenderer } from "@/components/BlockRenderer";
import { PostHeader } from "@/components/PostHeader";
import { PostNav, PostNavItem } from "@/components/PostNav";
import type { Post } from "@/types";
import { getActivePost, getActivePosts, getPostExcerpt } from "@/lib/data";

// Only published posts get a page; drafts/tests (active: false) now return 404.
export const dynamicParams = false;

export function generateStaticParams() {
    return getActivePosts().map((post) => ({
        id: post.slug || post.id, // The param is named 'id' in the folder structure
    }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const post = getActivePost(id);
    if (!post) return {};

    const description = getPostExcerpt(post) || `${post.category ?? "Proyecto"} — Tomás Beguan`;
    const image = post.thumbnail && !post.thumbnail.startsWith("http") ? post.thumbnail : undefined;
    const url = `/portfolio/${post.slug || post.id}`;

    return {
        title: post.title,
        description,
        alternates: { canonical: url },
        openGraph: {
            type: "article",
            title: post.title,
            description,
            url,
            publishedTime: post.date,
            images: image ? [{ url: image }] : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title: post.title,
            description,
            images: image ? [image] : undefined,
        },
    };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params; // 'id' here will contain the slug from the URL
    const post = getActivePost(id);

    if (!post) {
        notFound();
    }

    // Previous / next project, in the same order as the home grid
    const all = getActivePosts();
    const index = all.findIndex((p) => p.id === post.id);
    const toNav = (p?: Post): PostNavItem | undefined => p && {
        title: p.title,
        title_en: p.title_en,
        href: `/portfolio/${p.slug || p.id}`,
        thumbnail: p.thumbnail && !p.thumbnail.toLowerCase().endsWith('.gif') ? p.thumbnail : undefined,
        bg: p.cardBackgroundColor || p.backgroundColor,
    };
    const prev = toNav(index > 0 ? all[index - 1] : undefined);
    const next = toNav(index >= 0 && index < all.length - 1 ? all[index + 1] : undefined);

    return (
        <main className="w-full min-h-screen md:fixed md:inset-0 md:h-full md:overflow-hidden flex flex-col items-center justify-start p-0 md:p-4 md:pt-3">
            <RetroContainer
                title={post.title}
                title_en={post.title_en}
                backgroundColor={post.backgroundColor}
                backgroundImage={post.backgroundImage}
                backgroundMode={post.backgroundMode}
                backgroundOpacity={post.backgroundOpacity}
                backgroundSize={post.backgroundSize}
                backgroundBlendMode={post.backgroundBlendMode}
                className="md:mt-8 md:mb-3"
                fullBleedOnMobile
            >
                <div className="flex flex-col min-h-full max-w-[900px] mx-auto w-full md:px-2">
                    {!post.hideHeader && <PostHeader post={post} textColor={post.textColor} />}
                    <div className="flex-1">
                        <BlockRenderer blocks={post.blocks} textColor={post.textColor} />
                    </div>
                    <PostNav prev={prev} next={next} textColor={post.textColor} />
                </div>
            </RetroContainer>
        </main>
    );
}
