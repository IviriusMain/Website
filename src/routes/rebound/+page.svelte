<script lang="ts">
    //Imports
        	import * as Fluent from 'fluent-svelte';
        	import 'fluent-svelte/theme.css';

    let position = 50;

    let container: HTMLDivElement;
    let slider: HTMLDivElement;
    let lightSceneHeader: HTMLDivElement;

    function updatePosition(event: PointerEvent) {
        const rect = container.getBoundingClientRect();

        const percent =
            ((event.clientX - rect.left) / rect.width) * 100;

        position = Math.max(0, Math.min(100, percent));
    }

    function startDrag(event: PointerEvent) {
        event.preventDefault();

        slider.setPointerCapture(event.pointerId);

        updatePosition(event);
    }

    function onDrag(event: PointerEvent) {
        if (!slider.hasPointerCapture(event.pointerId))
            return;

        updatePosition(event);
    }

    function stopDrag(event: PointerEvent) {
        if (slider.hasPointerCapture(event.pointerId))
            slider.releasePointerCapture(event.pointerId);
    }

        	import { onMount } from 'svelte';

        	let contributors = [];

        	// Fetch contributor data when the component mounts
        	onMount(async () => {
        		const repoOwner = 'IviriusCommunity'; // GitHub username
        		const repoName = 'Rebound'; // GitHub repository name
        		const apiUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contributors`;

        		try {
        			const response = await fetch(apiUrl);
        			contributors = await response.json();
        		} catch (error) {
        			console.error('Error fetching contributors:', error);
        		}
        	});

        	type BeamLayer = {
            height: number;
            stops: [number, number][];
            shimmerSeconds: number;
        };

        type FlareGhost = {
            t: number;
            size: number;
            ring: boolean;
            alpha: number;
        };

        const BEAM_LAYERS: BeamLayer[] = [
            {
                height: 32,
                stops: [
                    [0, 190],
                    [0.3, 125],
                    [0.6, 55],
                    [0.85, 14],
                    [1, 0],
                ],
                shimmerSeconds: 1.6,
            },
        ];

        const FLARE_GHOSTS: FlareGhost[] = [
            { t: -0.67, size: 24, ring: false, alpha: 87 },
            { t: -0.30, size: 70, ring: true, alpha: 42 },
            { t: 0.18, size: 34, ring: false, alpha: 70 },
            { t: 0.40, size: 90, ring: true, alpha: 30 },
            { t: 0.62, size: 22, ring: false, alpha: 95 },
            { t: 0.90, size: 64, ring: false, alpha: 42 },
            { t: 1.30, size: 140, ring: true, alpha: 24 },
            { t: 1.75, size: 46, ring: false, alpha: 58 },
            { t: 2.17, size: 110, ring: true, alpha: 32 },
            { t: 2.52, size: 38, ring: false, alpha: 48 },
        ];

        const FLARE_COLORS = [
            [255, 184, 108], // Gold
            [255, 126, 182], // Pink
            [199, 146, 234], // Violet
            [130, 170, 255], // Blue
            [137, 221, 255], // Cyan
            [130, 230, 190], // Mint
        ] as const;

        const BEAM_RIGHT_INSET = 120;
        const BEAM_TITLE_GAP = 40;
        const BEAM_HALF_LENGTH_FRACTION = 0.9;
        const BEAM_CURSOR_PULL = 0.5;

        const CURSOR_GLOW_SIZE = 100;
        const CURSOR_DIM = 0;

        const FLARE_IDLE_OPACITY = 0.55;
        const FLARE_FOLLOW_SPEED = 0.2;

        const clamp = (value: number, min: number, max: number) =>
            Math.max(min, Math.min(max, value));

        const lerp = (a: number, b: number, t: number) =>
            a + (b - a) * t;

        class LightSceneHeader {
            private readonly root: HTMLElement;
            private readonly canvas: HTMLCanvasElement;
            private readonly ctx: CanvasRenderingContext2D;

            private width = 0;
            private height = 0;
            private dpr = 1;

            private accent = [115, 167, 250];

            private cursorX = 0;
            private cursorY = 0;
            private hasPointer = false;

            private beamCenterX = 0;
            private beamCenterY = 0;
            private beamHalfLength = 0;
            private beamHalfLengthTarget = 0;

            private flareX = 0;
            private flareY = 0;
            private flareTargetX = 0;
            private flareTargetY = 0;

            private flareOpacity = FLARE_IDLE_OPACITY;
            private dimOpacity = 0;
            private glowOpacity = 0;

            private animationFrame = 0;
            private lastTime = 0;
            private elapsed = 0;

            private readonly resizeObserver: ResizeObserver;

            constructor(root: HTMLElement) {
                this.root = root;

                const canvas = root.querySelector("canvas");

                if (!(canvas instanceof HTMLCanvasElement)) {
                    throw new Error("LightSceneHeader requires a canvas element.");
                }

                this.canvas = canvas;

                const ctx = canvas.getContext("2d");

                if (!ctx) {
                    throw new Error("Canvas 2D is not supported.");
                }

                this.ctx = ctx;
                this.readAccentColor();

                this.resizeObserver = new ResizeObserver(() => {
                    this.resize();
                });

                this.resizeObserver.observe(root);

                root.addEventListener("pointerdown", this.onPointerMove);
                root.addEventListener("pointermove", this.onPointerMove);
                root.addEventListener("pointerleave", this.onPointerLeave);
                root.addEventListener("pointercancel", this.onPointerLeave);

                this.resize();
                this.start();
            }

            private readAccentColor(): void {
                const value = getComputedStyle(this.root)
                    .getPropertyValue("--scene-accent-color")
                    .trim();

                if (!value)
                    return;

                const probe = document.createElement("span");
                probe.style.color = value;
                probe.style.display = "none";

                this.root.appendChild(probe);

                const computed = getComputedStyle(probe).color;
                probe.remove();

                const match = computed.match(
                    /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/
                );

                if (match) {
                    this.accent = [
                        Number(match[1]),
                        Number(match[2]),
                        Number(match[3]),
                    ];
                }
            }

            private color(alpha = 1, rgb = this.accent): string {
                return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
            }

            private resize(): void {
                const rect = this.root.getBoundingClientRect();

                this.width = rect.width;
                this.height = rect.height;
                this.dpr = Math.min(window.devicePixelRatio || 1, 2);

                this.canvas.width = Math.round(this.width * this.dpr);
                this.canvas.height = Math.round(this.height * this.dpr);

                this.ctx.setTransform(
                    this.dpr, 0, 0, this.dpr, 0, 0
                );

                this.layout();
                this.render(this.elapsed);
            }

            private getBeamCenterX(): number {
                const desired = this.width - BEAM_RIGHT_INSET;
                const title = this.root.querySelector("h1");

                if (!title)
                    return desired;

                const range = document.createRange();
                range.selectNodeContents(title);

                const rects = Array.from(range.getClientRects());

                if (!rects.length)
                    return desired;

                const textRight =
                    Math.max(...rects.map((r) => r.right)) -
                    this.root.getBoundingClientRect().left;

                return Math.max(
                    desired,
                    Math.min(textRight + BEAM_TITLE_GAP, this.width - 16)
                );
            }

            private layout(): void {
                this.beamCenterX = this.getBeamCenterX();
                this.beamCenterY = this.height / 2;

                this.beamHalfLengthTarget = this.getBeamHalfLength();

                if (!this.hasPointer) {
                    this.beamHalfLength = this.beamHalfLengthTarget;
                }

                if (!this.hasPointer) {
                    this.flareTargetX = this.width * 0.3;
                    this.flareTargetY = this.height / 2;

                    if (!this.animationFrame) {
                        this.flareX = this.flareTargetX;
                        this.flareY = this.flareTargetY;
                    }
                }
            }

            private getBeamHalfLength(): number {
                const centerX = this.getBeamCenterX();

                const full = Math.max(
                    centerX * BEAM_HALF_LENGTH_FRACTION,
                    80
                );

                if (!this.hasPointer)
                    return full;

                const defaultEdge = centerX - full;

                const pull = clamp(
                    this.cursorX - defaultEdge,
                    0,
                    full
                );

                return full - pull * BEAM_CURSOR_PULL;
            }

            private onPointerMove = (event: PointerEvent): void => {
                const rect = this.root.getBoundingClientRect();

                this.cursorX = event.clientX - rect.left;
                this.cursorY = event.clientY - rect.top;

                this.hasPointer = true;

                this.flareTargetX = this.cursorX;
                this.flareTargetY = this.cursorY;

                this.beamHalfLengthTarget = this.getBeamHalfLength();

                this.glowOpacity = 1;
                this.dimOpacity = CURSOR_DIM;
                this.flareOpacity = 1;

                this.start();
            };

            private onPointerLeave = (event: PointerEvent): void => {
                if (event.pointerType === "touch" && event.type !== "pointercancel")
                    return;

                this.hasPointer = false;

                this.glowOpacity = 0;
                this.dimOpacity = 0;
                this.flareOpacity = FLARE_IDLE_OPACITY;

                this.flareTargetX = this.width * 0.3;
                this.flareTargetY = this.height / 2;

                this.beamHalfLengthTarget = this.getBeamHalfLength();

                this.start();
            };

            private start(): void {
                if (this.animationFrame)
                    return;

                this.lastTime = 0;
                this.animationFrame = requestAnimationFrame(this.tick);
            }

            private tick = (time: number): void => {
                const dt = this.lastTime
                    ? Math.min((time - this.lastTime) / 1000, 0.05)
                    : 0;

                this.lastTime = time;
                this.elapsed += dt;

                // Equivalent to the original per-frame 0.2 interpolation,
                // adjusted for refresh rates other than 60 Hz.
                const follow = 1 - Math.pow(1 - FLARE_FOLLOW_SPEED, dt * 60);

                this.flareX = lerp(this.flareX, this.flareTargetX, follow);
                this.flareY = lerp(this.flareY, this.flareTargetY, follow);

                this.beamHalfLength = lerp(
                    this.beamHalfLength,
                    this.beamHalfLengthTarget,
                    follow
                );

                this.render(this.elapsed);

                const flareMoving =
                    Math.abs(this.flareX - this.flareTargetX) > 0.2 ||
                    Math.abs(this.flareY - this.flareTargetY) > 0.2;

                const beamMoving =
                    Math.abs(this.beamHalfLength - this.beamHalfLengthTarget) > 0.2;

                // The star and beam shimmer continuously.
                // Keep rendering while they are animated.
                if (true || flareMoving || beamMoving) {
                    this.animationFrame = requestAnimationFrame(this.tick);
                } else {
                    this.animationFrame = 0;
                }
            };

            private radial(
                x: number,
                y: number,
                width: number,
                height: number,
                stops: [number, number][],
                rgb = this.accent,
                rotation = 0,
            ): void {
                const ctx = this.ctx;

                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(rotation);
                ctx.scale(width / 2, height / 2);

                const gradient = ctx.createRadialGradient(
                    0, 0, 0,
                    0, 0, 1
                );

                for (const [offset, alpha] of stops) {
                    gradient.addColorStop(
                        clamp(offset, 0, 1),
                        this.color(alpha / 255, rgb)
                    );
                }

                ctx.fillStyle = gradient;
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }

            private drawBeam(): void {
                const length = this.beamHalfLength * 2;

                for (const layer of BEAM_LAYERS) {
                    const shimmer =
                        0.75 +
                        0.25 * Math.sin(
                            (this.elapsed / layer.shimmerSeconds) *
                            Math.PI * 2 - Math.PI / 2
                        );

                    this.ctx.save();
                    this.ctx.globalAlpha = shimmer;

                    this.radial(
                        this.beamCenterX,
                        this.beamCenterY,
                        length,
                        layer.height,
                        layer.stops
                    );

                    this.ctx.restore();
                }
            }

            private drawCenterStar(): void {
                const x = this.beamCenterX;
                const y = this.beamCenterY;

                const pulse =
                    0.85 +
                    0.15 * Math.sin(
                        this.elapsed / 4 * Math.PI * 2 - Math.PI / 2
                    );

                this.ctx.save();
                this.ctx.globalAlpha = pulse;

                this.radial(x, y, 180, 180, [
                    [0, 235], [0.12, 150], [0.35, 55],
                    [0.65, 14], [1, 0],
                ]);

                this.radial(x, y, 400, 48, [
                    [0, 235], [0.2, 120], [0.5, 35], [1, 0],
                ]);

                this.radial(x, y, 320, 8, [
                    [0, 235], [0.2, 120], [0.5, 35], [1, 0],
                ], [255, 255, 255]);

                this.radial(x, y, 360, 80, [
                    [0, 235], [0.2, 120], [0.5, 35], [1, 0],
                ], this.accent, Math.PI / 4);

                this.ctx.globalAlpha = pulse * 0.7;

                this.radial(x, y, 360, 80, [
                    [0, 235], [0.2, 120], [0.5, 35], [1, 0],
                ], this.accent, Math.PI * 3 / 4);

                this.ctx.globalAlpha = pulse;

                this.radial(x, y, 32, 32, [
                    [0.9, 255], [1, 0],
                ]);

                this.radial(x, y, 32, 32, [
                    [0, 255], [0.3, 200], [1, 0],
                ], [255, 255, 255]);

                this.radial(x, y, 16, 16, [
                    [0, 255], [0.3, 200], [1, 0],
                ], [255, 255, 255]);

                this.ctx.restore();
            }

            private drawFlare(): void {
                const ctx = this.ctx;

                ctx.save();
                ctx.globalAlpha = this.flareOpacity;

                for (let i = 0; i < FLARE_GHOSTS.length; i++) {
                    const ghost = FLARE_GHOSTS[i];
                    const rgb = FLARE_COLORS[i % FLARE_COLORS.length];

                    const x = this.beamCenterX +
                        ghost.t * (this.flareX - this.beamCenterX);

                    const y = this.beamCenterY +
                        ghost.t * (this.flareY - this.beamCenterY);

                    const stops: [number, number][] = ghost.ring
                        ? [
                            [0, 0],
                            [0.62, 0],
                            [0.82, ghost.alpha],
                            [0.93, ghost.alpha * 0.4],
                            [1, 0],
                        ]
                        : [
                            [0, ghost.alpha],
                            [0.4, ghost.alpha * 0.55],
                            [0.75, ghost.alpha * 0.15],
                            [1, 0],
                        ];

                    const tint = !ghost.ring && ghost.size < 40
                        ? rgb.map(c => c + (255 - c) * 0.5)
                        : rgb;

                    this.radial(
                        x,
                        y,
                        ghost.size,
                        ghost.size,
                        stops,
                        tint as number[]
                    );
                }

                ctx.restore();
            }

            private drawDimOverlay(): void {
                if (this.dimOpacity <= 0)
                    return;

                const gradient = this.ctx.createLinearGradient(
                    0, 0, this.width, 0
                );

                gradient.addColorStop(0.5, "rgba(0, 0, 0, 1)");
                gradient.addColorStop(0.75, "rgba(0, 0, 0, 0)");

                this.ctx.save();
                this.ctx.globalAlpha = this.dimOpacity;
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(0, 0, this.width, this.height);
                this.ctx.restore();
            }

            private drawCursorGlow(): void {
                if (this.glowOpacity <= 0)
                    return;

                const size = CURSOR_GLOW_SIZE;

                this.ctx.save();
                this.ctx.globalAlpha = this.glowOpacity;

                this.radial(
                    this.cursorX,
                    this.cursorY,
                    size,
                    size,
                    [
                        [0.6, 0],
                        [0.8, 0x40],
                        [1, 0],
                    ]
                );

                this.ctx.restore();
            }

            private render(time: number): void {
                const ctx = this.ctx;

                ctx.clearRect(0, 0, this.width, this.height);

                if (this.width <= 0 || this.height <= 0)
                    return;

                // Match the original z-order:
                // beam -> star -> flare -> dim -> cursor glow.
                this.drawBeam();
                this.drawCenterStar();
                this.drawFlare();
                this.drawDimOverlay();
                this.drawCursorGlow();
            }

            public destroy(): void {
                cancelAnimationFrame(this.animationFrame);
                this.animationFrame = 0;

                this.resizeObserver.disconnect();

                this.root.removeEventListener("pointerdown", this.onPointerMove);
                this.root.removeEventListener("pointermove", this.onPointerMove);
                this.root.removeEventListener("pointerleave", this.onPointerLeave);
                this.root.removeEventListener("pointercancel", this.onPointerLeave);

                this.ctx.clearRect(0, 0, this.width, this.height);
            }
        }

            onMount(() => {
        		const scene = new LightSceneHeader(lightSceneHeader);

        		return () => scene.destroy();
        	});



        type Wallpaper = { title: string; variant: string; src: string; group: string };

        const wallpapers: Wallpaper[] = [
            { title: 'Bloom', variant: 'Crimson - Light', src: './rebound/wallpapers/WallpaperCrimsonLight.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Crimson - Dark', src: './rebound/wallpapers/WallpaperCrimsonDark.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Cyan - Light', src: './rebound/wallpapers/WallpaperCyanLight.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Cyan - Dark', src: './rebound/wallpapers/WallpaperCyanDark.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Blue - Light', src: './rebound/wallpapers/WallpaperLight.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Blue - Dark', src: './rebound/wallpapers/WallpaperDark.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Purple - Light', src: './rebound/wallpapers/WallpaperPurpleLight.png', group: 'Bloom' },
            { title: 'Bloom', variant: 'Purple - Dark', src: './rebound/wallpapers/WallpaperPurpleDark.png', group: 'Bloom' },
            { title: 'Reborn', variant: 'Light', src: './rebound/wallpapers/WallpaperRebornLight.png', group: 'Reborn' },
            { title: 'Reborn', variant: 'Dark', src: './rebound/wallpapers/WallpaperRebornDark.png', group: 'Reborn' },
            { title: 'Sphere', variant: 'Light', src: './rebound/wallpapers/WallpaperSphereLight.png', group: 'Sphere' },
            { title: 'Sphere', variant: 'Dark', src: './rebound/wallpapers/WallpaperSphereDark.png', group: 'Sphere' },
            { title: 'Sphere', variant: 'Community edition', src: './rebound/wallpapers/WallpaperSphereCommunity.png', group: 'Sphere' }
        ];

        let selectedWallpaper = -1;
        $: currentWallpaper = selectedWallpaper >= 0 ? wallpapers[selectedWallpaper] : null;

        function showWallpaper(index: number) {
            selectedWallpaper = index;
        }

        function moveWallpaper(direction: number) {
            if (selectedWallpaper < 0) return;
            selectedWallpaper = (selectedWallpaper + direction + wallpapers.length) % wallpapers.length;
        }

        function closeWallpaper() {
            selectedWallpaper = -1;
        }

        function handleGalleryKey(event: KeyboardEvent) {
            if (selectedWallpaper < 0) return;
            if (event.key === 'Escape') closeWallpaper();
            if (event.key === 'ArrowLeft') moveWallpaper(-1);
            if (event.key === 'ArrowRight') moveWallpaper(1);
        }

        // Set these to the published architecture-specific destinations before deployment.
        // The existing download page remains the safe fallback until those URLs are confirmed.
        const downloadTargets = {
            store: '',
            x64: 'https://ivirius.com/download/rebound/',
            arm64: 'https://ivirius.com/download/rebound/'
        };

        function downloadImage(url: string) {
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = url.split('/').pop() ?? 'wallpaper.png';
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
        }
</script>

<svelte:head>
    <title>Rebound — Ivirius Community</title>
    <meta name="description" content="A Windows 11 modernization project bringing native WinUI experiences to more of the operating system." />
    <meta name="author" content="Ivirius Community" />
    <meta name="theme-color" content="#ab72d3" />
    <meta property="og:title" content="Rebound - Ivirius Community" />
    <meta property="og:description" content="Modern Windows experiences, built with WinUI." />
    <meta property="og:image" content="https://ivirius.com/rebound/wallpapers/WallpaperSphereDark.png" />
    <meta property="og:image:secure_url" content="https://ivirius.com/rebound/wallpapers/WallpaperSphereDark.png" />
    <meta property="og:image:alt" content="Rebound wallpaper" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1600" />
    <meta property="og:image:height" content="900" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://ivirius.com/rebound" />
    <meta property="og:site_name" content="Ivirius Community" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="https://ivirius.com/rebound/wallpapers/WallpaperSphereDark.png" />
    <style>
        :root {
            --fds-accent-light-3: 282, 45%, 85% !important;
            --fds-accent-light-2: 276, 50%, 73% !important;
            --fds-accent-light-1: 282, 42%, 57% !important;
            --fds-accent-base: 287, 45%, 48% !important;
            --fds-accent-dark-1: 280, 49%, 41% !important;
            --fds-accent-dark-2: 280, 45%, 35% !important;
            --fds-accent-dark-3: 276, 45%, 26% !important;
        }
    </style>
</svelte:head>

<svelte:window onkeydown={handleGalleryKey} />

<div class="light-scene-header" id="light-scene-header" bind:this={lightSceneHeader}>
    <img class="light-scene-background" src="./home-page/FluidTexturesHomePage.png" alt="" aria-hidden="true" />
    <canvas class="light-scene-canvas" aria-hidden="true"></canvas>
    <div class="light-scene-content">
        <section class="scene-title">
            <h1>Rebound</h1>
        </section>
    </div>
</div>

<main>
    <section class="intro section-width" aria-labelledby="intro-title">
        <div class="intro-copy">
            <h2 id="intro-title">Modern Windows.<br />WinUI everywhere.</h2>
            <p class="intro-lead">Rebound is a Windows 11 modernization project that replaces legacy and unmaintained applications with modern, native implementations built using WinUI and Fluent Design.</p>
            <p>Our goal is a more consistent Windows experience: modern apps, proper integration, and improved functionality, leveraging native Windows platforms and Fluent Design.</p>
            <div class="intro-actions">
                <Fluent.Button variant="accent" onclick={()=> document.getElementById('downloads')?.scrollIntoView({ behavior: 'smooth' })}>Get Rebound</Fluent.Button>
                <Fluent.Button onclick={()=> window.open('https://github.com/IviriusCommunity/Rebound/', '_blank', 'noopener')}>View source</Fluent.Button>
            </div>
        </div>
        <figure class="hub-preview">
            <img src="/rebound/ReboundHubScreenshot.webp" alt="Rebound Hub application window" fetchpriority="high" />
        </figure>
    </section>

    <section class="comparison-section" aria-labelledby="comparison-title">
        <div class="section-width section-heading">
            <h2 id="comparison-title">See the difference.</h2>
            <p>Move the divider to compare the original Control Panel with Rebound’s WinUI replacement.</p>
        </div>
        <div class="comparison-wrap">
            <div class="slider-container" bind:this={container} style="--before-width: {position}%">
                <div class="after"><img src="./rebound/newControlPanel.png" alt="Rebound's modern Control Panel replacement" /></div>
                <div class="before"><img src="./rebound/oldControlPanel.png" alt="The classic Windows Control Panel" /></div>
                <span class="compare-label compare-label-before">Classic</span>
                <span class="compare-label compare-label-after">Rebound</span>
                <div class="slider" bind:this={slider} onpointerdown={startDrag} onpointermove={onDrag} onpointerup={stopDrag} onpointercancel={stopDrag} role="slider" aria-label="Control Panel comparison" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(position)} tabindex="0">
                    <div class="slider-handle"><span></span></div>
                </div>
            </div>
        </div>
    </section>

    <section class="downloads-section section-width" id="downloads" aria-labelledby="downloads-title">
        <div class="section-heading">
            <h2 id="downloads-title">Get Rebound.</h2>
            <p>Choose your preferred installation method from the options below.</p>
        </div>
        <div class="download-options">
            <article class="download-option download-store">
                <div>
                    <h3>Microsoft Store</h3>
                    <p>Purchase Rebound through the Microsoft Store; this is a great way to support our work.</p>
                </div>
                {#if downloadTargets.store}
                <Fluent.Button variant="accent" onclick={()=> window.open(downloadTargets.store, '_blank', 'noopener')}>Open Store</Fluent.Button>
                {:else}
                <Fluent.Button disabled onclick={() => window.location.href = "./download/rebound"}>Coming soon</Fluent.Button>
                {/if}
            </article>
            <article class="download-option">
                <div>
                    <h3>x64 installer</h3>
                    <p>For standard Intel and AMD 64-bit Windows PCs.</p>
                </div>
                <Fluent.Button variant="accent" onclick={() => window.location.href = "./download/rebound/x64"}>Download x64</Fluent.Button>
            </article>
            <article class="download-option">
                <div>
                    <h3>ARM64 installer</h3>
                    <p>For Windows devices powered by ARM processors, such as Copilot+ PCs on Snapdragon.</p>
                </div>
                <Fluent.Button variant="accent" onclick={() => window.location.href = "./download/rebound/ARM64"}>Download ARM64</Fluent.Button>
            </article>
        </div>
        <p class="download-note">Rebound is designed for Windows 11 and later. It is recommended to use one of the latest builds to ensure proper compatibility. Read the <a href="/docs/rebound/getting-started/installing-rebound">installation guide</a> before installing.</p>
    </section>

    <section class="details-section" aria-labelledby="details-title">
        <div class="section-width">
            <div class="section-heading">
                <h2 id="details-title">A proper rewrite.</h2>
                <p>Rebound replaces outdated apps and tools rather than simply changing their appearance.</p>
            </div>
            <div class="details-layout">
                <article class="detail-item">
                    <h3>Why a rewrite?</h3>
                    <p>Restyling existing applications is problematic. It relies on modifying how applications render their interfaces, introducing compatibility issues and unpredictable behavior. Rebound takes a less invasive approach by redirecting target applications to purpose-built alternatives while keeping the integration layer small.</p>
                </article>
                <article class="detail-item">
                    <h3>The technical side</h3>
                    <p>Under the hood, Rebound uses application redirection and system integration mechanisms to route supported application launches to their respective replacements.</p>
                </article>
                <article class="detail-item">
                    <h3>Your workflow, your choice</h3>
                    <p>Rebound doesn't dictate how you use Windows. Its replacements are optional, original applications remain accessible, and you can choose which mods you want to enable.</p>
                </article>
                <article class="detail-item">
                    <h3>Reliability first</h3>
                    <p>Rebound is designed to fail safely. Integration components are wrapped in safeguards, and failures trigger controlled shutdowns rather than leaving applications in an inconsistent state. The goal is simple: background mods should never get in the way of your work.</p>
                </article>
                <article class="detail-item">
                    <h3>Native WinUI</h3>
                    <p>Rebound replacements are built using UWP and WinUI, following Fluent Design guidelines and good practices. They're designed to feel like a natural part of the operating system, because proper integration is a key part of functionality.</p>
                </article>
                <article class="detail-item">
                    <h3>Standalone applications</h3>
                    <p>Each replacement is an independent application, not an overlay on top of an existing program. This gives us control over the entire experience, eliminates dependencies on another application's runtime, and lets us develop features without inheriting limitations.</p>
                </article>
                <article class="detail-item">
                    <h3>Windows remains intact</h3>
                    <p>Rebound doesn't overwrite the applications you already use. When you need the original tool, you can launch it directly through the pizza button and switch back whenever you want. Rebound is designed to coexist with Windows instead of permanently modifying its core components.</p>
                </article>
                <article class="detail-item">
                    <h3>Open source</h3>
                    <p>Rebound is free and open source. Its development is transparent, and its architecture can be inspected and contributed to by the community. Third-party applications included or referenced by the project may have their own licensing terms.</p>
                </article>
            </div>
            <p class="technical-note">Rebound integrates with Windows and supported applications through system-level mechanisms, including hooks and redirections. These techniques involve runtime modification and may introduce compatibility issues or trigger antivirus detections. Rebound is not supported on Windows 10, modified or debloated Windows installations, or Wine/Proton.</p>
        </div>
    </section>

    <section class="wallpapers-section section-width" aria-labelledby="wallpapers-title">
        <div class="section-heading wallpaper-heading">
            <h2 id="wallpapers-title">Wallpapers.</h2>
            <p>A refined collection of Rebound artwork, made by humans, for humans. Select an image to preview it, or download it in original quality.</p>
        </div>
        <div class="wallpaper-gallery">
            {#each wallpapers as wallpaper, i}
            <article class="wallpaper-item">
                <button class="wallpaper-preview" type="button" onclick={()=> showWallpaper(i)} aria-label={'Preview ' + wallpaper.title + ' ' + wallpaper.variant}>
                        <img src={wallpaper.src} alt={wallpaper.title + ' — ' + wallpaper.variant} loading="lazy" />
                    </button>
                <div class="wallpaper-caption">
                    <div>
                        <h3>{wallpaper.title}</h3>
                        <p>{wallpaper.variant}</p>
                    </div>
                    <Fluent.Button onclick={()=> downloadImage(wallpaper.src)}>Download</Fluent.Button>
                </div>
            </article>
            {/each}
        </div>
    </section>

    <section class="community-section" aria-labelledby="community-title">
        <div class="section-width community-inner">
            <div class="community-copy">
                <h2 id="community-title">Built by the community.</h2>
                <p>Rebound grows through people who build, test, document, and share feedback. Contributions of any size help move the project forward.</p>
                <Fluent.Button variant="accent" onclick={()=> window.open('https://github.com/IviriusCommunity/Rebound/', '_blank', 'noopener')}>Contribute on GitHub</Fluent.Button>
            </div>
            <div class="contributors" aria-label="Rebound contributors">
                {#each contributors as contributor (contributor.id)}
                <a class="contributor" href={contributor.html_url} target="_blank" rel="noopener noreferrer" title={contributor.login}>
                    <img src={contributor.avatar_url} alt="" loading="lazy" />
                    <span>{contributor.login}</span>
                    <small>{contributor.contributions} contributions</small>
                </a>
                {/each}
            </div>
        </div>
    </section>
</main>

{#if currentWallpaper}
<div class="wallpaper-lightbox" role="dialog" aria-modal="true" aria-label="Wallpaper preview" onclick={(event)=> { if (event.target === event.currentTarget) closeWallpaper(); }}>
    <div class="lightbox-content">
        <div class="lightbox-toolbar">
            <div><strong>{currentWallpaper.title}</strong><span>{currentWallpaper.variant}</span></div>
            <Fluent.Button onclick={closeWallpaper}>Close</Fluent.Button>
        </div>
        <img class="lightbox-image" src={currentWallpaper.src} alt={currentWallpaper.title + ' — ' + currentWallpaper.variant} />
        <div class="lightbox-controls">
            <Fluent.Button onclick={()=> moveWallpaper(-1)}>Previous</Fluent.Button>
            <Fluent.Button variant="accent" onclick={()=> downloadImage(currentWallpaper.src)}>Download wallpaper</Fluent.Button>
            <Fluent.Button onclick={()=> moveWallpaper(1)}>Next</Fluent.Button>
        </div>
    </div>
</div>
{/if}

<style>
    :global(*) { box-sizing: border-box; }
    :global(html) { scroll-behavior: smooth; }
    :global(body) { margin: 0; }
    main { overflow: clip; }
    .section-width { width: min(1200px, calc(100% - 64px)); margin-inline: auto; }
    .light-scene-header { touch-action: pan-y; --scene-accent-color: var(--system-accent-color, #b18ffa); position: relative; isolation: isolate; overflow: hidden; width: 100%; min-height: 180px; }
    .light-scene-content { position: relative; z-index: 1; }
    .light-scene-canvas { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; pointer-events: none; }
    .light-scene-background { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: blur(12px); transform: scale(1.05); z-index: -2; }
    .light-scene-header::before { content: ''; position: absolute; inset: 0; background: rgba(0,0,0,.75); z-index: -1; }
    .scene-title { margin: 0; padding: 66px 24px; text-align: center; }
    .scene-title h1 { margin: 0; font-size: clamp(42px, 7vw, 72px); font-weight: 650; letter-spacing: -.045em; color: white; }
    .intro { display: grid; grid-template-columns: minmax(0, .9fr) minmax(420px, 1.1fr); align-items: center; gap: clamp(40px, 7vw, 100px); padding-block: 104px 112px; }
    .section-kicker { margin: 0 0 14px; color: var(--system-accent-color, var(--fds-text-primary)); font-size: 13px; font-weight: 600; letter-spacing: .02em; }
    .intro h2, .section-heading h2, .community-copy h2 { margin: 0; font-size: clamp(32px, 4vw, 48px); line-height: 1.08; letter-spacing: -.04em; font-weight: 650; }
    .intro-copy > p:not(.section-kicker) { max-width: 560px; line-height: 1.65; color: var(--fds-text-secondary); }
    .intro-copy .intro-lead { margin-top: 24px; font-size: 18px; color: var(--fds-text-primary) !important; }
    .intro-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
    .hub-preview { margin: 0; min-width: 0; }
    .hub-preview img { display: block; width: 100%; height: auto; object-fit: contain; }
    .hub-preview figcaption { margin-top: 12px; color: var(--fds-text-secondary); font-size: 13px; text-align: right; }
    .comparison-section { padding: 88px 0 104px; background: var(--fds-subtle-fill-secondary, var(--fds-layer-background)); }
    .section-heading { max-width: 760px; margin: 0 auto 38px; text-align: center; }
    .section-heading > p:last-child { margin: 16px auto 0; max-width: 620px; line-height: 1.6; color: var(--fds-text-secondary); }
    .comparison-wrap { width: min(1080px, calc(100% - 64px)); margin: 0 auto; }
    .slider-container { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: var(--fds-card-background-default); user-select: none; touch-action: pan-y; }
    .slider-container img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; display: block; }
    .after, .before { position: absolute; inset: 0; display: flex; justify-content: center; align-items: center; }
    .after { background: var(--fds-card-background-default); }
    .before { width: var(--before-width); overflow: hidden; background: #fff; border-right: 1px solid rgba(255,255,255,.9); }
    .before img { width: calc(100vw - 64px); max-width: 1080px; }
    .slider { position: absolute; inset: 0; cursor: ew-resize; outline: none; }
    .slider:focus-visible .slider-handle { outline: 3px solid var(--system-accent-color); outline-offset: 3px; }
    .slider-handle { position: absolute; top: 0; bottom: 0; left: var(--before-width); width: 2px; background: white; transform: translateX(-1px); display: flex; align-items: center; justify-content: center; }
    .slider-handle span { width: 42px; height: 42px; border-radius: 50%; background: white; box-shadow: 0 1px 8px #0005; position: relative; }
    .slider-handle span::before, .slider-handle span::after { content: ''; position: absolute; top: 14px; width: 8px; height: 8px; border-top: 2px solid #444; border-right: 2px solid #444; }
    .slider-handle span::before { left: 10px; transform: rotate(-135deg); }
    .slider-handle span::after { right: 10px; transform: rotate(45deg); }
    .compare-label { position: absolute; z-index: 1; top: 16px; padding: 7px 11px; background: rgba(0,0,0,.66); color: white; font-size: 12px; pointer-events: none; }
    .compare-label-before { left: 16px; } .compare-label-after { right: 16px; }
    .downloads-section { padding-block: 104px 110px; }
    .download-options { display: grid; grid-template-columns: repeat(3, 1fr); border-block: 1px solid var(--fds-divider-stroke-default); }
    .download-option { min-height: 220px; padding: 28px 24px; display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; gap: 28px; }
    .download-option + .download-option { border-left: 1px solid var(--fds-divider-stroke-default); }
    .download-option h3, .detail-item h3, .wallpaper-caption h3 { margin: 0; font-size: 19px; font-weight: 600; }
    .download-option p { margin: 10px 0 0; color: var(--fds-text-secondary); line-height: 1.5; font-size: 14px; }
    .download-note { margin: 18px 0 0; color: var(--fds-text-secondary); font-size: 13px; }
    .download-note a { color: var(--fds-text-primary); }
    .details-section { padding: 100px 0; background: var(--fds-subtle-fill-secondary, var(--fds-layer-background)); }
    .details-layout { display: grid; grid-template-columns: repeat(2, 1fr); column-gap: 72px; }
    .detail-item { padding: 26px 0 28px; border-top: 1px solid var(--fds-divider-stroke-default); }
    .detail-item p { margin: 10px 0 0; max-width: 520px; color: var(--fds-text-secondary); line-height: 1.65; }
    .technical-note { max-width: 850px; margin: 32px 0 0; padding-top: 20px; border-top: 1px solid var(--fds-divider-stroke-default); color: var(--fds-text-secondary); font-size: 13px; line-height: 1.6; }
    .wallpapers-section { padding-block: 110px 120px; }
    .wallpaper-heading { margin-bottom: 48px; }
    .wallpaper-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 34px 22px; }
    .wallpaper-item { min-width: 0; }
    .wallpaper-preview { display: block; width: 100%; padding: 0; border: 0; background: transparent; cursor: zoom-in; overflow: hidden; border-radius: 8px; }
    .wallpaper-preview img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; transition: transform 180ms ease; }
    .wallpaper-preview:hover img { transform: scale(1.025); }
    .wallpaper-preview:focus-visible { outline: 2px solid var(--system-accent-color); outline-offset: 4px; }
    .wallpaper-caption { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-top: 13px; }
    .wallpaper-caption h3 { font-size: 15px; }
    .wallpaper-caption p { margin: 4px 0 0; color: var(--fds-text-secondary); font-size: 13px; }
    .community-section { padding: 92px 0; background: var(--fds-subtle-fill-secondary, var(--fds-layer-background)); }
    .community-inner { display: grid; grid-template-columns: minmax(260px, .75fr) minmax(0, 1.25fr); gap: 64px; align-items: start; }
    .community-copy > p:not(.section-kicker) { max-width: 420px; margin: 18px 0 24px; line-height: 1.6; color: var(--fds-text-secondary); }
    .contributors { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .contributor { min-width: 0; display: grid; grid-template-columns: 40px minmax(0, 1fr); align-items: center; column-gap: 12px; padding: 12px; text-decoration: none; color: var(--fds-text-primary); background: var(--fds-card-background-default); }
    .contributor img { grid-row: span 2; width: 40px; height: 40px; border-radius: 50%; }
    .contributor span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
    .contributor small { color: var(--fds-text-secondary); font-size: 11px; }
    .contributor:hover span { text-decoration: underline; }
    .wallpaper-lightbox { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px; background: rgba(0,0,0,.88); }
    .lightbox-content { width: min(1200px, 100%); max-height: 100%; display: flex; flex-direction: column; gap: 14px; }
    .lightbox-toolbar, .lightbox-controls { display: flex; justify-content: space-between; align-items: center; gap: 12px; color: white; }
    .lightbox-toolbar > div { display: flex; flex-direction: column; gap: 3px; }
    .lightbox-toolbar span { color: #ccc; font-size: 13px; }
    .lightbox-image { display: block; width: 100%; max-height: calc(100vh - 180px); object-fit: contain; }
    @media (max-width: 800px) {
        .section-width { width: min(100% - 40px, 640px); }
        .intro { grid-template-columns: 1fr; padding-block: 72px; gap: 42px; }
        .hub-preview { max-width: 640px; }
        .comparison-section, .details-section { padding-block: 72px; }
        .comparison-wrap { width: calc(100% - 40px); }
        .download-options { grid-template-columns: 1fr; }
        .download-option { min-height: 0; padding: 24px 4px; flex-direction: row; align-items: center; }
        .download-option + .download-option { border-left: 0; border-top: 1px solid var(--fds-divider-stroke-default); }
        .details-layout { column-gap: 32px; }
        .wallpaper-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .community-inner { grid-template-columns: 1fr; gap: 38px; }
    }
    @media (max-width: 520px) {
        .scene-title { padding-block: 54px; }
        .intro h2, .section-heading h2, .community-copy h2 { font-size: 34px; }
        .details-layout { grid-template-columns: 1fr; }
        .wallpaper-gallery { grid-template-columns: 1fr; gap: 26px; }
        .wallpaper-caption { align-items: flex-end; }
        .contributors { grid-template-columns: 1fr; }
        .download-option { align-items: flex-start; flex-direction: column; }
        .lightbox-controls { flex-wrap: wrap; justify-content: center; }
        .wallpaper-lightbox { padding: 14px; }
    }
    @media (prefers-reduced-motion: reduce) {
        :global(html) { scroll-behavior: auto; }
        .wallpaper-preview img { transition: none; }
    }
</style>
