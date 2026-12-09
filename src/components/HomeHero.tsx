"use client";

import { useLanguage } from "@/context/LanguageContext";

/** Home title block: name, role and one-line description. */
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
        </div>
    );
}
