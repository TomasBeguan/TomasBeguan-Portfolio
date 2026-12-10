"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, PerspectiveCamera, Html } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import * as THREE from "three";

// Draco decoder served from our own domain (public/draco) instead of Google's CDN
const DRACO_PATH = "/draco/";

// Camera: fov 15 at distance 15 sees ~1.97 units above/below the center.
// The model is scaled so its bounding sphere fits with a little margin (a small margin).
const CAMERA_Z = 15;
const FOV = 15;
const FIT_RADIUS = (CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / 1.05;

interface ThumbnailModelProps {
    url: string;
    isVisible: boolean;
    isTouch: boolean;
}

function ThumbnailModel({ url, isVisible, isTouch }: ThumbnailModelProps) {
    const { scene } = useGLTF(url, DRACO_PATH);
    const ref = useRef<THREE.Group>(null);
    const inputRef = useRef({ rotX: 0, rotY: 0 });
    const touchRef = useRef({ startX: 0, startY: 0, dragging: false });

    // Center and scale the model (replaces <Stage>, which also downloaded an HDR environment).
    // Measured on a detached clone: the cached scene may already sit inside a scaled group from an
    // earlier mount (tab change, remount), and measuring it there would give the wrong size.
    const { position, scale } = useMemo(() => {
        const box = new THREE.Box3().setFromObject(scene.clone());
        const sphere = box.getBoundingSphere(new THREE.Sphere());
        const s = sphere.radius > 0 ? FIT_RADIUS / sphere.radius : 1;
        return { position: sphere.center.clone().multiplyScalar(-s), scale: s };
    }, [scene]);

    // On touch devices, dragging anywhere on the page tilts the model a little (only while it's on screen)
    useEffect(() => {
        if (!isTouch || !isVisible) return;

        const handleTouchStart = (e: TouchEvent) => {
            const t = e.touches[0];
            touchRef.current = { startX: t.clientX, startY: t.clientY, dragging: true };
        };
        const handleTouchMove = (e: TouchEvent) => {
            if (!touchRef.current.dragging) return;
            const t = e.touches[0];
            inputRef.current.rotY = THREE.MathUtils.clamp((t.clientX - touchRef.current.startX) * 0.005, -0.3, 0.3);
            inputRef.current.rotX = THREE.MathUtils.clamp((t.clientY - touchRef.current.startY) * 0.005, -0.6, 0.6);
        };
        const handleTouchEnd = () => {
            touchRef.current.dragging = false;
        };

        window.addEventListener("touchstart", handleTouchStart, { passive: true });
        window.addEventListener("touchmove", handleTouchMove, { passive: true });
        window.addEventListener("touchend", handleTouchEnd, { passive: true });
        return () => {
            window.removeEventListener("touchstart", handleTouchStart);
            window.removeEventListener("touchmove", handleTouchMove);
            window.removeEventListener("touchend", handleTouchEnd);
        };
    }, [isTouch, isVisible]);

    useFrame((state) => {
        if (!ref.current) return;

        const t = state.clock.elapsedTime;
        const wiggleRotY = Math.sin(t * 0.5) * 0.1;
        const wigglePosY = Math.sin(t * 2) * 0.01;

        const targetRotX = isTouch ? inputRef.current.rotX : -state.pointer.y * 0.5;
        const targetRotY = isTouch ? inputRef.current.rotY : state.pointer.x * 0.5;

        ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, targetRotY + wiggleRotY, 0.1);
        ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, targetRotX, 0.1);
        ref.current.position.y = wigglePosY;
    });

    return (
        <group ref={ref}>
            <group position={position} scale={scale}>
                <primitive object={scene} />
            </group>
        </group>
    );
}

interface Thumbnail3DViewerProps {
    url: string;
    className?: string;
}

export function Thumbnail3DViewer({ url, className }: Thumbnail3DViewerProps) {
    // mounted: the card got close to the screen once -> create the canvas and keep it (no WebGL context churn)
    // visible: the card is on screen right now -> animate; otherwise the render loop is paused
    const [mounted, setMounted] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [isTouch, setIsTouch] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
    }, []);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const root = el.closest(".retro-scrollbar");

        // Start downloading a bit before the card reaches the screen
        const near = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    useGLTF.preload(url, DRACO_PATH);
                    setMounted(true);
                    near.disconnect();
                }
            },
            { root, rootMargin: "400px 0px" }
        );
        const onScreen = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { root, threshold: 0 });

        near.observe(el);
        onScreen.observe(el);
        return () => {
            near.disconnect();
            onScreen.disconnect();
        };
    }, [url]);

    return (
        <div ref={containerRef} className={`relative w-full h-full overflow-hidden ${className ?? ""}`}>
            {mounted ? (
                <Canvas
                    frameloop={isVisible ? "always" : "never"}
                    dpr={[1, 1.5]}
                    gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
                    className="absolute inset-0 w-full h-full"
                >
                    <PerspectiveCamera makeDefault position={[0, 0, CAMERA_Z]} fov={FOV} />
                    {/* Local lights only: no environment map to download */}
                    <hemisphereLight args={["#ffffff", "#8a8a8a", 1.4]} />
                    <directionalLight position={[10, 10, 5]} intensity={2} />
                    <directionalLight position={[-6, 2, -4]} intensity={0.6} />
                    <Suspense
                        fallback={
                            <Html center>
                                <Loader2 className="animate-spin text-gray-400" size={24} />
                            </Html>
                        }
                    >
                        <ThumbnailModel url={url} isVisible={isVisible} isTouch={isTouch} />
                    </Suspense>
                </Canvas>
            ) : null}
            <Spinner show={!mounted} />
        </div>
    );
}

function Spinner({ show }: { show: boolean }) {
    if (!show) return null;
    return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Loader2 className="animate-spin text-gray-400" size={24} />
        </div>
    );
}
