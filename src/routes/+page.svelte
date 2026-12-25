<script lang="ts">
    import * as Fluent from 'fluent-svelte';
    import 'fluent-svelte/theme.css';
    import { goto } from '$app/navigation';
    import { onMount } from 'svelte';
    import { icons, iconTransform } from '$lib/icons';

    const editors = [
        {
            name: 'Ivirius Text Editor',
            label: 'Text Editor',
            plus: false,
            icon: '/home-page/apps/IviriusTextEditor.png',
            shot: '/home-page/ivrPreviewCard-full.webp',
            meta: 'Microsoft Store',
            description:
                'Autosave keeps your documents up to date, tabs let you work on several at once, and it supports Windows voice typing and dark mode.',
            action: { label: 'Download', href: 'https://apps.microsoft.com/detail/9mv281zzf51p' }
        },
        {
            name: 'Ivirius Text Editor Plus',
            label: 'Text Editor',
            plus: true,
            icon: '/home-page/apps/IviriusTextEditorPlus.png',
            shot: '/home-page/ivrPlusPreviewCard-full.webp',
            meta: '$2.99 · Microsoft Store',
            description:
                'Everything in Ivirius Text Editor, plus tables, drawing, generative AI writing, themes, a homepage for your workflow, vertical tabs, a ribbon and a layout you can rearrange.',
            action: { label: 'Buy for $2.99', href: 'https://apps.microsoft.com/detail/9n4t9h9182j5' }
        }
    ];

    const communities = [
        {
            name: 'Discord server',
            icon: 'discord' as const,
            href: '/discord'
        },
        {
            name: 'Fluxer server',
            icon: 'fluxer' as const,
            href: '/fluxer'
        }
    ];

    const statIcons = {
        members: 'M4.5 6.75C4.5 5.50736 5.50736 4.5 6.75 4.5C7.99264 4.5 9 5.50736 9 6.75C9 7.99264 7.99264 9 6.75 9C5.50736 9 4.5 7.99264 4.5 6.75ZM6.75 3.5C4.95507 3.5 3.5 4.95507 3.5 6.75C3.5 8.54493 4.95507 10 6.75 10C8.54493 10 10 8.54493 10 6.75C10 4.95507 8.54493 3.5 6.75 3.5ZM12.4368 15.1453C12.9748 15.3644 13.6518 15.5 14.4995 15.5C16.381 15.5 17.4213 14.8322 17.9689 14.0656C18.2335 13.6953 18.3653 13.3257 18.4313 13.0486C18.4644 12.9096 18.4814 12.7919 18.4901 12.706C18.4945 12.663 18.4969 12.6277 18.4981 12.6013C18.4987 12.5881 18.4991 12.5771 18.4993 12.5685L18.4995 12.5574L18.4995 12.5533L18.4995 12.5515L18.4995 12.55V12.5C18.4995 11.6716 17.828 11 16.9995 11H12.3711C12.6102 11.2895 12.7912 11.6288 12.8962 12H16.9995C17.2757 12 17.4995 12.2239 17.4995 12.5V12.5462L17.4993 12.5537C17.4988 12.5633 17.4977 12.5806 17.4953 12.6045C17.4904 12.6526 17.48 12.7263 17.4585 12.817C17.4151 12.9993 17.3281 13.2422 17.1552 13.4844C16.8277 13.9428 16.1181 14.5 14.4995 14.5C13.7679 14.5 13.222 14.3862 12.8132 14.219C12.7312 14.4984 12.6116 14.8153 12.4368 15.1453ZM1.5 13C1.5 11.8954 2.39543 11 3.5 11H10C11.1046 11 12 11.8954 12 13V13.0625L12 13.064L12 13.0658L12 13.0705L11.9997 13.0835C11.9995 13.0938 11.9991 13.1074 11.9983 13.1241C11.9968 13.1574 11.9939 13.2031 11.9883 13.2593C11.9772 13.3716 11.9555 13.5272 11.913 13.7118C11.8282 14.08 11.6586 14.5719 11.3176 15.0655C10.6166 16.0801 9.26315 17 6.75 17C4.23685 17 2.8834 16.0801 2.18238 15.0655C1.8414 14.5719 1.67175 14.08 1.58697 13.7118C1.54446 13.5272 1.52278 13.3716 1.5117 13.2593C1.50614 13.2031 1.50322 13.1574 1.50169 13.1241C1.50092 13.1074 1.5005 13.0938 1.50027 13.0835L1.50005 13.0705L1.50001 13.0658L1.5 13.064L1.5 13.0625V13ZM2.5 13.0602L2.50002 13.0612L2.50063 13.0781C2.50141 13.0951 2.50313 13.1233 2.50686 13.1611C2.51433 13.2368 2.52976 13.3497 2.56146 13.4874C2.62512 13.7638 2.75235 14.1312 3.00512 14.497C3.4916 15.2012 4.51315 16 6.75 16C8.98685 16 10.0084 15.2012 10.4949 14.497C10.7477 14.1312 10.8749 13.7638 10.9385 13.4874C10.9702 13.3497 10.9857 13.2368 10.9931 13.1611C10.9969 13.1233 10.9986 13.0951 10.9994 13.0781L11 13.0612L11 13.0602V13C11 12.4477 10.5523 12 10 12H3.5C2.94772 12 2.5 12.4477 2.5 13V13.0602ZM13 7.5C13 6.67157 13.6716 6 14.5 6C15.3284 6 16 6.67157 16 7.5C16 8.32843 15.3284 9 14.5 9C13.6716 9 13 8.32843 13 7.5ZM14.5 5C13.1193 5 12 6.11929 12 7.5C12 8.88071 13.1193 10 14.5 10C15.8807 10 17 8.88071 17 7.5C17 6.11929 15.8807 5 14.5 5Z',
        online: 'M5 6C5 3.79086 6.79086 2 9 2C11.2091 2 13 3.79086 13 6C13 8.20914 11.2091 10 9 10C6.79086 10 5 8.20914 5 6ZM9 3C7.34315 3 6 4.34315 6 6C6 7.65685 7.34315 9 9 9C10.6569 9 12 7.65685 12 6C12 4.34315 10.6569 3 9 3ZM2 13C2 11.8869 2.90315 11 4.00873 11L10.2572 11C10.0035 11.3071 9.7826 11.6422 9.59971 12L4.00873 12C3.44786 12 3 12.4467 3 13C3 14.3088 3.62226 15.2837 4.67262 15.9534C5.74318 16.636 7.26489 17 9 17C9.20041 17 9.39798 16.9951 9.59233 16.9855C9.7654 17.3266 9.97298 17.6472 10.2105 17.9427C9.8155 17.9811 9.41085 18 9 18C7.14526 18 5.41697 17.614 4.13499 16.7966C2.83281 15.9663 2 14.6912 2 13ZM19 14.5C19 16.9853 16.9853 19 14.5 19C12.0147 19 10 16.9853 10 14.5C10 12.0147 12.0147 10 14.5 10C16.9853 10 19 12.0147 19 14.5ZM16.8536 12.6464C16.6583 12.4512 16.3417 12.4512 16.1464 12.6464L13.5 15.2929L12.8536 14.6464C12.6583 14.4512 12.3417 14.4512 12.1464 14.6464C11.9512 14.8417 11.9512 15.1583 12.1464 15.3536L13.1464 16.3536C13.3417 16.5488 13.6583 16.5488 13.8536 16.3536L16.8536 13.3536C17.0488 13.1583 17.0488 12.8417 16.8536 12.6464Z'
    };

    const words = ['integrated', 'smooth', 'fast', 'responsive', 'full of life'];
    let word = $state(0);
    let wordWidths = $state<number[]>([]);

    onMount(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = setInterval(() => (word = (word + 1) % words.length), 2000);
        return () => clearInterval(timer);
    });

    let edition = $state(0);
    let editionTabs: HTMLButtonElement[] = [];
    let members = $state<{ total: number; online: number } | null>(null);

    function onEditionKey(event: KeyboardEvent) {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        edition = (edition + step + editors.length) % editors.length;
        editionTabs[edition]?.focus();
    }

    onMount(async () => {
        try {
            const res = await fetch('https://discord.com/api/v9/invites/uasSwW5U2B?with_counts=true');
            if (!res.ok) return;
            const data = await res.json();
            if (data.approximate_member_count) {
                members = { total: data.approximate_member_count, online: data.approximate_presence_count };
            }
        } catch {}
    });
</script>

<svelte:head>
    <title>Home - Ivirius Community</title>
    <meta name="description" content="Ivirius Community official website" />
    <meta name="author" content="Ivirius Community" />
    <meta name="theme-color" content="#74b67f" />

    <meta property="og:title" content="Home - Ivirius Community" />
    <meta property="og:description" content="Ivirius Community official website" />
    <meta property="og:image" content="https://ivirius.com/CommunityBanner.png" />
    <meta property="og:image:secure_url" content="https://ivirius.com/CommunityBanner.png" />
    <meta property="og:image:alt" content="Ivirius Community" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1600" />
    <meta property="og:image:height" content="900" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://ivirius.com/" />
    <meta property="og:site_name" content="Ivirius Community" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="https://ivirius.com/CommunityBanner.png" />
</svelte:head>

<div class="hero-wrapper">
    <main class="landing-page">
        <div class="background-layer"></div>

        <div class="landing-content">
            <div class="hero-section">
                <div class="hero-content">
                    <div class="logo-row">
                        <picture>
                            <source srcset="/rebound/Rebound.svg" media="(prefers-color-scheme: light)" />
                            <img src="/rebound/Rebound_Light.svg" alt="Rebound logo" />
                        </picture>
                        <p>Rebound</p>
                    </div>

                    <h2 style="font-size: 24px; margin-top: 16px;">Rebound v0.0.11 - A Brand New Start</h2>
                    <p style="font-size: 14px;">The first mainstream release of Rebound, rebuilt from the ground up.</p>

                    <Fluent.MenuFlyout placement="bottom" alignment="start">
                        <Fluent.Button
                            variant="accent"
                            class="download-button"
                            style="margin-top: 8px;"
                        >
                            <div style="display: flex; align-items: center; gap: 12px; padding: 4px;">
                                <span>Download Rebound Hub</span>
                            </div>
                        </Fluent.Button>

                        <svelte:fragment slot="flyout">
                            <Fluent.MenuFlyoutItem disabled onclick={() => window.location.href = "./download/rebound"}>
                                Microsoft Store
                            </Fluent.MenuFlyoutItem>

                            <Fluent.MenuFlyoutItem onclick={() => window.location.href = "./download/rebound/x64"}>
                                Windows (x64)
                            </Fluent.MenuFlyoutItem>

                            <Fluent.MenuFlyoutItem onclick={() => window.location.href = "./download/rebound/ARM64"}>
                                Windows (ARM64)
                            </Fluent.MenuFlyoutItem>
                        </svelte:fragment>
                    </Fluent.MenuFlyout>
                </div>

                <div class="hero-image-container">
                    <img class="hero-image" loading="eager" src="/rebound/ReboundHubScreenshot.webp" alt="Rebound" />
                </div>
            </div>
        </div>
    </main>
</div>

<section class="rebound" id="main-content" aria-labelledby="rebound-title">
    <header class="section-head">
        <div class="section-logo">
            <picture>
                <source srcset="/rebound/Rebound.svg" media="(prefers-color-scheme: light)" />
                <img src="/rebound/Rebound_Light.svg" width="40" height="40" alt="" />
            </picture>
            Rebound
        </div>
        <h2 id="rebound-title">Modern Windows done right. Rewritten.</h2>
        <p>
            <span class="sr-only">WinUI is meant to be integrated, smooth, fast, responsive and full of life.</span>
            <span aria-hidden="true">WinUI is meant to be <span class="swap" style:width={wordWidths[word] ? `${wordWidths[word]}px` : undefined}>{#each words as w, i}<span class:current={i === word} class:past={i === (word + words.length - 1) % words.length} bind:offsetWidth={wordWidths[i]}>{w}</span>{/each}</span>.</span>
            <br />
            Replace outdated apps with Rebound alternatives.
        </p>
    </header>

    <img class="hub-shot" src="/home-page/ReboundHub.webp" width="2145" height="1549" alt="Rebound Hub showing the Rebound page with its mandatory and optional mods" loading="lazy" decoding="async" />
</section>

<section class="editors" aria-labelledby="editors-title">
    <div class="glow glow-editor-a" aria-hidden="true"></div>
    <div class="glow glow-editor-b" aria-hidden="true"></div>

    <header class="section-head">
        <div class="section-logo"><img src="/home-page/apps/IviriusTextEditor.png" width="40" height="40" alt="" loading="lazy" />Ivirius Text Editor</div>
        <h2 id="editors-title">WordPad is deprecated. We rebuilt it in WinUI.</h2>
        <p>The #1 WinUI WordPad replacement in the Microsoft Store, in a free edition and a Plus edition.</p>
    </header>

    <div class="selector" role="tablist" aria-label="Edition">
        {#each editors as e, i}
            <button
                bind:this={editionTabs[i]}
                class="selector-item"
                class:selected={i === edition}
                class:plus={e.plus}
                role="tab"
                id="edition-tab-{i}"
                aria-selected={i === edition}
                aria-controls="edition-panel"
                tabindex={i === edition ? 0 : -1}
                onclick={() => (edition = i)}
                onkeydown={onEditionKey}
            >
                <img src={e.icon} width="20" height="20" alt="" />
                {e.label}
                {#if e.plus}<span class="plus-badge">Plus</span>{/if}
            </button>
        {/each}
    </div>

    <div class="editor-panel" role="tabpanel" id="edition-panel" aria-labelledby="edition-tab-{edition}">
        <div class="frame">
            {#each editors as e, i}
                <img src={e.shot} alt="{e.name} screenshot" class:visible={i === edition} loading="lazy" decoding="async" />
            {/each}
        </div>

        <div class="editor-details">
            {#each editors as e, i}
                <div class="editor-detail" class:visible={i === edition} inert={i !== edition}>
                    <div class="editor-copy">
                        <h3>{e.name}</h3>
                        <p>{e.description}</p>
                    </div>
                    <div class="editor-cta">
                        <span class="caption">{e.meta}</span>
                        <Fluent.Button variant="accent" href={e.action.href}>{e.action.label}</Fluent.Button>
                    </div>
                </div>
            {/each}
        </div>
    </div>
</section>

<section class="community" aria-labelledby="community-title">
    <div class="community-inner">
        <header class="section-head">
            <img class="brand-dark" src="/home-page/IviriusCommunityBrand.webp" width="282" height="60" alt="Ivirius Community" loading="lazy" />
            <div class="section-logo brand-light"><img src="/favicon.svg" width="48" height="48" alt="" loading="lazy" />Ivirius Community</div>
            <h2 id="community-title">Grow together, develop for the people.</h2>
            <p>Fluent Design is what we specialize in. If it is your passion as well, you're welcome in our community.</p>
        </header>

        <dl class="stats" class:loaded={members}>
            <div>
                <svg viewBox="0 0 20 20" width="32" height="32" fill="currentColor" aria-hidden="true"><path d={statIcons.members} /></svg>
                <dt>Members</dt>
                <dd>{members ? members.total.toLocaleString() : '0'}</dd>
            </div>
            <div>
                <svg viewBox="0 0 20 20" width="32" height="32" fill="currentColor" aria-hidden="true"><path d={statIcons.online} /></svg>
                <dt>Online now</dt>
                <dd>{members ? members.online.toLocaleString() : '0'}</dd>
            </div>
        </dl>

        <div class="community-links">
            {#each communities as c}
                <Fluent.Button href={c.href}>
                    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <path d={icons[c.icon]} transform={iconTransform[c.icon]} />
                    </svg>
                    {c.name}
                </Fluent.Button>
            {/each}
        </div>
    </div>
</section>

<style>
    :global(body) {
        background-color: var(--fds-solid-background-base);
        color: var(--fds-text-primary);
    }

    .hero-wrapper {
        position: relative;
        min-height: calc(100svh + 20px);
        height: auto;
        margin-top: -80px;
        overflow: hidden;
        display: flex;
        align-items: stretch;
        justify-content: center;
    }

    .landing-page {
        position: relative;
        width: 100%;
        min-height: inherit;
        height: auto;
        padding: 100px clamp(20px, 4vw, 64px) 48px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        background: #000;
    }

    @media (prefers-color-scheme: light) {
        .landing-page {
            background: #fff;
        }
    }

    .background-layer {
        position: absolute;
        inset: 0;
        background-image: url('/home-page/FluidTexturesHomePage.webp');
        background-size: cover;
        background-position: center;
        filter: blur(80px);
        opacity: 0.25;
        pointer-events: none;
        z-index: 0;
    }

    .landing-content {
        position: relative;
        z-index: 1;
        width: 100%;
        padding-left: clamp(20px, 4vw, 64px);
        box-sizing: border-box;
    }

    .logo-row {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: -16px;
    }

    .logo-row picture {
        display: flex;
    }

    .logo-row img {
        width: 48px;
        height: auto;
    }

    .hero-content .logo-row p {
        font-size: 34px;
        font-weight: 650;
        margin: 0;
    }

    .hero-content {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
        min-width: 0;
        margin: 0;
    }

    .hero-content h2,
    .hero-content p {
        margin: 0;
    }

    .hero-content h2 {
        font-size: clamp(1.4rem, 2.5vw, 2rem);
    }

    .hero-content p {
        font-size: clamp(0.875rem, 1.2vw, 1rem);
        opacity: 0.9;
    }

    .hero-section {
        display: grid;
        grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
        align-items: center;
        gap: clamp(24px, 3vw, 48px);
        width: 100%;
    }

    .hero-image-container {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        width: 100%;
        min-width: 0;
        height: min(75svh, 850px);
        overflow: visible;
    }

    .hero-image {
        display: block;
        width: min(150%, 1100px);
        height: 100%;
        max-width: none;
        object-fit: contain;
        object-position: left center;
        transform: translateX(4%);
    }

    @media (prefers-color-scheme: light) {
        :global(.download-button) {
            background-color: #60419d !important;
        }
        :global(.download-button:hover) {
            background-color: #6545a6 !important;
        }
        :global(.download-button:active) {
            background-color: #5b3e95 !important;
        }
    }

    @media (prefers-color-scheme: dark) {
        :global(.download-button) {
            background-color: #ad9ae5 !important;
        }
        :global(.download-button:hover) {
            background-color: #b4a2f1 !important;
        }
        :global(.download-button:active) {
            background-color: #a190d6 !important;
        }
    }

    /* Tokens for the sections below the hero */
    .rebound,
    .editors,
    .community {
        --hero-bg: #000;
        --acrylic: rgb(32 32 32 / 0.78);
        --acrylic-strong: rgb(28 28 28 / 0.86);
        --rim: rgb(255 255 255 / 0.1);
        --rim-top: rgb(255 255 255 / 0.18);
        --panel-shadow: 0 40px 80px -20px rgb(0 0 0 / 0.6), 0 2px 8px rgb(0 0 0 / 0.3);
        position: relative;
        isolation: isolate;
        overflow: hidden;
        padding: 128px clamp(16px, 4vw, 64px);
    }

    @media (prefers-color-scheme: light) {
        .rebound,
        .editors,
        .community {
            --hero-bg: #fff;
            --acrylic: rgb(249 249 249 / 0.72);
            --acrylic-strong: rgb(243 243 243 / 0.86);
            --rim: rgb(0 0 0 / 0.08);
            --rim-top: rgb(255 255 255 / 0.9);
            --panel-shadow: 0 40px 80px -20px rgb(0 0 0 / 0.22), 0 2px 8px rgb(0 0 0 / 0.08);
        }
    }

    .section-head {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        text-align: center;
        max-width: 760px;
        margin: 0 auto 56px;
    }

    .section-logo {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 8px;
        font-family: var(--fds-font-family-display);
        font-size: 28px;
        line-height: 40px;
        font-weight: 600;
    }

    .section-logo picture {
        display: flex;
    }

    .swap {
        display: inline-grid;
        justify-items: start;
        vertical-align: bottom;
        overflow: hidden;
        white-space: nowrap;
        font-weight: 600;
        color: var(--fds-text-primary);
        transition: width 350ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .swap span {
        grid-area: 1 / 1;
        width: max-content;
        opacity: 0;
        transform: translateY(100%);
    }

    .swap .past {
        transform: translateY(-100%);
        transition: transform 350ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease;
    }

    .swap .current {
        opacity: 1;
        transform: none;
        transition: transform 350ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease;
    }

    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    .section-head h2 {
        margin: 0;
        font-family: var(--fds-font-family-display);
        font-size: clamp(32px, 4.2vw, 52px);
        line-height: 1.1;
        letter-spacing: -0.02em;
        font-weight: 600;
        text-wrap: balance;
    }

    .section-head p {
        margin: 0;
        max-width: 600px;
        font-size: 17px;
        line-height: 26px;
        color: var(--fds-text-secondary);
        text-wrap: pretty;
    }

    .caption {
        font-family: var(--fds-font-family-small);
        font-size: 12px;
        line-height: 16px;
        color: var(--fds-text-secondary);
    }

    .glow {
        position: absolute;
        z-index: -1;
        border-radius: 50%;
        pointer-events: none;
        filter: blur(80px);
    }

    /* Rebound: the Hub window on the Rebound bloom wallpaper */
    .rebound {
        background:
            linear-gradient(to bottom, var(--hero-bg), color-mix(in srgb, var(--hero-bg) 82%, transparent) 340px, transparent 520px, transparent 78%, var(--fds-solid-background-base)),
            url('/home-page/bloom-Dark.webp') center / cover no-repeat;
    }

    @media (prefers-color-scheme: light) {
        .rebound {
            background:
                linear-gradient(to bottom, var(--hero-bg), color-mix(in srgb, var(--hero-bg) 82%, transparent) 340px, transparent 520px, transparent 78%, var(--fds-solid-background-base)),
                url('/home-page/bloom-Light.webp') center / cover no-repeat;
        }
    }

    /* The capture carries its own shadow, so the window itself is 1120px of this width */
    .hub-shot {
        display: block;
        width: 108%;
        max-width: 1207px;
        height: auto;
        margin: -24px 0 0 50%;
        transform: translateX(-50%);
    }

    /* Editors: one framed screenshot, glows taken from the ribbon wallpaper colours */
    .editors {
        background: var(--fds-solid-background-base);
    }

    .glow-editor-a {
        width: 52vw;
        height: 34vw;
        max-width: 780px;
        max-height: 520px;
        left: max(0px, calc(50% - 720px));
        top: 44%;
        background: radial-gradient(closest-side, rgb(226 80 170 / 0.62), transparent);
    }

    .glow-editor-b {
        width: 52vw;
        height: 34vw;
        max-width: 780px;
        max-height: 520px;
        right: max(0px, calc(50% - 720px));
        top: 52%;
        background: radial-gradient(closest-side, rgb(112 84 240 / 0.62), transparent);
    }

    @media (prefers-color-scheme: light) {
        .glow-editor-a {
            background: radial-gradient(closest-side, rgb(226 80 170 / 0.3), transparent);
        }
        .glow-editor-b {
            background: radial-gradient(closest-side, rgb(112 84 240 / 0.3), transparent);
        }
    }

    .selector {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: center;
        gap: 4px;
        margin: -24px auto 32px;
    }

    .selector-item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 40px;
        padding: 0 16px;
        border: none;
        border-radius: 4px;
        background: transparent;
        color: var(--fds-text-secondary);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
    }

    .selector-item:hover {
        background: var(--fds-subtle-fill-secondary);
        color: var(--fds-text-primary);
    }

    .selector-item.selected {
        color: var(--fds-text-primary);
        font-weight: 600;
    }

    .selector-item::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 0;
        width: 16px;
        height: 3px;
        border-radius: 2px;
        background: var(--fds-accent-default);
        transform: translateX(-50%) scaleX(0);
        transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .selector-item.selected::after {
        transform: translateX(-50%) scaleX(1);
    }

    .selector-item.plus::after {
        background: linear-gradient(90deg, #f59fd6, #a993ff);
    }

    .plus-badge {
        padding: 1px 7px 2px;
        border-radius: 4px;
        background: linear-gradient(135deg, #f7a6d9, #b49cff);
        color: #24113a;
        font-size: 12px;
        font-weight: 700;
        line-height: 18px;
        transition: box-shadow 200ms ease;
    }

    .selector-item.plus.selected .plus-badge {
        box-shadow: 0 0 0 1px rgb(255 255 255 / 0.25) inset, 0 0 18px rgb(240 130 210 / 0.55);
    }

    .selector-item:focus-visible {
        outline: 2px solid var(--fds-text-primary);
        outline-offset: -2px;
    }

    .editor-panel {
        position: relative;
        z-index: 1;
        max-width: 1120px;
        margin: 0 auto;
    }

    .frame {
        position: relative;
        aspect-ratio: 1919 / 1027;
        border-radius: 12px;
        overflow: hidden;
        background: #000;
        border: 1px solid var(--rim);
        box-shadow: inset 0 1px 0 var(--rim-top), var(--panel-shadow);
    }

    .frame img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0;
        transition: opacity 400ms ease;
    }

    .frame img.visible {
        opacity: 1;
    }

    /* Both details share one grid cell, so the taller one sets the height and nothing moves on switch */
    .editor-details {
        display: grid;
        margin-top: 32px;
    }

    .editor-detail {
        grid-area: 1 / 1;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 48px;
        opacity: 0;
        visibility: hidden;
        transition: opacity 200ms ease, visibility 0s linear 200ms;
    }

    .editor-detail.visible {
        opacity: 1;
        visibility: visible;
        transition: opacity 200ms ease 100ms, visibility 0s;
    }

    .editor-copy h3 {
        margin: 0 0 8px;
        font-family: var(--fds-font-family-display);
        font-size: 20px;
        line-height: 28px;
        font-weight: 600;
    }

    .editor-copy p {
        margin: 0;
        max-width: 62ch;
        font-size: 14px;
        line-height: 22px;
        color: var(--fds-text-secondary);
    }

    .editor-cta {
        display: flex;
        align-items: center;
        gap: 16px;
        flex: none;
        font-variant-numeric: tabular-nums;
    }

    .editor-cta :global(.button) {
        min-width: 112px;
    }

    /* Community: the sphere wallpaper from the community banner */
    .community {
        display: flex;
        min-height: max(1080px, 56.25vw);
        box-sizing: border-box;
        padding-top: 80px;
        padding-bottom: 72px;
        background:
            linear-gradient(to bottom, var(--fds-solid-background-base), transparent 30%),
            url('/home-page/SphereCommunity.webp') center 62% / cover no-repeat;
    }

    @media (prefers-color-scheme: light) {
        .community {
            background:
                linear-gradient(to bottom, var(--fds-solid-background-base), transparent 30%),
                url('/home-page/SphereLight.webp') center 62% / cover no-repeat;
        }
    }

    .community-inner {
        flex: 1;
        display: flex;
        flex-direction: column;
        width: 100%;
        max-width: 1000px;
        margin: 0 auto;
    }

    .community .section-head {
        margin-bottom: 32px;
    }

    .stats {
        display: flex;
        justify-content: center;
        gap: 56px;
        margin: 0;
        opacity: 0;
        transition: opacity 400ms ease;
    }

    .stats.loaded {
        opacity: 1;
    }

    .stats div {
        display: grid;
        grid-template-columns: auto auto;
        align-items: center;
        column-gap: 14px;
        row-gap: 2px;
    }

    .stats svg {
        grid-row: 1 / 3;
        color: var(--fds-text-secondary);
    }

    .stats dt {
        grid-area: 2 / 2;
        font-family: var(--fds-font-family-small);
        font-size: 12px;
        color: var(--fds-text-secondary);
    }

    .stats dd {
        grid-area: 1 / 2;
        margin: 0;
        font-family: var(--fds-font-family-display);
        font-size: 34px;
        line-height: 40px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    .community-links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin-top: auto;
    }

    .community-links :global(.button) {
        gap: 10px;
        min-width: 160px;
        min-height: 36px;
        backdrop-filter: blur(32px) saturate(1.5);
        -webkit-backdrop-filter: blur(32px) saturate(1.5);
    }

    .brand-dark {
        margin-bottom: 12px;
    }

    .brand-light {
        display: none;
    }

    @media (prefers-color-scheme: light) {
        .brand-dark {
            display: none;
        }

        .brand-light {
            display: flex;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .frame img,
        .editor-detail,
        .selector-item::after,
        .stats {
            transition: none;
        }
    }

    @media (max-width: 900px) {
        .hero-wrapper {
            min-height: 100svh;
        }

        .landing-page {
            padding: 110px 24px 48px;
        }

        .landing-content {
            padding-left: 0;
        }

        .hero-content {
            align-items: center;
            text-align: center;
            max-width: 650px;
            margin: 0 auto;
        }

        .hero-section {
            grid-template-columns: minmax(0, 1fr);
            gap: 28px;
        }

        .hero-image-container {
            height: min(42svh, 420px);
            justify-content: center;
            overflow: hidden;
        }

        .hero-image {
            width: 100%;
            max-width: 700px;
            object-position: center;
            transform: none;
        }

        .editor-detail {
            flex-direction: column;
            gap: 20px;
        }
    }

    @media (max-width: 640px) {
        .rebound,
        .editors,
        .community {
            padding-top: 88px;
            padding-bottom: 88px;
        }

        .section-head {
            margin-bottom: 40px;
        }

        .section-head p {
            font-size: 15px;
            line-height: 22px;
        }

        .community {
            min-height: 1000px;
            padding-top: 72px;
        }
    }

    @media (max-width: 520px) {
        .landing-page {
            padding-left: 16px;
            padding-right: 16px;
        }

        .hero-image-container {
            height: clamp(180px, 32svh, 300px);
        }

        .hero-content .logo-row {
            gap: 14px;
        }

        .logo-row img {
            width: 41px;
        }

        .hero-content .logo-row p {
            font-size: 29px;
        }
    }
</style>
