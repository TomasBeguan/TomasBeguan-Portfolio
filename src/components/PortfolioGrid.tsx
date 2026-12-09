"use client";

import { Post } from "@/types";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { ImageWithLoader } from "./ImageWithLoader";
import { useLanguage } from "@/context/LanguageContext";

import { Component, ReactNode, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";

// three.js is loaded on demand, after the rest of the grid, only if a card uses a 3D thumbnail
const Thumbnail3DViewer = dynamic(() => import("./Thumbnail3DViewer").then((m) => m.Thumbnail3DViewer), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center">
            <Loader2 className="animate-spin text-gray-400" size={24} />
        </div>
    ),
});


// If a 3D thumbnail fails (model or lighting file can't load), only that card shows a fallback
class ThumbnailErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    componentDidCatch(error: unknown) {
        console.error("3D thumbnail failed:", error);
    }
    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}

interface PortfolioGridProps {
    posts: Post[];
}

export const PortfolioGrid = ({ posts }: PortfolioGridProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { language, t } = useLanguage();
    const [activeCategory, setActiveCategory] = useState<string | null>(null); // null = all

    const getTitle = (post: Post) => (language === 'en' && post.title_en) ? post.title_en : post.title;
    const getCategory = (post: Post) => (language === 'en' && post.category_en) ? post.category_en : post.category;

    // Tabs: one per category used by the posts, most used first
    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        posts.forEach((post) => {
            const cat = post.category; // filter by the canonical (Spanish) value so both languages match
            if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
        });
        return [...counts.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([value, count]) => {
                const sample = posts.find((p) => p.category === value);
                return { value, count, label: sample ? (getCategory(sample) || value) : value };
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [posts, language]);

    const visiblePosts = activeCategory ? posts.filter((p) => p.category === activeCategory) : posts;

    const tabs = [{ value: null as string | null, label: t("all"), count: posts.length }, ...categories];

    return (
        <div ref={containerRef} className="relative">
            {/* Category tabs */}
            {categories.length > 1 && (
                <div className="sticky top-8 md:top-0 z-20 bg-[#f7f7f7] dark:bg-retro-dark-blue border-b-2 border-black dark:border-white px-2 sm:px-6 pt-3">
                    <div role="tablist" aria-label={t("filter_by_category")} className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {tabs.map((tab) => {
                            const selected = activeCategory === tab.value;
                            return (
                                <button
                                    key={tab.value ?? "all"}
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setActiveCategory(tab.value)}
                                    className={`shrink-0 font-chicago text-xs sm:text-sm px-3 sm:px-4 py-2 sm:py-2.5 border-2 border-b-0 border-black dark:border-white transition-colors ${selected
                                        ? "bg-black text-white dark:bg-white dark:text-black"
                                        : "bg-white text-black hover:bg-gray-100 dark:bg-retro-dark-blue dark:text-white"
                                        }`}
                                >
                                    {tab.label} <span className={selected ? "opacity-75" : "text-gray-500"}>{tab.count}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 p-2 sm:p-6">
                {visiblePosts.map((post, index) => {
                    const year = post.date.split('-')[0];
                    const title = getTitle(post);
                    const category = getCategory(post);

                    return (
                        <Link key={post.id} href={`/portfolio/${post.slug || post.id}`} className="group">
                            {/* Polaroid: the card colour/background comes from each post's settings */}
                            <div
                                className="border-2 border-black dark:border-white p-2 sm:p-3 pb-3 sm:pb-4 group-hover:shadow-retro group-hover:-translate-y-0.5 dark:group-hover:shadow-[4px_4px_0px_0px_#ffffff] transition-all cursor-pointer h-full flex flex-col relative overflow-hidden"
                                style={{
                                    color: post.cardTextColor || 'var(--card-text, var(--main-color))'
                                }}
                            >
                                {/* Background Layers */}
                                <div
                                    className="absolute inset-0 z-0"
                                    style={{ backgroundColor: post.usePostBackgroundForCard ? (post.backgroundColor || 'var(--card-bg, #f9fafb)') : (post.cardBackgroundColor || 'var(--card-bg, #f9fafb)') }}
                                />
                                {post.usePostBackgroundForCard && post.backgroundImage && (
                                    <div
                                        className="absolute inset-0 z-0 pointer-events-none"
                                        style={{
                                            backgroundImage: `url(${post.backgroundImage})`,
                                            opacity: (post.backgroundOpacity || 100) / 100,
                                            backgroundPosition: 'center',
                                            mixBlendMode: post.backgroundBlendMode as any || 'normal',
                                            backgroundSize: post.backgroundSize || (post.backgroundMode === 'cover' ? 'cover' : post.backgroundMode === 'contain' ? 'contain' : post.backgroundMode === 'stretch' ? '100% 100%' : 'auto'),
                                            backgroundRepeat: post.backgroundMode === 'repeat' ? 'repeat' : 'no-repeat'
                                        }}
                                    />
                                )}

                                {/* Content */}
                                <div className="relative z-10 flex flex-col h-full">
                                    <div
                                        className="aspect-square flex items-center justify-center transition-colors overflow-hidden relative"
                                        style={{ backgroundColor: post.thumbnailModel ? (post.thumbnail3dBackgroundColor || 'transparent') : 'transparent' }}
                                    >
                                        {post.thumbnailModel ? (
                                            <ThumbnailErrorBoundary fallback={<ImageIcon size={48} className="opacity-40" />}>
                                                <Thumbnail3DViewer
                                                    url={post.thumbnailModel}
                                                    className={`relative w-full h-full overflow-hidden `}
                                                />
                                            </ThumbnailErrorBoundary>
                                        ) : post.thumbnail ? (
                                            <ImageWithLoader
                                                src={post.thumbnail}
                                                alt={title}
                                                unoptimized={post.thumbnail.toLowerCase().endsWith('.gif')}
                                                priority={index < 3}
                                                sizes="(max-width: 768px) 50vw, (max-width: 1440px) 33vw, 440px"
                                                className="w-full h-full object-cover"
                                                containerClassName="w-full h-full"
                                            />
                                        ) : (
                                            <ImageIcon size={48} className="text-gray-400 group-hover:text-black dark:text-gray-500 dark:group-hover:text-white" />
                                        )}
                                    </div>

                                    {/* Caption under the photo, like a polaroid */}
                                    <div className="pt-2.5 sm:pt-3 flex flex-col gap-1.5 sm:gap-2 mt-auto">
                                        <h3 className="font-semibold text-[15px] sm:text-lg leading-tight line-clamp-2">{title}</h3>
                                        <div className="flex items-center justify-between gap-2">
                                            {category && (
                                                <span className="font-chicago text-[10px] sm:text-xs border-[1.5px] border-current px-1.5 sm:px-2 py-0.5 truncate">
                                                    {category}
                                                </span>
                                            )}
                                            <span className="text-xs sm:text-sm opacity-80 shrink-0">{year}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};
