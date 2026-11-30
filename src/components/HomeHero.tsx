"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

/** Home title block: name, role, one-line description and the two main actions. */
export function HomeHero() {
    const { t } = useLanguage();

    return (
        <div className="mb-4 md:mb-5 text-center z-10 shrink-0 flex flex-col items-center gap-2 md:gap-3 px-2">
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-ultra tracking-tight text-black leading-none">
                Tomás Beguan
            </h1>
            <p className="text-xl sm:text-2xl text-gray-600 font-libre italic">
                {t("hero_role")}
            </p>
            <p className="max-w-2xl text-base md:text-lg leading-relaxed text-gray-700">
                {t("hero_tagline")}
            </p>
            <div className="grid grid-cols-2 sm:flex gap-3 sm:gap-4 w-full sm:w-auto mt-1">
                <a
                    href="#proyectos"
                    className="font-chicago text-sm sm:text-base bg-black text-white border-2 border-black px-4 sm:px-6 py-3 shadow-[4px_4px_0px_0px_#9a9a9a] hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform text-center"
                >
                    {t("see_projects")}
                </a>
                <Link
                    href="/contact"
                    className="font-chicago text-sm sm:text-base bg-white text-black border-2 border-black px-4 sm:px-6 py-3 shadow-retro hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform text-center"
                >
                    {t("contact_me")}
                </Link>
            </div>
        </div>
    );
}
