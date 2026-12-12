<script lang="ts">
    // Import Fluent Svelte components and theme
    	import * as Fluent from 'fluent-svelte';
    	import 'fluent-svelte/theme.css';
    	import { goto } from '$app/navigation';
    function scrollToSection() {
      const target = document.getElementById('main-content');
      if (!target) return;

      const top = target.getBoundingClientRect().top + window.scrollY; // absolute position
      window.scrollTo({
        top: top - 100, // 80px above
        behavior: 'smooth'
      });
    }
</script>

<!-- Head Section -->
<svelte:head>
    <title>Ivirius Community - Home</title>
    <meta name="description" content="Ivirius Community official website" />
    <meta name="author" content="Ivirius Community" />
    <meta name="theme-color" content="#74b67f" />

    <meta property="og:title" content="Ivirius Community - Home" />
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
        <!-- Blurred background layer -->
        <div class="background-layer"></div>

        <!-- All interactive/content elements -->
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

                    <Fluent.Button variant="accent" class="download-button" style="margin-top: 8px;" onclick={()=> goto('/download/rebound')}>
                        <div style="display: flex; align-items: center; gap: 12px; padding: 4px;">
                            <img src="/rebound/Package.svg" width="24" height="24" alt="" />
                            <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
                                <span>Download Rebound Hub Installer</span>
                                <span style="margin-top: -8px; font-size: 10px; opacity: 0.75;">
								x64 and ARM64, MSIX bundle
							</span>
                            </div>
                        </div>
                    </Fluent.Button>
                </div>

                <div class="hero-image-container">
                    <img class="hero-image"
    loading="eager" src="/rebound/ReboundHubScreenshot.webp" alt="Rebound" />
                </div>
            </div>
    </main>
    </div>

    <h1 id="main-content" class="center-text">Welcome!</h1>

    <p class="center-text description">
        Learn more about our products, community, and the people that help shape them!
    </p>

    <div class="cards-container">

        <div class="card">
            <img src="./ivrPreviewCard.png" alt="Ivirius Text Editor preview" class="card-image" />
            <div class="card-content">
                <div>
                    <h2 class="card-title">Ivirius Text Editor</h2>
                    <p class="card-description">
                        The #1 WinUI WordPad replacement in the Microsoft Store. Keep your documents updated with autosave, multitask with tabs, use Windows voice typing, view your document in dark mode, and more!
                    </p>
                </div>
                <div class="card-footer">
                    <Fluent.Button style="width: 120px;" variant="accent" onclick={()=>
                        (window.location.href = 'https://apps.microsoft.com/detail/9mv281zzf51p?hl=en-US&gl=US')} >Download
                    </Fluent.Button>
                    <Fluent.Button style="width: 120px;">Learn more</Fluent.Button>
                </div>
            </div>
        </div>

        <div class="card">
            <img src="./ivrPlusPreviewCard.png" alt="Ivirius Text Editor Plus preview" class="card-image cover" />
            <div class="card-content">
                <div>
                    <h2 class="card-title">Ivirius Text Editor Plus</h2>
                    <p class="card-description">
                        The best WinUI WordPad replacement with advanced features. Draw and insert tables, write with generative AI, apply stunning themes, manage your workflow with the homepage, customize the layout as you desire, use vertical tabs and ribbon, and so much more!
                    </p>
                </div>
                <div class="card-footer">
                    <Fluent.Button variant="accent" style="width: 120px;" onclick={()=>
                        (window.location.href = 'https://apps.microsoft.com/detail/9n4t9h9182j5?hl=en-US&gl=US')} >Buy for $2.99</Fluent.Button>
                    <Fluent.Button style="width: 120px;">Learn more</Fluent.Button>
                </div>
            </div>
        </div>

        <div class="card">
            <img src="./reboundPreviewCard.png" alt="Rebound preview" class="card-image" />
            <div class="card-content">
                <div>
                    <h2 class="card-title">Rebound</h2>
                    <p class="card-description">
                        Make your Windows truly consistent with Rebound. The first Windows mod built with WinUI apps to replace (almost) every deprecated Windows tool, with additional functionality. Featuring apps like Files, Ambie, Character Map UWP, Lively Wallpaper, Wino Mail, and others.
                    </p>
                </div>
                <div class="card-footer">
                    <Fluent.Button variant="accent" style="width: 120px;" onclick={()=> (window.location.href = 'https://ivirius.com/download/rebound/')} disabled={false}>Download
                    </Fluent.Button>
                    <Fluent.Button style="width: 120px;">Learn more</Fluent.Button>
                </div>
            </div>
        </div>

        <div class="card">
            <img src="./discordPreviewCard.png" alt="Discord Server Card" class="card-image" />
            <div class="card-content">
                <div>
                    <h2 class="card-title">Discord Server</h2>
                    <p class="card-description">
                        Get early access to apps, talk to community members and project developers, ask questions, contribute, and learn more about Windows development!
                    </p>
                </div>
                <div class="card-footer">
                    <Fluent.Button style="width: 120px;" variant="accent" onclick={()=> (window.location.href = 'https://ivirius.com/discord/')}>Join</Fluent.Button>
                </div>
            </div>
        </div>

        <div class="card">
            <img src="./fluxerPreviewCard.png" alt="Fluxer Server Card" class="card-image" />
            <div class="card-content">
                <div>
                    <h2 class="card-title">Fluxer Server</h2>
                    <p class="card-description">
                        Our official Discord server mirror on Fluxer; channels are bridged with our Discord server and messages are synchronized.
                    </p>
                </div>
                <div class="card-footer">
                    <Fluent.Button style="width: 120px;" variant="accent" onclick={()=> (window.location.href = 'https://ivirius.com/fluxer/')}>Join</Fluent.Button>
                </div>
            </div>
        </div>
    </div>

    <!-- Styles -->
    <style>
        /* Import theme */
        	@import url('https://unpkg.com/fluent-svelte/theme.css');

        	/* Base styles to ensure proper styling */
        	:global(body) {
        		background-color: var(--fds-solid-background-base);
        		color: var(--fds-text-primary);
        	}

        	/* Centered Text */
        	.center-text {
        		display: flex;
        		justify-content: center;
        		text-align: center;
        		font-size: 40px;
        	}

        	.description {
        		font-size: 16px;
        		margin: 0 25px 30px 25px;
        	}

        	/* Cards Container Layout */
        	.cards-container {
        		display: flex;
        		flex-wrap: wrap;
        		gap: 16px;
        		justify-content: center;
        		align-items: center;
        		padding: 20px 20px 72px;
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

        	h1 {
        		font-size: 2rem;
        		margin-bottom: 0.5rem;
        	}

        	p {
        		font-size: 1rem;
        		margin-bottom: 1.5rem;
        		opacity: 0.9;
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

        	/* Blurred background layer */
        	.background-layer {
        		position: absolute;
        		inset: 0;
        		background-image: url('/home-page/FluidTexturesHomePage.png'); /* correct path */
        		background-size: cover;
        		background-position: center;
        		filter: blur(80px);
        		opacity: 0.25;
        		pointer-events: none;
        		z-index: 0;
        	}

        	/* Wrapper for all content above the background */
.landing-content {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: none;
    margin: 0;
    padding-left: clamp(20px, 4vw, 64px);
    box-sizing: border-box;
}

        	/* Logo row */
        	.logo-row {
        		display: inline-flex;
        		align-items: center;
        		gap: 12px;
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

        	/* Button row */
        	.button-row {
        		display: flex;
        		gap: 8px;
        		flex-wrap: wrap;
        		justify-content: center;
        		margin-top: 16px;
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
    margin-left: 0;
    transform: translateX(4%);
}

        .logo-row {
        	display: flex;
        	align-items: center;
        	gap: 16px;
        }

        .hero-divider {
        	width: 100%;
        	border: none;
        	border-top: 1px solid var(--fds-divider-stroke-default);
        	margin: 8px 0;
        }

        .button-row {
        	display: flex;
        	align-items: center;
        	gap: 8px;
        	flex-wrap: wrap;
        }

        .view-all {
        	margin-top: 4px;
        	margin-bottom: 4px;
        }

/* Tablet and smaller screens */
@media (max-width: 900px) {
    .hero-wrapper {
        min-height: 100svh;
    }

    .landing-page {
        min-height: inherit;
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
        height: 100%;
        object-position: center;
        transform: none;
    }
}

/* Phones */
@media (max-width: 520px) {
    .landing-page {
        padding-left: 16px;
        padding-right: 16px;
    }

    .hero-section {
        gap: 28px;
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
    </style>
