"use client";

import { useState } from "react";
import { Block } from "@/types";
import { cn } from "@/lib/utils";
import { ImageModal } from "./ImageModal";
import { ImageWithLoader } from "./ImageWithLoader";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RetroVideoPlayer } from "./RetroVideoPlayer";
import { RetroCarousel } from "./RetroCarousel";

// three.js (~1 MB) is only downloaded when a post actually contains a 3D model
const Model3DViewer = dynamic(() => import("./Model3DViewer").then((m) => m.Model3DViewer), {
    ssr: false,
    loading: () => (
        <div className="w-full aspect-square flex items-center justify-center">
            <Loader2 className="animate-spin text-gray-400" size={32} />
        </div>
    ),
});


/** Black or white, whichever reads better on top of `hex`. */
function readableOn(hex: string) {
    const m = hex.replace("#", "");
    const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m.padEnd(6, "0");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
    return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? "#111111" : "#ffffff";
}

interface BlockRendererProps {
    blocks: Block[];
    textColor?: string;
}

export function BlockRenderer({ blocks, textColor = '#333333' }: BlockRendererProps) {
    const [selectedImage, setSelectedImage] = useState<{ 
        url: string; 
        alt?: string; 
        transparent?: boolean;
        items?: string[];
        itemAlts?: string[];
        currentIndex?: number;
    } | null>(null);
    const { language } = useLanguage();

    // Helper to get localized content
    const getText = (text: string, textEn?: string) => {
        return (language === 'en' && textEn) ? textEn : text;
    };

    const parseRichText = (text: string, linkColor?: string): React.ReactNode[] => {
        let nodes: (string | React.ReactNode)[] = [text];

        const process = (
            currentNodes: (string | React.ReactNode)[],
            regex: RegExp,
            transform: (match: RegExpExecArray, index: number) => React.ReactNode
        ) => {
            const newNodes: (string | React.ReactNode)[] = [];
            currentNodes.forEach(node => {
                if (typeof node !== 'string') {
                    newNodes.push(node);
                    return;
                }

                let lastIndex = 0;
                let match;
                regex.lastIndex = 0;

                while ((match = regex.exec(node)) !== null) {
                    if (match.index > lastIndex) {
                        newNodes.push(node.substring(lastIndex, match.index));
                    }
                    newNodes.push(transform(match, newNodes.length));
                    lastIndex = regex.lastIndex;
                }
                if (lastIndex < node.length) {
                    newNodes.push(node.substring(lastIndex));
                }
            });
            return newNodes;
        };

        // 1. Links: [text](url)
        nodes = process(nodes, /\[([^\]]+)\]\(([^)]+)\)/g, (match, i) => (
            <a
                key={`link-${i}`}
                href={match[2]}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline hover:opacity-80"
                style={{ color: linkColor || '#7c3aed' }}
            >
                {parseRichText(match[1], linkColor)}
            </a>
        ));

        // 2. Color: [text]{color} (e.g. [my text]{#ff0000} or [my text]{red})
        nodes = process(nodes, /\[([^\]]+)\]\{([^}]+)\}/g, (match, i) => (
            <span key={`color-${i}`} style={{ color: match[2] }}>
                {parseRichText(match[1], linkColor)}
            </span>
        ));

        // 3. Bold: **text**
        nodes = process(nodes, /\*\*([^*]+)\*\*/g, (match, i) => (
            <strong key={`bold-${i}`}>
                {parseRichText(match[1], linkColor)}
            </strong>
        ));

        // 4. Italic: *text*
        nodes = process(nodes, /\*([^*]+)\*/g, (match, i) => (
            <em key={`italic-${i}`}>
                {parseRichText(match[1], linkColor)}
            </em>
        ));

        return nodes;
    };

    const openImage = (data: NonNullable<typeof selectedImage>) => setSelectedImage(data);

    /** Renders one block. `side` = the block lives in the narrow side column. */
    const renderBlock = (block: Block, side: boolean): React.ReactNode => {
        const content = getText(block.content, block.content_en);

        switch (block.type) {
            case 'header':
                return (
                    <h1
                        key={block.id}
                        className="text-xl md:text-2xl p-4 border-2 font-chicago text-center uppercase whitespace-pre-wrap leading-snug"
                        style={{ borderColor: textColor }}
                    >
                        {parseRichText(content, block.linkColor)}
                    </h1>
                );
            case 'section':
                // Section title as a folder tab resting on a full-width line (like the home category tabs)
                return (
                    <div key={block.id} className="flex border-b-2 mt-4 md:mt-6 -mb-1 md:-mb-2" style={{ borderColor: textColor }}>
                        <h2
                            className="font-chicago text-base md:text-lg leading-tight whitespace-pre-wrap break-words px-3.5 md:px-4 pt-2 pb-1.5 md:pt-2.5 md:pb-2 max-w-full"
                            style={{ backgroundColor: textColor, color: readableOn(textColor) }}
                        >
                            {content}
                        </h2>
                    </div>
                );
            case 'subtitle':
                return (
                    <p key={block.id} className="text-xl md:text-2xl font-semibold font-space-grotesk leading-snug whitespace-pre-wrap max-w-[60ch]">
                        {parseRichText(content, block.linkColor)}
                    </p>
                );
            case 'text':
                return (
                    <p key={block.id} className="text-[17px] md:text-lg whitespace-pre-wrap font-space-grotesk leading-[1.75] max-w-[68ch]">
                        {parseRichText(content, block.linkColor)}
                    </p>
                );
            case 'quote':
                return (
                    <blockquote
                        key={block.id}
                        className="my-2 md:my-4 py-6 md:py-8 px-2 border-y-2 text-center"
                        style={{ borderColor: textColor }}
                    >
                        <p className="font-libre italic text-2xl md:text-[32px] leading-snug whitespace-pre-wrap max-w-[40ch] mx-auto">
                            {parseRichText(content, block.linkColor)}
                        </p>
                    </blockquote>
                );
            case 'info': {
                const rows = block.infoRows || [];
                const buttons = block.buttons || [];
                return (
                    <aside key={block.id} aria-label={getText('Información del proyecto', 'Project info')} className="bg-white text-[#333333] border-2 border-black shadow-retro w-full max-md:w-auto max-md:-mx-5 max-md:border-x-0 max-md:shadow-none max-md:bg-[#f7f7f7]">
                        <div className="flex items-center gap-2 px-2.5 py-2 border-b-2 border-black max-md:hidden">
                            <div aria-hidden="true" className="flex-1 h-[11px] bg-[repeating-linear-gradient(#333333_0_1px,transparent_1px_3px)]" />
                            <h2 className="font-chicago text-sm px-1.5">{content || getText('Información', 'Info')}</h2>
                            <div aria-hidden="true" className="flex-1 h-[11px] bg-[repeating-linear-gradient(#333333_0_1px,transparent_1px_3px)]" />
                        </div>
                        {rows.length > 0 && (
                            <dl className={cn("px-5 pt-2 pb-1 max-md:grid max-md:grid-cols-2 max-md:gap-x-5 max-md:py-1.5", !side && "md:grid md:grid-cols-4 md:gap-x-6")}>
                                {rows.map((row, i) => (
                                    <div key={i} className={cn("py-3", i >= 2 && "max-md:border-t max-md:border-gray-300", side && i < rows.length - 1 && "md:border-b md:border-gray-300")}>
                                        <dt className="font-chicago text-[11px] text-gray-600">{getText(row.label, row.label_en)}</dt>
                                        <dd className="mt-1 text-[15px] md:text-base font-semibold leading-snug whitespace-pre-wrap">{parseRichText(getText(row.value, row.value_en), block.linkColor)}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        {buttons.length > 0 && (
                            <div className={cn("flex gap-2.5 px-5 pb-5 pt-2 max-md:flex-col", side ? "flex-col" : "sm:flex-row")}>
                                {buttons.map((btn, idx) => (
                                    <a
                                        key={idx}
                                        href={btn.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={cn(
                                            "flex-1 font-chicago text-sm text-center border-2 border-black px-3 py-3 transition-all hover:-translate-y-0.5 hover:shadow-retro-sm flex items-center justify-center gap-2",
                                            idx === 0 ? "bg-black text-white" : "bg-white text-black"
                                        )}
                                        style={{ backgroundColor: btn.bgColor, color: btn.textColor, borderColor: btn.borderColor }}
                                    >
                                        {btn.iconUrl && <img src={btn.iconUrl} alt="" loading="lazy" className="w-4 h-4 flex-shrink-0" />}
                                        <span>{getText(btn.text, btn.text_en)} ↗</span>
                                    </a>
                                ))}
                            </div>
                        )}
                    </aside>
                );
            }
            case 'image': {
                // Auto-detect if user accidentally used an Image block for a 3D model
                if (block.content.toLowerCase().endsWith('.glb') || block.content.toLowerCase().endsWith('.gltf')) {
                    return (
                        <Model3DViewer
                            key={block.id}
                            url={block.content}
                            altText={getText(block.altText || '', block.altText_en)}
                            className="border-2 border-black shadow-retro-sm"
                        />
                    );
                }

                const altText = getText(block.altText || "Project Image", block.altText_en);
                const caption = block.showCaption ? getText(block.altText || '', block.altText_en) : '';

                return (
                    <figure key={block.id} className="w-full m-0 flex flex-col gap-2">
                        <div
                            className={cn(
                                "w-full p-1 bg-white",
                                !block.noBorder && "border-2 border-black shadow-retro-sm",
                                block.allowModal !== false && "cursor-zoom-in",
                                block.noBorder && "bg-transparent p-0"
                            )}
                            onClick={() => block.allowModal !== false && openImage({ url: block.content, alt: altText, transparent: block.noBorder })}
                        >
                            <ImageWithLoader
                                src={block.content}
                                alt={altText}
                                width={block.width}
                                height={block.height}
                                quality={90}
                                sizes={side ? "(max-width: 768px) 100vw, 360px" : "(max-width: 1024px) 100vw, 1024px"}
                                unoptimized={block.content.toLowerCase().endsWith('.gif')}
                                className={cn("w-full h-auto", block.pixelate && "pixelated")}
                            />
                        </div>
                        {caption && (
                            <figcaption className="text-sm md:text-[15px] leading-snug opacity-75 whitespace-pre-wrap">{caption}</figcaption>
                        )}
                    </figure>
                );
            }
            case 'video':
                return (
                    // Phones: the video goes edge to edge
                    <div key={block.id} className={cn("w-full", !side && (block.videoFormat || 'horizontal') === 'horizontal' && !/youtube\.com\/shorts\//.test(block.content) && "max-md:w-auto max-md:-mx-5")}>
                        <RetroVideoPlayer
                            url={block.content}
                            title={getText(block.altText || '', block.altText_en)}
                            // Shorts links are vertical unless the block says otherwise
                            format={block.videoFormat || (/youtube\.com\/shorts\//.test(block.content) ? 'vertical' : 'horizontal')}
                        />
                    </div>
                );
            case 'grid': {
                const items = block.items || [];
                const itemAlts = (language === 'en' && block.itemAlts_en) ? block.itemAlts_en : block.itemAlts || [];
                const cols = side
                    ? 'grid-cols-1'
                    : items.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3';
                return (
                    <div key={block.id} className={cn("grid gap-4", cols)}>
                        {items.map((src, idx) => {
                            const alt = itemAlts[idx] || `Grid item ${idx}`;
                            return (
                                <div
                                    key={idx}
                                    className={cn(
                                        "p-1 bg-white",
                                        !block.noBorder && "border-2 border-black hover:shadow-retro-sm transition-shadow",
                                        block.allowModal !== false && "cursor-zoom-in",
                                        block.noBorder && "bg-transparent p-0"
                                    )}
                                    onClick={() => block.allowModal !== false && openImage({
                                        url: src,
                                        alt: alt,
                                        transparent: block.noBorder,
                                        items: items,
                                        itemAlts: itemAlts,
                                        currentIndex: idx
                                    })}
                                >
                                    <ImageWithLoader
                                        src={src}
                                        alt={alt}
                                        containerClassName="w-full"
                                        unoptimized={src.toLowerCase().endsWith('.gif')}
                                        quality={90}
                                        sizes={side ? "(max-width: 768px) 100vw, 360px" : items.length === 2 ? "(max-width: 640px) 100vw, 512px" : "(max-width: 640px) 100vw, (max-width: 768px) 50vw, 340px"}
                                        className={cn("w-full h-full object-contain", block.pixelate && "pixelated")}
                                    />
                                </div>
                            );
                        })}
                    </div>
                );
            }
            case 'link': {
                const buttons = block.buttons && block.buttons.length > 0 ? block.buttons : [{
                    text: block.linkText || block.content || 'Button',
                    text_en: block.linkText_en,
                    url: block.linkUrl || '#',
                    bgColor: block.bgColor,
                    textColor: block.textColor,
                    borderColor: block.borderColor,
                    iconUrl: block.iconUrl
                }];

                return (
                    <div key={block.id} className={cn("flex justify-center gap-4 my-2 w-full", side ? "flex-col" : "flex-col sm:flex-row")}>
                        {buttons.map((btn, idx) => (
                            <a
                                key={idx}
                                href={btn.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 px-6 py-3 text-base md:text-lg border-2 border-black bg-white shadow-retro hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:bg-black active:text-white font-bold flex items-center justify-center gap-2 font-space-grotesk tracking-wider text-center"
                                style={{
                                    backgroundColor: btn.bgColor,
                                    color: btn.textColor,
                                    borderColor: btn.borderColor
                                }}
                            >
                                {btn.iconUrl && (
                                    <img src={btn.iconUrl} alt="" loading="lazy" className="w-5 h-5 flex-shrink-0" />
                                )}
                                <span className="truncate">{getText(btn.text, btn.text_en)}</span>
                            </a>
                        ))}
                    </div>
                );
            }
            case 'model3d':
                return (
                    <Model3DViewer
                        key={block.id}
                        url={block.content}
                        textureUrl={block.textureUrl}
                        altText={getText(block.altText || '', block.altText_en)}
                        className="border-2 border-black shadow-retro-sm"
                    />
                );
            case 'carousel':
                return (
                    <div key={block.id} className="w-full">
                        <RetroCarousel
                            items={block.items || []}
                            itemAlts={(language === 'en' && block.itemAlts_en) ? block.itemAlts_en : block.itemAlts || []}
                            noBorder={block.noBorder}
                            pixelate={block.pixelate}
                            delay={block.delay}
                            allowModal={block.allowModal !== false}
                            showAltText={block.showAltText}
                            onImageClick={(url, alt) => {
                                const items = block.items || [];
                                const alts = (language === 'en' && block.itemAlts_en) ? block.itemAlts_en : block.itemAlts || [];
                                openImage({
                                    url,
                                    alt,
                                    transparent: block.noBorder,
                                    items: items,
                                    itemAlts: alts,
                                    currentIndex: items.indexOf(url)
                                });
                            }}
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    // Group consecutive main/side blocks into two-column sections; everything else is full width
    type Group = { kind: 'full'; block: Block } | { kind: 'columns'; id: string; main: Block[]; side: Block[] };
    const groups: Group[] = [];
    blocks.forEach((block) => {
        const col = block.column || 'full';
        if (col === 'full') {
            groups.push({ kind: 'full', block });
            return;
        }
        const last = groups[groups.length - 1];
        if (last && last.kind === 'columns') {
            (col === 'side' ? last.side : last.main).push(block);
        } else {
            groups.push({ kind: 'columns', id: block.id, main: col === 'main' ? [block] : [], side: col === 'side' ? [block] : [] });
        }
    });

    // A column holding only vertical/square videos is as wide as the video; the other column takes the rest
    const videoFormatOf = (b: Block) => b.videoFormat || (/youtube\.com\/shorts\//.test(b.content) ? 'vertical' : 'horizontal');
    const narrowWidth = (col: Block[]): string | null => {
        if (col.length === 0 || !col.every((b) => b.type === 'video' && videoFormatOf(b) !== 'horizontal')) return null;
        return col.every((b) => videoFormatOf(b) === 'vertical')
            ? 'min(400px, calc((100vh - 180px) * 9 / 16))'
            : '480px';
    };
    const columnStyle = (width: string | null): React.CSSProperties | undefined =>
        width ? { flex: `0 0 ${width}`, maxWidth: '100%' } : undefined;

    return (
        <>
            <div className="flex flex-col gap-7 md:gap-8" style={{ color: textColor }}>
                {groups.map((group) => {
                    if (group.kind === 'full') return renderBlock(group.block, false);
                    const mainNarrow = narrowWidth(group.main);
                    const sideNarrow = narrowWidth(group.side);
                    return (
                        <div key={`cols-${group.id}`} className="flex flex-wrap gap-8 md:gap-10 items-start">
                            {group.main.length > 0 && (
                                <div
                                    className={cn("min-w-0 flex flex-col gap-7 md:gap-8", !mainNarrow && (sideNarrow ? "flex-[1_1_300px]" : "flex-[999_1_480px]"))}
                                    style={columnStyle(mainNarrow)}
                                >
                                    {group.main.map((b) => renderBlock(b, false))}
                                </div>
                            )}
                            {group.side.length > 0 && (
                                // Side column: right on desktop, after the main column on phones (editor order)
                                <div
                                    className={cn("min-w-0 flex flex-col gap-6 md:sticky md:top-4", !sideNarrow && (mainNarrow ? "flex-[1_1_300px]" : "flex-[1_1_260px]"))}
                                    style={columnStyle(sideNarrow)}
                                >
                                    {group.side.map((b) => renderBlock(b, true))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <ImageModal
                isOpen={!!selectedImage}
                imageUrl={selectedImage?.url || ""}
                altText={selectedImage?.alt}
                transparent={selectedImage?.transparent}
                onClose={() => setSelectedImage(null)}
                hasPrev={(selectedImage?.items?.length || 0) > 1}
                hasNext={(selectedImage?.items?.length || 0) > 1}
                onPrev={() => {
                    if (selectedImage?.items && selectedImage.currentIndex !== undefined) {
                        const newIdx = selectedImage.currentIndex > 0 ? selectedImage.currentIndex - 1 : selectedImage.items.length - 1;
                        setSelectedImage({
                            ...selectedImage,
                            url: selectedImage.items[newIdx],
                            alt: selectedImage.itemAlts?.[newIdx],
                            currentIndex: newIdx
                        });
                    }
                }}
                onNext={() => {
                    if (selectedImage?.items && selectedImage.currentIndex !== undefined) {
                        const newIdx = selectedImage.currentIndex < selectedImage.items.length - 1 ? selectedImage.currentIndex + 1 : 0;
                        setSelectedImage({
                            ...selectedImage,
                            url: selectedImage.items[newIdx],
                            alt: selectedImage.itemAlts?.[newIdx],
                            currentIndex: newIdx
                        });
                    }
                }}
            />
        </>
    );
}
