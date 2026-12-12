<script>
    import './styles.css';
    	import * as Fluent from 'fluent-svelte';
    	import 'fluent-svelte/theme.css';
    	import { goto, afterNavigate } from '$app/navigation';
    	import { page } from '$app/state';

    let menuOpen = false;

    const inSection = (prefix) => {
        const path = page.url.pathname;
        return path === prefix || path.startsWith(prefix + '/');
    };

    afterNavigate(() => {
        menuOpen = false;
    });
</script>

<svelte:window on:keydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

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
                <button type="button" class="menu-toggle" aria-label="Open menu" aria-expanded={menuOpen} onclick={() => (menuOpen = true)}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <path d="M0.625 3.75a.625.625 0 0 1 0-1.25h18.75a.625.625 0 0 1 0 1.25ZM0.625 10a.625.625 0 0 1 0-1.25h18.75a.625.625 0 0 1 0 1.25ZM0.625 16.25a.625.625 0 0 1 0-1.25h18.75a.625.625 0 0 1 0 1.25Z" />
                    </svg>
                </button>
            </div>

            <div class="menu">
                <img src="https://ivirius.com/favicon.png" style="width: 40px; align-self: center; margin-left: 0px; margin-right: 0px;" alt="" />
                <p style="align-self: center; font-size: 20px; margin-bottom: 4px; font-weight: 600;">
                    Ivirius Community
                </p>
                <div class="items" style="display: flex; flex-direction: row; gap: 8px;">
                    <div style="width: 1px; height: 30px; margin-left: 15px; align-self: center; background-color: var(--fds-divider-stroke-default);"></div>
                    <Fluent.MenuBar style="color: var(--fds-text-primary);  align-self: center; align-items: center;">
                        <Fluent.MenuBarItem onclick={()=> goto('/')}>Home</Fluent.MenuBarItem>
                        <Fluent.MenuBarItem>
                            Apps and Tools
                            <svelte:fragment slot="flyout">
                                <Fluent.MenuFlyoutItem onclick={()=>
                                    (window.location.href = 'https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US')} >Ivirius Text Editor</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=>
                                    (window.location.href = 'https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US')} >Ivirius Text Editor Plus</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/rebound')} >Rebound
                                </Fluent.MenuFlyoutItem>
                            </svelte:fragment>
                        </Fluent.MenuBarItem>
                        <Fluent.MenuBarItem>
                            Community
                            <svelte:fragment slot="flyout">
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/docs')}>Docs</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/news')}>News</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/discord')} >Discord Server</Fluent.MenuFlyoutItem>
                                <Fluent.MenuFlyoutItem onclick={()=> goto('/fluxer')} >Fluxer Server</Fluent.MenuFlyoutItem>
                            </svelte:fragment>
                        </Fluent.MenuBarItem>
                    </Fluent.MenuBar>
                </div>
            </div>
            <div class="contact_button">
                <Fluent.Button onclick={()=> goto('/contact')} style="color: var(--fds-text-primary); height: 32px; align-self: center; margin-top: 3px; align-items: center;" variant="hyperlink" > Contact
                </Fluent.Button>
            </div>
        </div>

        {#if menuOpen}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
            <div class="menu-scrim" onclick={() => (menuOpen = false)}></div>
        {/if}
        <div class="menu-pane" class:open={menuOpen} aria-hidden={!menuOpen} inert={!menuOpen}>
            <div class="menu-pane-header">
                <img src="https://ivirius.com/favicon.png" alt="" />
                <span>Ivirius Community</span>
                <button type="button" class="menu-toggle" aria-label="Close menu" onclick={() => (menuOpen = false)}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="12" height="12" fill="currentColor" aria-hidden="true">
                        <path d="M3.4 2.3 10 8.9l6.6-6.6 1.1 1.1L11.1 10l6.6 6.6-1.1 1.1L10 11.1l-6.6 6.6-1.1-1.1L8.9 10 2.3 3.4Z" />
                    </svg>
                </button>
            </div>
            <div class="menu-pane-body">
                <Fluent.ListItem href="/" selected={page.url.pathname === '/'}>Home</Fluent.ListItem>
                <div class="menu-pane-label">Apps and Tools</div>
                <Fluent.ListItem href="https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US">Ivirius Text Editor</Fluent.ListItem>
                <Fluent.ListItem href="https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US">Ivirius Text Editor Plus</Fluent.ListItem>
                <Fluent.ListItem href="/rebound" selected={inSection('/rebound')}>Rebound</Fluent.ListItem>
                <div class="menu-pane-label">Community</div>
                <Fluent.ListItem href="/docs" selected={inSection('/docs')}>Docs</Fluent.ListItem>
                <Fluent.ListItem href="/news" selected={inSection('/news')}>News</Fluent.ListItem>
                <Fluent.ListItem href="/discord">Discord Server</Fluent.ListItem>
                <Fluent.ListItem href="/fluxer">Fluxer Server</Fluent.ListItem>
            </div>
            <div class="menu-pane-footer">
                <Fluent.ListItem href="/contact" selected={inSection('/contact')}>Contact</Fluent.ListItem>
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
    		.menu img,
    		.menu p {
    			transform: translateY(4px);
    		}

    		.items {
    			visibility: collapse;
    		}
    		.contact_button {
    			visibility: collapse;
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

	.menu-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		padding: 0;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: transparent;
		color: var(--fds-text-primary);
		cursor: pointer;
		transition: background 83ms linear;
	}
	@media (hover: hover) {
		.menu-toggle:hover {
			background: var(--fds-subtle-fill-secondary);
		}
	}
	.menu-toggle:active {
		background: var(--fds-subtle-fill-tertiary);
	}
	.menu-toggle:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
	}

	.menu-scrim,
	.menu-pane {
		display: none;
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
	}

	.menu-pane-header {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 12px 8px 20px;
		font-size: 18px;
		font-weight: 600;
	}
	.menu-pane-header img {
		width: 32px;
		height: 32px;
	}
	.menu-pane-header span {
		flex: 1;
	}

	.menu-pane-body {
		flex: 1;
		overflow-y: auto;
		padding: 0 8px 16px;
		overscroll-behavior: contain;
	}

	.menu-pane-label {
		margin: 20px 17px 4px;
		font-size: 12px;
		font-weight: 600;
		color: var(--fds-text-secondary);
	}

	.menu-pane-footer {
		padding: 8px 8px calc(12px + env(safe-area-inset-bottom));
		border-top: 1px solid var(--fds-divider-stroke-default);
	}

	@media (prefers-reduced-motion: reduce) {
		.menu-pane,
		.menu-pane.open {
			transition: none;
		}
	}
</style>
