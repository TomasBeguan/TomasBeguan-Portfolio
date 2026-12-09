import { RetroWindow } from "@/components/RetroWindow";
import { HomeHero } from "@/components/HomeHero";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { getActivePosts } from "@/lib/data";

// Content lives in src/data/posts.json, so the page is fully static and rebuilt on each deploy.
export const dynamic = "force-static";

export default function Home() {
    const activePosts = getActivePosts();

    return (
        <main className="w-full min-h-screen md:fixed md:inset-0 md:h-full md:overflow-hidden flex flex-col items-center justify-center p-2 sm:p-4 pt-6 sm:pt-10">
            <HomeHero />

            {/* Mac OS Window with Portfolio Feed */}
            <RetroWindow id="proyectos" className="w-full max-w-[1360px] md:flex-1 md:min-h-0 mb-3 flex flex-col scroll-mt-14">
                <PortfolioGrid posts={activePosts} />
            </RetroWindow>
        </main>
    );
}
