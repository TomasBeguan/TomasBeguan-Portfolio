"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Apple, Sun, Moon, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) return null;

    return (
        <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="hover:bg-black hover:text-white p-1 rounded-sm transition-colors"
        >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
    );
};

export const RetroMenuBar = () => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const { t, language, setLanguage } = useLanguage();

    const navItems = [
        { label: t("home"), href: "/" },
        { label: t("portfolio"), href: "/portfolio" },
        { label: t("about"), href: "/about" },
        { label: t("admin"), href: "/admin" },
    ].filter(item => {
        if (item.href === "/admin") {
            return process.env.NODE_ENV === "development";
        }
        return true;
    });

    // "Extras" menu: secondary pages, opened like a classic Mac OS pull-down menu
    const [extrasOpen, setExtrasOpen] = useState(false);
    const extrasRef = useRef<HTMLDivElement>(null);
    const extraItems = [
        { label: t("diario"), href: "/diario" },
        { label: t("fanzines_famaf"), href: "/fanzine" },
    ];
    const inExtras = extraItems.some((item) => pathname === item.href || pathname.startsWith(item.href + "/"));

    useEffect(() => {
        if (!extrasOpen) return;
        const onDown = (e: MouseEvent) => {
            if (extrasRef.current && !extrasRef.current.contains(e.target as Node)) setExtrasOpen(false);
        };
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setExtrasOpen(false); };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [extrasOpen]);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Close menu on navigation
    useEffect(() => {
        setIsOpen(false);
        setExtrasOpen(false);
    }, [pathname]);

    // Animation Variants
    const menuVariants = {
        closed: {
            opacity: 0,
            scaleY: 0.8,
            transition: {
                when: "afterChildren",
                staggerChildren: 0.05,
                staggerDirection: -1
            }
        },
        open: {
            opacity: 1,
            scaleY: 1,
            transition: {
                when: "beforeChildren",
                staggerChildren: 0.05,
                delayChildren: 0.1
            }
        }
    };

    const itemVariants: any = {
        closed: {
            opacity: 0,
            x: -40,
            scale: 0.4,
        },
        open: {
            opacity: 1,
            x: 0,
            scale: 1,
            transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
            }
        }
    };

    // Must come after all hooks (Rules of Hooks)
    if (pathname === '/cv') return null;

    return (
        <div
            ref={menuRef}
            className={cn(
                "fixed top-0 left-0 w-full z-50 select-none transition-colors duration-300 flex items-center",
                "bg-white dark:bg-retro-dark-blue border-b-2 border-black dark:border-white h-8 shadow-sm",

            )}
        >
            {/* Mobile Menu Trigger (Burger without Icon) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-label="Menu"
                className={cn(
                    "md:hidden h-full px-4 flex items-center justify-center font-chicago text-[14px] tracking-wide border-r-2 border-black dark:border-white transition-colors",
                    "hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black",
                    isOpen
                        ? "bg-black text-white dark:bg-white dark:text-black"
                        : "bg-white text-black dark:bg-retro-dark-blue dark:text-white"
                )}
            >
                MENU
            </button>

            {/* Apple Logo / Brand - HIDDEN ON MOBILE */}
            <div className="hidden md:flex px-4 border-r-2 border-black dark:border-white h-full items-center justify-center hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black dark:text-white cursor-pointer transition-colors">
                <Link href="/" className="flex items-center justify-center">
                    <Image src="/logo.png" alt="Tomás Beguan" width={16} height={16} className="object-contain dark:invert" />
                </Link>
            </div>

            {/* Desktop Nav Items */}
            <div className="hidden md:flex items-center h-full">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "px-4 h-full flex items-center justify-center font-chicago text-sm tracking-wide border-r-2 border-black dark:border-white transition-colors",
                            "hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black",
                            pathname === item.href
                                ? "bg-black text-white dark:bg-white dark:text-black"
                                : "bg-white text-black dark:bg-retro-dark-blue dark:text-white"
                        )}
                    >
                        {item.label}
                    </Link>
                ))}

                {/* Extras pull-down (Mac OS classic style: inverted title, white panel, hard shadow) */}
                <div ref={extrasRef} className="relative h-full">
                    <button
                        type="button"
                        onClick={() => setExtrasOpen((o) => !o)}
                        aria-haspopup="menu"
                        aria-expanded={extrasOpen}
                        className={cn(
                            "px-4 h-full flex items-center justify-center font-chicago text-sm tracking-wide border-r-2 border-black dark:border-white transition-colors",
                            "hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black",
                            extrasOpen || inExtras
                                ? "bg-black text-white dark:bg-white dark:text-black"
                                : "bg-white text-black dark:bg-retro-dark-blue dark:text-white"
                        )}
                    >
                        {t("extras")}
                    </button>
                    {extrasOpen && (
                        <div
                            role="menu"
                            className="absolute left-0 top-full -mt-[2px] min-w-[230px] py-1 bg-white dark:bg-retro-dark-blue border-2 border-black dark:border-white shadow-[3px_3px_0_0_#000] dark:shadow-[3px_3px_0_0_#fff] z-[60]"
                        >
                            {extraItems.map((item, i) => (
                                <div key={item.href}>
                                    {i > 0 && <div className="mx-1 my-1 border-t-2 border-dotted border-gray-400" aria-hidden />}
                                    <Link
                                        role="menuitem"
                                        href={item.href}
                                        onClick={() => setExtrasOpen(false)}
                                        className="flex items-center gap-2 pl-2 pr-5 py-1.5 font-chicago text-sm whitespace-nowrap text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
                                    >
                                        <span className="w-3 text-center" aria-hidden>{pathname.startsWith(item.href) ? "✓" : ""}</span>
                                        {item.label}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Language Toggle */}
            <div className="ml-auto h-full flex items-center border-l-2 border-black dark:border-white">
                <button
                    onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                    className="h-full px-3 font-chicago text-xs hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                >
                    {language.toUpperCase()}
                </button>
            </div>


            {/* Mobile Dropdown Menu (Solid & Stacked) */}
            {isOpen && (
                <div
                    className="md:hidden absolute top-8 w-60 bg-white dark:bg-retro-dark-blue border-2 border-black dark:border-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] origin-top-left z-[60]"
                >
                    {navItems.map((item) => (
                        <div
                            key={item.href}
                            className="w-full border-b-2 border-black dark:border-white last:border-b-0"
                        >
                            <Link
                                href={item.href}
                                className={cn(
                                    "block px-4 py-3 font-chicago text-sm tracking-wide transition-colors",
                                    "hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black",
                                    pathname === item.href
                                        ? "bg-black text-white dark:bg-white dark:text-black"
                                        : "bg-white text-black dark:bg-retro-dark-blue dark:text-white"
                                )}
                                onClick={() => setIsOpen(false)}
                            >
                                {item.label}
                            </Link>
                        </div>
                    ))}
                    {/* Extras, under a small header like a Mac menu section */}
                    <div className="border-t-2 border-black dark:border-white px-4 pt-2 pb-1 font-chicago text-[11px] tracking-wide text-gray-500 bg-white dark:bg-retro-dark-blue">
                        {t("extras")}
                    </div>
                    {extraItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsOpen(false)}
                            className={cn(
                                "block px-4 py-2.5 font-chicago text-sm tracking-wide transition-colors",
                                "hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black",
                                pathname.startsWith(item.href)
                                    ? "bg-black text-white dark:bg-white dark:text-black"
                                    : "bg-white text-black dark:bg-retro-dark-blue dark:text-white"
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};
