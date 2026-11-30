"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ImageWithLoaderProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    width?: number;
    height?: number;
    containerClassName?: string;
    priority?: boolean;
    quality?: number;
    unoptimized?: boolean;
}

/**
 * Image with a loading spinner.
 *
 * The image is ALWAYS visible: it never waits for a JavaScript "loaded" event to show up,
 * so a cached image appears instantly when you come back to a page and can never get
 * stuck behind the spinner. The spinner sits BEHIND the image, only appears if loading
 * takes more than a moment, and hides itself (CSS) after a few seconds as a safety net.
 */
export function ImageWithLoader({
    src,
    alt,
    width,
    height,
    className,
    containerClassName,
    onClick,
    style,
    priority = false,
    quality,
    unoptimized,
    ...props
}: ImageWithLoaderProps) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [aspectRatio, setAspectRatio] = useState<number | undefined>(
        width && height ? width / height : undefined
    );
    const imgRef = useRef<HTMLImageElement | null>(null);

    const markLoaded = (img: HTMLImageElement) => {
        if (!width && !height && img.naturalWidth && img.naturalHeight) {
            setAspectRatio(img.naturalWidth / img.naturalHeight);
        }
        setIsLoaded(true);
    };

    useEffect(() => {
        // Cached images may finish before React hydrates: read the state from the <img> itself
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            markLoaded(img);
        } else {
            setIsLoaded(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [src]);

    return (
        <div
            className={cn(
                "relative overflow-hidden flex items-center justify-center",
                "bg-transparent",
                containerClassName
            )}
            style={{
                aspectRatio: aspectRatio ? `${aspectRatio}` : (!isLoaded ? "1/1" : undefined),
                ...style
            }}
            onClick={onClick}
        >
            {!isLoaded && (
                <div className="image-loader absolute inset-0 flex items-center justify-center text-gray-300 z-0 pointer-events-none" aria-hidden="true">
                    <Loader2 className="animate-spin w-8 h-8" />
                </div>
            )}
            <Image
                src={src as string}
                alt={alt || ""}
                fill={!width && !height}
                width={width}
                height={height}
                priority={priority}
                quality={quality}
                unoptimized={unoptimized ?? true}
                sizes={props.sizes || "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
                className={cn("relative z-10", className)}
                ref={imgRef}
                onLoad={(e) => markLoaded(e.currentTarget)}
                onError={() => setIsLoaded(true)}
                // We use any because ImgHTMLAttributes includes things next/image doesn't like
                {...(props as any)}
            />
        </div>
    );
}
