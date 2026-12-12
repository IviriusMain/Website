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

        function downloadImage(url) {
            const a = document.createElement('a');
            a.href = url;
            a.download = url.split('/').pop();
            a.click();
        }
</script>

<!--Head-->
<svelte:head>
    <title>Ivirius Community - Rebound</title>
    <meta name="description" content="Windows 11 modernization project. #bringwinuieverywhere" />
    <meta name="author" content="Ivirius Community" />
    <meta name="theme-color" content="#8d00d3" />

    <meta property="og:title" content="Ivirius Community - Rebound" />
    <meta property="og:description" content="Windows 11 modernization project. #bringwinuieverywhere" />
    <meta property="og:image" content="https://ivirius.com/rebound/wallpapers/WallpaperSphereDark.png" />
    <meta property="og:image:secure_url" content="https://ivirius.com/rebound/wallpapers/WallpaperSphereDark.png" />
    <meta property="og:image:alt" content="Rebound" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1600" />
    <meta property="og:image:height" content="900" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://ivirius.com/" />
    <meta property="og:site_name" content="Ivirius Community" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="https://ivirius.com/rebound/wallpapers/WallpaperSphereDark.png" />
</svelte:head>

<div style="height: auto;" class="light-scene-header" id="light-scene-header" bind:this={lightSceneHeader}>
    <img class="light-scene-background" src="./home-page/FluidTexturesHomePage.png" alt="" aria-hidden="true" />
    <canvas class="light-scene-canvas" aria-hidden="true"></canvas>
    <div class="light-scene-content">
        <section style="
    margin: 96px 32px; font-size: 24px;
    text-align: center;">

            <h1>Rebound</h1>
        </section>
    </div>
</div>

<section class="rebound-intro">

    <p>
        Rebound is a Windows 11 modernization project focused on bringing WinUI everywhere in the operating system by replacing legacy or unmaintained applications with modern, native implementations built using WinUI and Fluent Design.
    </p>

    <p>
        Our vision for Windows 11 is a consistent OS with modern apps everywhere, extended customization, and additional features for both convenience and control. We believe that consumers and power users alike deserve to have a consistent operating system, and we want to provide as much customizability and consistency as possible while keeping it fast, lightweight, native, safe, and easy to use for everyone.
    </p>
    <p>
        Below you can see a comparison between Windows' old Control Panel app and Rebound's modernized equivalent. Not a concept; it's 100% real and fully functional!
    </p>
</section>
<div style="margin: 0 32px;">
    <div class="slider-container" bind:this={container} style="--before-width: {position}%;">
        <div class="after">
            <img src="./rebound/newControlPanel.png" />
        </div>
        <div class="before">
            <img src="./rebound/oldControlPanel.png" />
        </div>
        <div class="slider" bind:this={slider} on:pointerdown={startDrag} on:pointermove={onDrag} on:pointerup={stopDrag} on:pointercancel={stopDrag} role="slider" aria-label="Comparison slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(position)} tabindex="0">
            <div class="slider-handle"></div>
        </div>
    </div>
</div>

<div style="display: flex; justify-content: center; align-items: center;">
    <div style="display: flex; margin: 50px auto 30px auto; gap: 8px;">
        <Fluent.Button style="width: 120px;" onclick={()=>
            (window.location.href = 'https://ivirius.com/download/rebound/')} variant="accent">Download
        </Fluent.Button>
        <Fluent.Button style="width: 120px;" onclick={()=>
            (window.location.href = 'https://github.com/IviriusCommunity/Rebound/')}>Contribute
        </Fluent.Button>
    </div>
</div>

<div class="cards-container" style="margin-top: 20px;">
    <div class="card" style="height: 200px;">
        <div class="card-content">
            <div>
                <h2 class="card-title">Safe, reliable</h2>
                <p class="card-description">
                    Rebound does not modify system files. Instead, it uses API hooking via DLL injection to change the behavior of specific apps and actions across the OS. All the hooks have proper fallbacks and are built to last for as long as you need to use your computer. These hooks are reverted as soon as the Rebound Service Host dies to ensure there are no traces left that could cause instability.
                </p>
            </div>
        </div>
    </div>
    <div class="card" style="height: 200px;">
        <div class="card-content">
            <div>
                <h2 class="card-title">A proper rewrite</h2>
                <p class="card-description">
                    Instead of modifying the UI of existing programs, Rebound apps are built from scratch as individual and standalone. We prefer this method over restyling existing app as it is more stable and reliable than hooking into Win32 drawing APIs.
                </p>
            </div>
        </div>
    </div>
    <div class="card" style="height: 200px;">
        <div class="card-content">
            <div>
                <h2 class="card-title">100% WinUI</h2>
                <p class="card-description">
                    All Rebound apps are built with either UWP or WinUI and are engineered to follow Fluent Design guidelines closely. Additionally, Rebound apps come with experimental system composition support, which can lower resource usage and ensures better visuals. Note that some Windows builds do not support system composition for WinUI, and Rebound apps won't open with this flag enabled on these versions.
                </p>
            </div>
        </div>
    </div>
    <div class="card" style="height: 200px;">
        <div class="card-content">
            <div>
                <h2 class="card-title">Failsafes (just in case)</h2>
                <p class="card-description">
                    If you really need the legacy version of an app that Rebound replaced but you don't want to turn the mod off, press the pizza button and the legacy app will be opened. This is a failsafe in case Rebound hits a wall in terms of functionality.
                </p>
            </div>
        </div>
    </div>
    <div class="card" style="height: 200px;">
        <div class="card-content">
            <div>
                <h2 class="card-title">Exclusive to Windows 11 and above</h2>
                <p class="card-description">
                    To ensure the best experience for you and to avoid a maintenance burden, Rebound is only built to work on Windows 11 and future versions. We do not offer support for Rebound on Windows 10 machines.
                </p>
            </div>
        </div>
    </div>
    <div class="card" style="height: 200px;">
        <div class="card-content">
            <div>
                <h2 class="card-title">Free and Open Source</h2>
                <p class="card-description">
                    This project is 100% free and open source, available on GitHub. Note that some featured apps may not be free or open source, please consult with 3rd party app providers.
                </p>
            </div>
        </div>
    </div>

    <!-- Add more cards as needed -->
</div>

<h1 style="text-align: center; padding: 0 24px; font-size: 40px; margin-top: 30px;">
    Built by the community
</h1>
<p style="display: flex; justify-content: center; text-align: center; font-size: 16px; margin: 0 25px 30px 25px;">
    Want your GitHub profile to show up here? Contribute to Rebound!
</p>

<div id="contributors-panel-wrapper">
    <div id="contributors-panel" style="display: flex; gap: 8px; flex-wrap: wrap; padding: 20px; max-width: 1800px;">
        {#each contributors as contributor (contributor.id)}
        <!-- Data Template -->
        <div class="contributor">
            <img class="contributor-avatar" src={contributor.avatar_url} alt={contributor.login} />
            <div>
                <div class="contributor-name">{contributor.login}</div>
                <div class="contributor-contributions">Contributions: {contributor.contributions}</div>
            </div>
        </div>
        {/each}
    </div>
</div>

<h1 style="text-align: center; padding: 0 24px; font-size: 40px; margin-top: 30px;">
    Wallpapers
</h1>
<p style="display: flex; justify-content: center; text-align: center; font-size: 16px; margin: 0 25px 30px 25px;">
    Enjoy this collection of wallpapers we made for you, designed entirely by hand, without the use of generative artificial intelligence.
</p>
<div class="cards-container" style="margin-top: 20px;">
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperCrimsonLight.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Crimson (Light)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperCrimsonLight.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperCrimsonDark.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Crimson (Dark)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperCrimsonDark.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperCyanLight.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Cyan (Light)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperCyanLight.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperCyanDark.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Cyan (Dark)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperCyanDark.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperLight.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Blue (Light)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperLight.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperDark.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Blue (Dark)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperDark.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperPurpleLight.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Purple (Light)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperPurpleLight.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperPurpleDark.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Bloom - Purple (Dark)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperPurpleDark.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperRebornLight.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Reborn (Light)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperRebornLight.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperRebornDark.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">Reborn (Dark)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperRebornDark.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperSphereLight.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">v0.0.11 Celebration (Light)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperSphereLight.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperSphereDark.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">v0.0.11 Celebration (Dark)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperSphereDark.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
    <div class="card" style="height: 360px;">
        <img src="./rebound/wallpapers/WallpaperSphereCommunity.png" alt="Card Image" class="card-image" />
        <div class="card-content">
            <div>
                <h2 class="card-title">v0.0.11 Celebration (Community Edition)</h2>
            </div>
            <div class="card-footer">
                <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> downloadImage('./rebound/wallpapers/WallpaperSphereCommunity.png')}>Download</Fluent.Button>
            </div>
        </div>
    </div>
</div>
<style>
    * {
    		box-sizing: border-box;
    	}
    	.slider-container {
        position: relative;
        width: 100%;
        max-width: 1000px;
        aspect-ratio: 16 / 9;
        border-radius: 8px;
        border: 1px solid var(--fds-divider-stroke-default);
        user-select: none;
        overflow: hidden;
        margin: 50px auto 0;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
    }

    .slider-container img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
    }
    	.after {
    		position: absolute;
    		inset: 0;
    		background: var(--fds-card-background-default); /* Red */
    		display: flex;
    		justify-content: center;
    		align-items: center;
    		font-size: 24px;
    		flex-direction: column;
    		z-index: 0; /* Behind everything */
    	}
    	.before {
    		position: absolute;
    		inset: 0;
    		background: #ffffff; /* Green */
    		display: flex;
    		justify-content: center;
    		align-items: center;
    		color: white;
    		flex-direction: column;
    		font-size: 24px;
    		z-index: 1; /* Above the 'After' div */

    		/* The magic! This clips "Before" instead of resizing it */
        clip-path: inset(0 calc(100% - var(--before-width)) 0 0);
        pointer-events: none;
    	}
    .slider {
        position: absolute;
        top: 0;
        bottom: 0;
        left: var(--before-width);
    		background: var(--fds-solid-background-base);
        width: 12px;

        transform: translateX(-50%);

        display: flex;
        align-items: center;
        justify-content: center;

        cursor: ew-resize;
        touch-action: none;
        user-select: none;

        z-index: 2;
    }

    .slider-handle {
        width: 4px;
        height: 24px;

        border-radius: 2px;

        background: var(--fds-control-strong-fill-default);
    }

    	/* Classic Win32 Button */
    	.win32-button {
    		font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    		font-size: 12px;
    		padding: 3px 6px;
    		width: 80px;
    		border: 1px solid #d0d0d0;
    		border-radius: 4px;
    		background: #fdfdfd;
    		color: black;
    		text-shadow: 0px 1px 0px white;
    		cursor: pointer;
    		outline: none;
    		transition: all 0.1s ease-in-out;
    	}

    	/* Hover state */
    	.win32-button:hover {
    		background: #e0eef9;
    		border: 1px solid #0078d4;
    	}

    	/* Active (pressed) state */
    	.win32-button:active {
    		border-color: #005499;
    		background: #cce4f7;
    	}

    	/* Disabled state */
    	.win32-button:disabled {
    		color: #888;
    		background: #e0e0e0;
    		border-color: #c0c0c0;
    		box-shadow: none;
    		cursor: default;
    	}
    	/* Classic Win32 Button */
    	.win32-selected-button {
    		font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    		font-size: 12px;
    		padding: 3px 6px;
    		width: 80px;
    		border: 1px solid #0078d4;
    		border-radius: 4px;
    		background: #fdfdfd;
    		color: black;
    		text-shadow: 0px 1px 0px white;
    		cursor: pointer;
    		outline: none;
    		transition: all 0.1s ease-in-out;
    	}

    	/* Hover state */
    	.win32-selected-button:hover {
    		background: #e0eef9;
    		border: 1px solid #0078d4;
    	}

    	/* Active (pressed) state */
    	.win32-selected-button:active {
    		border-color: #005499;
    		background: #cce4f7;
    	}

    	/* Disabled state */
    	.win32-selected-button:disabled {
    		color: #888;
    		background: #e0e0e0;
    		border-color: #c0c0c0;
    		box-shadow: none;
    		cursor: default;
    	}

    	.input-container {
    		position: relative;
    		display: flex;
    	}

    	input[type='text'] {
    		width: 100%;
    		padding-right: 30px; /* Give space for the chevron */
    	}

    	.chevron {
    		position: absolute;
    		top: 50%;
    		right: -6px; /* Position the chevron 10px from the right */
    		transform: translateY(-50%); /* Vertically center the chevron */
    		font-size: 18px; /* Chevron size */
    		color: #888; /* Chevron color */
    	}

            	/* Cards Container Layout */
            	.cards-container {
            		display: flex;
            		flex-wrap: wrap;
            		gap: 16px;
            		justify-content: center;
            		align-items: center;
            		padding: 20px;
            	}

            	/* Individual Card Styles */
            	.card {
            		width: 500px;
            		height: 480px;
            		display: flex;
            		flex-direction: column;
            		border-radius: 8px;
            		border: 1px solid var(--fds-card-stroke-default);
            		box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            		overflow: hidden;
            		background: var(--fds-control-fill-default);
            		transition: transform 0.3s ease;
            	}
            	.card:hover {
            		transform: scale(1.02);
            	}
            	.card-image {
            		width: 100%;
            		height: 240px;
            		object-fit: cover;
            		border-radius: 0px;
            	}

            	.card-content {
            		flex: 1;
            		padding: 16px;
            		display: flex;
            		flex-direction: column;
            		justify-content: space-between;
            	}

            	.card-title {
            		margin-top: -4px;
            		font-size: 1.5em;
            		font-weight: bold;
            	}

            	.card-description {
            		flex-grow: 1;
            		margin: 10px 0;
            		font-size: small;
            	}

            	.card-footer {
            		background: var(--fds-control-fill-disabled);
            		margin: -16px;
            		padding: 16px;
            		gap: 8px;
            		display: flex;
            		justify-content: flex-end;
            		align-items: center;
            	}

    	#contributors-panel-wrapper {
    		display: flex;
    		justify-content: center; /* Horizontally center the content */
    		align-items: center; /* Vertically center the content */
    		width: 100%; /* Take up the full width of the viewport */
    	}

    	#contributors-panel {
    		display: flex;
    		gap: 8px;
    		flex-wrap: wrap;
    		padding: 20px;
    		justify-content: center; /* Center items horizontally within the panel */
    	}

    .contributor {
        display: flex;
        flex-direction: row;
        align-items: center;
        width: min(200px, 100%);
        text-align: left;
        border: 1px solid var(--fds-card-stroke-default);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        padding: 12px;
        border-radius: 4px;
        background-color: var(--fds-control-fill-default);
        gap: 8px;
    }

    .contributor-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .contributor-name {
        font-size: 14px;
        margin-top: 0;
    }

    .contributor-contributions {
        font-size: 10px;
        margin-top: 4px;
        opacity: 0.8;
    }

    @media (max-width: 700px) {
        .cards-container .card {
            height: auto !important;
        }

        .cards-container .card-title {
            margin-bottom: 32px;
        }
    }

    @media (max-width: 520px) {
        #contributors-panel {
            width: 100%;
        }

        .contributor {
            width: 100%;
        }
    }

    	.rebound-intro {
        max-width: 1000px;
        padding-inline: 24px;
        margin-inline: auto;
    }

    .rebound-intro h1 {
        font-size: 40px;
        font-weight: 800;
        margin: 48px 0 16px;
        text-align: center;
    }

    .rebound-intro p {
        font-size: 16px;
        line-height: 1.5;
        margin: 32px 0 0;
    }
    .light-scene-header {
        touch-action: pan-y;
        --scene-accent-color: var(--system-accent-color, #b18ffa);

        position: relative;
        isolation: isolate;
        overflow: hidden;
        width: 100%;
        min-height: 180px;
    }

    .light-scene-content {
        position: relative;
        z-index: 1;
    }

    .light-scene-canvas {
        position: absolute;
        inset: 0;
        z-index: 2;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }

    .light-scene-background {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: blur(12px);
        transform: scale(1.05);
        z-index: -2;
    }

    .light-scene-header::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.75);
        z-index: -1;
    }
</style>
