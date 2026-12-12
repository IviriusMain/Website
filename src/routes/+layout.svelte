<script>
    import './styles.css';
    import * as Fluent from 'fluent-svelte';
    import 'fluent-svelte/theme.css';
    import { slide } from 'svelte/transition';
    import { goto, afterNavigate } from '$app/navigation';
    import { page } from '$app/state';
    import { menuOpen, docsExpanded } from '$lib/menu';
    import DocsNavTree from '$lib/DocsNavTree.svelte';
    import { icons } from '$lib/icons';

    const inSection = (prefix) => {
        const path = page.url.pathname;
        return path === prefix || path.startsWith(prefix + '/');
    };

    const closeMenu = () => menuOpen.set(false);

    function openMenu() {
        docsExpanded.set(inSection('/docs'));
        menuOpen.set(true);
    }

    afterNavigate(closeMenu);

    let dragX = 0;
    let dragging = false;
    let tracking = false;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let pointerId = 0;

    function onPointerDown(e) {
        if (e.pointerType === 'mouse') return;
        tracking = true;
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        startTime = performance.now();
    }

    function onPointerMove(e) {
        if (!tracking || e.pointerId !== pointerId) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!dragging) {
            if (dx < -8 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                dragging = true;
                e.currentTarget.setPointerCapture(pointerId);
            } else if (Math.abs(dy) > 8) {
                tracking = false;
            }
        }

        if (dragging) dragX = Math.min(0, dx);
    }

    function onPointerUp() {
        if (!tracking) return;
        tracking = false;
        if (!dragging) return;

        dragging = false;
        const velocity = dragX / (performance.now() - startTime);
        const shouldClose = dragX < -80 || velocity < -0.5;
        dragX = 0;
        if (shouldClose) closeMenu();
    }
</script>

<svelte:window on:keydown={(e) => e.key === 'Escape' && closeMenu()} />

<div class="app">
    <main>
        <div class="bkgdiv" style="margin-top: 70px; flex-grow: 1;">
            <!-- Content -->
            <slot></slot>
        </div>
        <footer class="footer">
            <div class="footer-container">
                <div>
                    <h3>About Us</h3>
                    <p>
                        We are a community of passionate developers aiming to bring you the best experience on Windows 11.
                    </p>
                </div>
                <div>
                    <h3>Partners and Sponsors</h3>
                    <p>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://files.community/")}>Files</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://github.com/FireCubeStudios")}>FireCubeStudios</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://spoo.me/")}>spoo.me</Fluent.Button>
                    </p>
                </div>
                <div>
                    <h3>Social Links</h3>
                    <p>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://ivirius.com/discord")}>Discord</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://ivirius.com/fluxer")}>Fluxer</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://www.youtube.com/@ivirius-official")}>YouTube</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://x.com/IviriusOfficial")}>Twitter / X</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://bsky.app/profile/ivirius-official.bsky.social")}>BlueSky</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://www.instagram.com/ivirius.software/")}>Instagram</Fluent.Button>
                        <Fluent.Button variant="hyperlink" onclick={()=> window.open("https://github.com/IviriusCommunity")}>GitHub</Fluent.Button>
                    </p>
                </div>
            </div>
            <div class="footer-bottom">&copy; 2020 - 2026 Ivirius™ Community. All rights reserved.</div>
            <img src="/Zippy.png" style="width: 48px; margin-top:16px;" />
        </footer>

        <div class="navbar">
            <div class="navbar-bkg"></div>
            <!-- Mobile menu button first -->
            <div class="menu_button">
                <Fluent.IconButton aria-label="Open menu" aria-expanded={$menuOpen} onclick={openMenu}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M0.625 3.75a.625.625 0 0 1 0-1.25h18.75a.625.625 0 0 1 0 1.25ZM0.625 10a.625.625 0 0 1 0-1.25h18.75a.625.625 0 0 1 0 1.25ZM0.625 16.25a.625.625 0 0 1 0-1.25h18.75a.625.625 0 0 1 0 1.25Z" />
                    </svg>
                </Fluent.IconButton>
            </div>

            <div class="menu">
                <img src="/favicon.png" style="width: 40px; align-self: center; margin-left: 0px; margin-right: 0px;" alt="" />
                <p style="align-self: center; font-size: 20px; margin: 0; font-weight: 600;">
                    Ivirius Community
                </p>
                <div class="items">
                    <div style="width: 1px; height: 30px; margin-left: 15px; align-self: center; background-color: var(--fds-divider-stroke-default);"></div>
                    <Fluent.MenuBar style="color: var(--fds-text-primary);  align-self: center; align-items: center;">
                        <Fluent.MenuBarItem onclick={()=> goto('/')}>Home</Fluent.MenuBarItem>
                        <Fluent.MenuBarItem>
                            Apps and Tools
                            <svelte:fragment slot="flyout">
                                <Fluent.MenuFlyoutItem onclick={()=>
                                    (window.location.href = 'https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.textEditor} /></svg>Ivirius Text Editor</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=>
                                    (window.location.href = 'https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.textEditorPlus} /></svg>Ivirius Text Editor Plus</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/rebound')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.rebound} /></svg>Rebound
                                </Fluent.MenuFlyoutItem>
                            </svelte:fragment>
                        </Fluent.MenuBarItem>
                        <Fluent.MenuBarItem>
                            Community
                            <svelte:fragment slot="flyout">
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/docs')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.docs} /></svg>Docs</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/news')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.news} /></svg>News</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/discord')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.discord} /></svg>Discord Server</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/fluxer')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.fluxer} /></svg>Fluxer Server</Fluent.MenuFlyoutItem>
                            </svelte:fragment>
                        </Fluent.MenuBarItem>
                    </Fluent.MenuBar>
                </div>
            </div>
            <div class="contact_button">
                <Fluent.Button onclick={()=> goto('/contact')} style="color: var(--fds-text-primary); height: 32px; align-self: center; align-items: center;" variant="hyperlink" > Contact
                </Fluent.Button>
            </div>
        </div>

        {#if $menuOpen}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
            <div class="menu-scrim" onclick={closeMenu}></div>
        {/if}
        <div
            class="menu-pane"
            class:open={$menuOpen}
            class:dragging
            style:transform={dragging ? `translateX(${dragX}px)` : null}
            aria-hidden={!$menuOpen}
            inert={!$menuOpen}
            onpointerdown={onPointerDown}
            onpointermove={onPointerMove}
            onpointerup={onPointerUp}
            onpointercancel={onPointerUp}
        >
            <div class="menu-pane-header">
                <img src="/favicon.png" alt="" />
                <span>Ivirius Community</span>
                <Fluent.IconButton aria-label="Close menu" onclick={closeMenu}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M3.4 2.3 10 8.9l6.6-6.6 1.1 1.1L11.1 10l6.6 6.6-1.1 1.1L10 11.1l-6.6 6.6-1.1-1.1L8.9 10 2.3 3.4Z" />
                    </svg>
                </Fluent.IconButton>
            </div>
            <div class="menu-pane-body">
                <Fluent.ListItem href="/" selected={page.url.pathname === '/'}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.home} /></svg>Home</Fluent.ListItem>

                <div class="menu-sep"></div>
                <div class="menu-pane-label">Apps and Tools</div>
                <Fluent.ListItem href="https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US"><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.textEditor} /></svg>Ivirius Text Editor</Fluent.ListItem>
                <Fluent.ListItem href="https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US"><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.textEditorPlus} /></svg>Ivirius Text Editor Plus</Fluent.ListItem>
                <Fluent.ListItem href="/rebound" selected={inSection('/rebound')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.rebound} /></svg>Rebound</Fluent.ListItem>

                <div class="menu-sep"></div>
                <div class="menu-pane-label">Community</div>
                <button
                    type="button"
                    class="menu-parent"
                    class:selected={inSection('/docs') && !$docsExpanded}
                    aria-expanded={$docsExpanded}
                    onclick={() => docsExpanded.update((v) => !v)}
                >
                    <svg class="menu-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.docs} /></svg>
                    <span>Docs</span>
                    <svg class="menu-chevron" class:open={$docsExpanded} width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M2.5 6.875a.625.625 0 0 1 1.06-.44L10 12.86l6.44-6.43a.625.625 0 0 1 .88.88l-6.88 6.88a.625.625 0 0 1-.88 0L2.69 7.31a.625.625 0 0 1-.19-.435Z" />
                    </svg>
                </button>
                {#if $docsExpanded}
                    <div class="menu-children" transition:slide={{ duration: 200 }}>
                        <Fluent.ListItem href="/docs" selected={page.url.pathname.replace(/\/$/, '') === '/docs'}>Overview</Fluent.ListItem>
                        <DocsNavTree currentPath={page.url.pathname.replace(/\/$/, '') || '/'} />
                    </div>
                {/if}
                <Fluent.ListItem href="/news" selected={inSection('/news')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.news} /></svg>News</Fluent.ListItem>
                <Fluent.ListItem href="/discord"><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.discord} /></svg>Discord Server</Fluent.ListItem>
                <Fluent.ListItem href="/fluxer"><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.fluxer} /></svg>Fluxer Server</Fluent.ListItem>
            </div>
            <div class="menu-pane-footer">
                <Fluent.ListItem href="/contact" selected={inSection('/contact')}><svg slot="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icons.contact} /></svg>Contact</Fluent.ListItem>
            </div>
        </div>
    </main>
</div>

<style>
    .app {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      position: relative; /* needed for pseudo-element */
      overflow: clip; /* hidden would break position: sticky inside */

      /* fallback solid background */
      background: #111; /* dark mode default */
    }

    /* Light mode solid background */
    @media (prefers-color-scheme: light) {
      .app {
        background: #eee;
      }
    }

    	.footer {
    		background: var(--fds-control-fill-input-active);
    		border-top: 1px solid var(--fds-divider-stroke-default);
    		padding: 40px 20px;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		text-align: center;
    	}

    	.footer-container {
    		width: 100%;
    		max-width: 1200px;
    		display: grid;
    		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    		gap: 20px;
    	}

    	.footer h3 {
    		font-size: 1.5rem;
    		margin-bottom: 10px;
    	}

    	.footer p {
    		color: var(--fds-text-disabled);
    		text-decoration: none;
    		font-size: 1rem;
    	}

    	.footer-bottom {
    		margin-top: 20px;
    		font-size: 0.8rem;
    		color: var(--fds-text-disabled);
    	}

    	/* Responsive Design */
    	@media (max-width: 600px) {
    		.footer-container {
    			text-align: center;
    		}
    	}
    	main {
    		flex: 1;
    		display: flex;
    		flex-direction: column;
    		padding: 0px;
    		width: 100%;
    		margin: 0 auto;
    		box-sizing: border-box;
    	}

    	* {
    		margin: 0;
    		padding: 0;
    		box-sizing: border-box;
    	}

    	.navbar {
    		display: flex;
    		width: 100%;
    		border-bottom: 1px solid var(--fds-divider-stroke-default);
    		position: fixed; /* Keep it fixed in place */
    		top: 0; /* Align it to the top of the viewport */
    		padding: 10px 20px;
    		height: 70px;
    		z-index: 10; /* Ensure navbar stays on top */
    		flex-grow: 1;
    		align-items: center;
    		justify-content: center;
    		backdrop-filter: blur(15px); /* Apply blur effect behind */
    	}

    	.navbar-bkg {
    		position: absolute; /* Take it out of normal document flow */
    		top: 0;
    		left: 0;
    		right: 0;
    		bottom: 0;
    		background: var(--fds-solid-background-tertiary);
    		opacity: 0.5;
    		z-index: -1; /* Ensure background stays behind navbar */
    	}

    	.menu {
    		display: flex;
    		gap: 10px;
    		flex-wrap: wrap; /* Allows items to wrap */
    		width: 100%; /* Allow it to stretch within the limit */
    	}
    	.items {
    		display: flex;
    		flex-direction: row;
    		gap: 8px;
    	}

    	.menu_button {
    		display: none; /* hidden by default */
    		margin-right: 10px; /* optional spacing between button and logo */
    	}
    	/* Make items move to the overflow pane dynamically */
    	@media (max-width: 700px) {
    		.navbar {
    			align-items: center;
    		}

    		.menu {
    			align-self: center;
    			align-items: center;
    			height: 100%;
    		}

    		.menu img,
    		.menu p,
    		.menu_button {
    			align-self: center;
    			margin-top: 0;
    			margin-bottom: 0;
    		}
    		.items {
    			display: none;
    		}
    		.contact_button {
    			display: none;
    		}

    		.menu_button {
    			display: block; /* show the overflow menu button */
    		}
    	}

        :root {
    --fds-accent-light-3: 135, 45%, 86% !important;
    --fds-accent-light-2: 143, 45%, 75% !important;
    --fds-accent-light-1: 149, 45%, 55% !important;
    --fds-accent-base: 150, 45%, 48% !important;
    --fds-accent-dark-1: 153, 45%, 42% !important;
    --fds-accent-dark-2: 159, 45%, 35% !important;
    --fds-accent-dark-3: 170, 45%, 26% !important;
        }

	.menu-scrim,
	.menu-pane {
		display: none;
	}

	@media (hover: none) {
		:global(.icon-button:hover:not(:active)) {
			background-color: var(--fds-subtle-fill-transparent);
		}
	}

	@media (max-width: 700px) {
		.menu-scrim {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 40;
			background: var(--fds-smoke-background-default);
		}

		.menu-pane {
			display: flex;
			flex-direction: column;
			position: fixed;
			top: 0;
			bottom: 0;
			left: 0;
			z-index: 41;
			width: min(320px, 86vw);
			touch-action: pan-y;
			background: var(--fds-solid-background-secondary);
			border-right: 1px solid var(--fds-surface-stroke-flyout);
			border-radius: 0 var(--fds-overlay-corner-radius) var(--fds-overlay-corner-radius) 0;
			box-shadow: 0 8px 16px rgba(0, 0, 0, 0.26);
			transform: translateX(-100%);
			visibility: hidden;
			transition: transform 250ms cubic-bezier(0.1, 0.9, 0.2, 1), visibility 0s 250ms;
		}

		.menu-pane.open {
			transform: none;
			visibility: visible;
			transition: transform 250ms cubic-bezier(0.1, 0.9, 0.2, 1);
		}

		.menu-pane.dragging {
			transition: none;
		}
	}

	.menu-pane-header {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		padding: 8px 8px 8px 25px;
		font-size: 16px;
		font-weight: 600;
	}
	.menu-pane-header img {
		width: 24px;
		height: 24px;
	}
	.menu-pane-header span {
		flex: 1;
	}

	.menu-pane-body {
		flex: 1;
		overflow-y: auto;
		padding: 0 8px 8px;
		overscroll-behavior: contain;
		touch-action: pan-y;
	}

	.menu-sep {
		height: 1px;
		margin: 8px 5px;
		background: var(--fds-divider-stroke-default);
	}

	.menu-pane-label {
		margin: 0 17px;
		padding: 4px 0 2px;
		font-size: 12px;
		line-height: 16px;
		font-weight: 600;
		color: var(--fds-text-secondary);
	}

	.menu-pane-footer {
		padding: 5px 8px calc(5px + env(safe-area-inset-bottom));
		border-top: 1px solid var(--fds-divider-stroke-default);
	}

	.menu-parent {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		inline-size: calc(100% - 10px);
		block-size: 34px;
		margin: 3px 5px;
		padding: 0 12px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: transparent;
		color: var(--fds-text-primary);
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	.menu-parent::before {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		inline-size: 3px;
		block-size: 16px;
		border-radius: 3px;
		background: var(--fds-accent-default);
		opacity: 0;
		transform: scaleY(0);
		transition: transform 167ms cubic-bezier(0, 0, 0, 1);
	}
	.menu-parent.selected {
		background: var(--fds-subtle-fill-secondary);
	}
	.menu-parent.selected::before {
		opacity: 1;
		transform: scaleY(1);
	}
	@media (hover: hover) {
		.menu-parent:hover {
			background: var(--fds-subtle-fill-secondary);
		}
	}
	.menu-parent:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}
	.menu-parent:focus-visible {
		outline: none;
		box-shadow: var(--fds-focus-stroke);
	}

	.menu-icon {
		flex: none;
		inline-size: 16px;
		block-size: 16px;
		margin-inline-end: 16px;
	}

	.menu-parent span {
		flex: 1;
	}

	.menu-chevron {
		color: var(--fds-text-secondary);
		transition: transform 250ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.menu-chevron.open {
		transform: rotate(180deg);
	}

	.menu-children {
		margin-inline-start: 32px;
	}

	@media (prefers-reduced-motion: reduce) {
		.menu-pane,
		.menu-pane.open,
		.menu-chevron {
			transition: none;
		}
	}
</style>
