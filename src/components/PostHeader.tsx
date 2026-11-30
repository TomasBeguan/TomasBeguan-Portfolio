"use client";

import { Post } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

/** Black or white, whichever reads better on top of `hex`. */
function readableOn(hex: string) {
    const m = hex.replace("#", "");
    const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m.padEnd(6, "0");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
    return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? "#111111" : "#ffffff";
}

const MONTHS_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

/** Automatic post header: category · date · client, title and lead. */
export function PostHeader({ post, textColor = "#333333" }: { post: Post; textColor?: string }) {
    const { language } = useLanguage();
    const en = language === "en";

    const title = (en && post.title_en) ? post.title_en : post.title;
    const category = (en && post.category_en) ? post.category_en : post.category;
    const lead = (en && post.lead_en) ? post.lead_en : post.lead;

    const [year, month] = (post.date || "").split("-").map(Number);
    const date = year && month
        ? (en ? new Date(year, month - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : `${MONTHS_ES[month - 1]} ${year}`)
        : "";
    const meta = [date, post.client ? `${en ? "for" : "para"} ${post.client}` : ""].filter(Boolean).join(" · ");

    return (
        <header className="flex flex-col gap-3 md:gap-4 pb-7 md:pb-9 mb-7 md:mb-9 border-b-2" style={{ color: textColor, borderColor: textColor }}>
            {(category || meta) && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    {category && (
                        <span className="font-chicago text-xs md:text-[13px] px-2.5 py-1" style={{ backgroundColor: textColor, color: readableOn(textColor) }}>
                            {category}
                        </span>
                    )}
                    {meta && <span className="text-sm md:text-[15px] opacity-80">{meta}</span>}
                </div>
            )}
            <h1 className="font-space-grotesk font-bold text-4xl md:text-[52px] leading-[1.05] tracking-tight">{title}</h1>
            {lead && (
                <p className="text-lg md:text-[21px] leading-relaxed max-w-[62ch] opacity-90 whitespace-pre-wrap">{lead}</p>
            )}
        </header>
    );
}
