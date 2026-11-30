"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export interface PostNavItem {
    title: string;
    title_en?: string;
    href: string;
    thumbnail?: string;
    bg?: string;
}

/** End of a post: previous / next project and a contact call to action. */
export function PostNav({ prev, next, textColor = "#333333" }: { prev?: PostNavItem; next?: PostNavItem; textColor?: string }) {
    const { language } = useLanguage();
    const en = language === "en";
    const label = (item: PostNavItem) => (en && item.title_en) ? item.title_en : item.title;

    const Thumb = ({ item }: { item: PostNavItem }) => item.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.thumbnail} alt="" loading="lazy" className="w-14 h-14 md:w-16 md:h-16 object-cover border-2 shrink-0" style={{ borderColor: textColor, backgroundColor: item.bg }} />
    ) : null;

    return (
        <footer className="mt-12 md:mt-16 flex flex-col gap-8" style={{ color: textColor }}>
            {(prev || next) && (
                <nav aria-label={en ? "Other projects" : "Otros proyectos"} className="grid grid-cols-1 sm:grid-cols-2 border-2" style={{ borderColor: textColor }}>
                    {prev ? (
                        <Link href={prev.href} className="flex items-center gap-4 p-4 md:p-5 hover:opacity-80 transition-opacity sm:border-r-2 max-sm:border-b-2" style={{ borderColor: textColor }}>
                            <Thumb item={prev} />
                            <span className="flex flex-col gap-1 min-w-0">
                                <span className="font-chicago text-[11px] opacity-70">← {en ? "Previous" : "Anterior"}</span>
                                <span className="text-base md:text-lg font-semibold leading-tight truncate">{label(prev)}</span>
                            </span>
                        </Link>
                    ) : <span className="hidden sm:block sm:border-r-2" style={{ borderColor: textColor }} />}
                    {next ? (
                        <Link href={next.href} className="flex items-center justify-end gap-4 p-4 md:p-5 hover:opacity-80 transition-opacity text-right">
                            <span className="flex flex-col gap-1 min-w-0">
                                <span className="font-chicago text-[11px] opacity-70">{en ? "Next" : "Siguiente"} →</span>
                                <span className="text-base md:text-lg font-semibold leading-tight truncate">{label(next)}</span>
                            </span>
                            <Thumb item={next} />
                        </Link>
                    ) : <span />}
                </nav>
            )}

            <div className="bg-[#333333] text-white border-2 border-black shadow-[6px_6px_0_#9a9a9a] p-6 md:p-8 flex flex-wrap items-center justify-between gap-5">
                <div className="flex flex-col gap-1.5">
                    <p className="font-chicago text-lg md:text-xl">{en ? "Got a similar project?" : "¿Tenés un proyecto parecido?"}</p>
                    <p className="text-base md:text-[17px] text-gray-300">{en ? "Animation, modeling or motion for your brand." : "Animación, modelado o motion para tu marca."}</p>
                </div>
                <Link href="/contact" className="font-chicago text-sm md:text-base bg-white text-[#333333] border-2 border-white px-6 py-3 hover:-translate-y-0.5 transition-transform">
                    {en ? "Contact me" : "Contactame"}
                </Link>
            </div>

            <p className="text-[11px] font-mono opacity-50 text-center">Tomás Beguan © {new Date().getFullYear()}</p>
        </footer>
    );
}
