<script lang="ts">
	import * as Fluent from 'fluent-svelte';
	import 'fluent-svelte/theme.css';
	import { onMount } from 'svelte';

	type HCaptcha = {
		render: (container: string, options: Record<string, unknown>) => string | number;
		execute: (widgetId: string | number) => void;
		reset: (widgetId: string | number) => void;
	};

	declare global {
		interface Window {
			hcaptcha?: HCaptcha;
		}
	}

	const products = [
		{ name: 'Ivirius Text Editor', repo: 'IviriusMain/Ivirius-Text-Editor' },
		{ name: 'Ivirius Text Editor Plus', repo: 'IviriusMain/Ivirius-Text-Editor' },
		{ name: 'Rebound', repo: 'IviriusCommunity/Rebound' },
		{ name: 'Other', repo: null }
	] as const;

	let selectedProduct: (typeof products)[number]['name'] = 'Ivirius Text Editor';
	$: selectedRepo = products.find((product) => product.name === selectedProduct)?.repo ?? null;
	$: issuesUrl = selectedRepo ? `https://github.com/${selectedRepo}/issues/new` : null;

	let open = false;
	let errorMessage = '';
	let severity = 'critical';
	let email = '';
	let subject = '';
	let message = '';
	let hcaptchaLoaded = false;
	let hcaptchaWidget: string | number | undefined;
	let captchaToken = '';
	let isSending = false;
	let scriptElement: HTMLScriptElement | undefined;

	onMount(() => {
		if (window.hcaptcha) {
			initHCaptcha();
		} else {
			scriptElement = document.createElement('script');
			scriptElement.src = 'https://js.hcaptcha.com/1/api.js?render=explicit';
			scriptElement.async = true;
			scriptElement.defer = true;
			scriptElement.onload = initHCaptcha;
			scriptElement.onerror = () => showMessage('Captcha could not be loaded. Please try again later.', 'critical');
			document.head.appendChild(scriptElement);
		}

		return () => {
			if (scriptElement?.parentNode) scriptElement.parentNode.removeChild(scriptElement);
		};
	});

	function initHCaptcha() {
		if (!window.hcaptcha) return;
		hcaptchaLoaded = true;
		renderCaptcha();
	}

	function renderCaptcha() {
		if (!hcaptchaLoaded || hcaptchaWidget !== undefined || !window.hcaptcha) return;
		if (!document.getElementById('h-captcha-container')) return;

		hcaptchaWidget = window.hcaptcha.render('h-captcha-container', {
			sitekey: '4508becc-db6e-4e9e-8756-f5b8a042dfdc',
			size: 'invisible',
			callback: onCaptchaVerified,
			'expired-callback': onCaptchaExpired,
			'error-callback': onCaptchaError
		});
	}

	function showMessage(text: string, level: string) {
		severity = level;
		errorMessage = text;
		open = true;
	}

	function onCaptchaVerified(token: string) {
		captchaToken = token;
		void proceedWithFormSubmission();
	}

	function onCaptchaExpired() {
		captchaToken = '';
		showMessage('Verification expired. Please try sending your message again.', 'critical');
	}

	function onCaptchaError() {
		showMessage('Verification failed. Please try again.', 'critical');
	}

	function validateEmail(value: string) {
		return /^\S+@\S+\.\S+$/.test(value.trim());
	}

	function validateForm() {
		if (!validateEmail(email)) {
			showMessage('Enter a valid email address so we can reply.', 'critical');
			return false;
		}
		if (subject.trim().length < 5) {
			showMessage('The subject must be at least 5 characters long.', 'caution');
			return false;
		}
		if (message.trim().length < 25) {
			showMessage('The message must be at least 25 characters long.', 'caution');
			return false;
		}
		return true;
	}

	function handleSendClick() {
		if (isSending || !validateForm()) return;
		if (!hcaptchaLoaded || hcaptchaWidget === undefined || !window.hcaptcha) {
			showMessage('Verification is still loading. Please try again in a moment.', 'critical');
			return;
		}
		window.hcaptcha.execute(hcaptchaWidget);
	}

	async function proceedWithFormSubmission() {
		if (!captchaToken) {
			showMessage('Please complete the verification before sending.', 'attention');
			return;
		}

		isSending = true;
		const payload = new FormData();
		payload.append('email', email.trim());
		payload.append('subject', subject.trim());
		payload.append('message', message.trim());
		payload.append('product', selectedProduct);
		payload.append('h-captcha-response', captchaToken);

		try {
			const response = await fetch('https://ivirius-contact-host.vercel.app/contact', {
				method: 'POST',
				body: payload
			});

			if (response.status === 429) {
				showMessage('You are sending messages too quickly. Please wait a little before trying again.', 'critical');
				return;
			}
			if (!response.ok) {
				showMessage('Your message could not be sent. Please try again later.', 'critical');
				return;
			}

			showMessage('Message sent. Thank you for getting in touch.', 'success');
			email = '';
			subject = '';
			message = '';
		} catch {
			showMessage('A network error prevented your message from being sent.', 'critical');
		} finally {
			if (window.hcaptcha && hcaptchaWidget !== undefined) window.hcaptcha.reset(hcaptchaWidget);
			captchaToken = '';
			isSending = false;
		}
	}
</script>

<svelte:head>
	<title>Contact · Ivirius</title>
	<meta name="description" content="Contact the Ivirius team about our apps, report an issue, or share feedback." />
</svelte:head>

<main class="contact-page">
	<header class="page-heading">
		<p class="eyebrow">IVIRIUS COMMUNITY</p>
		<h1>Let's talk.</h1>
		<p class="intro">Questions, feedback, or something that needs fixing? Send it to the team.</p>
	</header>

	<section class="contact-layout" aria-label="Contact form">
		<div class="form-panel">
			<div class="panel-heading">
				<div>
					<p class="eyebrow">GET IN TOUCH</p>
					<h2>Send a message</h2>
				</div>
				<span class="required-note">* Required</span>
			</div>

			<Fluent.InfoBar bind:severity bind:open id="contact-status">{errorMessage}</Fluent.InfoBar>

			<div class="field-grid">
				<label class="field full-field">
					<span>What is this about? <span class="required">*</span></span>
					<select bind:value={selectedProduct}>
						{#each products as product}
							<option value={product.name}>{product.name}</option>
						{/each}
					</select>
					<small>Select the product most relevant to your message.</small>
				</label>

				<label class="field">
					<span>Email address <span class="required">*</span></span>
					<Fluent.TextBox placeholder="you@example.com" type="email" style="width: 100%; box-sizing: border-box;" bind:value={email} />
				</label>

				<label class="field">
					<span>Subject <span class="required">*</span></span>
					<Fluent.TextBox placeholder="A short summary" style="width: 100%; box-sizing: border-box;" bind:value={subject} />
				</label>

				<label class="field full-field">
					<span>Message <span class="required">*</span></span>
					<textarea placeholder="Include the details that will help us understand your question or reproduce the issue." bind:value={message}></textarea>
					<small>Please include relevant steps, expected behavior, and what happened instead when reporting a bug.</small>
				</label>
			</div>

			<div id="h-captcha-container" aria-hidden="true"></div>

			<div class="form-footer">
				<p class="privacy-note">Your details are used only to respond to this message.</p>
				<div class="actions">
					{#if issuesUrl}
						<a class="action-link secondary" href={issuesUrl} target="_blank" rel="noopener noreferrer">
							<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2a6.8 6.8 0 0 0-2.15 13.25c.34.06.46-.15.46-.33v-1.2c-1.88.4-2.28-.8-2.28-.8-.3-.78-.75-.99-.75-.99-.61-.42.05-.41.05-.41.68.05 1.04.7 1.04.7.6 1.03 1.57.73 1.95.56.06-.44.24-.73.43-.9-1.5-.17-3.08-.75-3.08-3.35 0-.74.26-1.35.7-1.82-.07-.17-.3-.86.07-1.8 0 0 .57-.18 1.87.7a6.5 6.5 0 0 1 3.4 0c1.3-.88 1.87-.7 1.87-.7.37.94.14 1.63.07 1.8.44.47.7 1.08.7 1.82 0 2.61-1.58 3.18-3.09 3.35.24.21.46.62.46 1.25v1.85c0 .18.12.39.47.32A6.8 6.8 0 0 0 8 1.2Z"/></svg>
							GitHub issues
						</a>
					{/if}
					<a class="action-link secondary" href="https://discord.com/invite/uasSwW5U2B" target="_blank" rel="noopener noreferrer">
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.7 5.2a18.4 18.4 0 0 0-4.5-1.4l-.6 1.2a16.8 16.8 0 0 0-5.2 0l-.6-1.2a18.4 18.4 0 0 0-4.5 1.4C1.5 9.4.7 13.5 1.1 17.5a18.5 18.5 0 0 0 5.5 2.8l1.2-2a11.8 11.8 0 0 1-1.9-.9l.5-.4a13.2 13.2 0 0 0 11.2 0l.5.4a11.8 11.8 0 0 1-1.9.9l1.2 2a18.5 18.5 0 0 0 5.5-2.8c.5-4.7-.8-8.8-3.2-12.3ZM8.7 14.8c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm6.6 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z"/></svg>
						Discord
					</a>
					<Fluent.Button variant="accent" onclick={handleSendClick} disabled={isSending}>
						{isSending ? 'Sending…' : 'Send message'}
					</Fluent.Button>
				</div>
			</div>
		</div>

		<aside class="side-panel">
			<div class="side-block">
				<span class="side-icon">✳</span>
				<h2>Choose the right channel</h2>
				<p>For a reproducible bug or a feature request, GitHub is usually the best place. For general questions, Discord is a better fit.</p>
			</div>
			<div class="side-divider"></div>
			<div class="side-block">
				<p class="eyebrow">GITHUB PROJECT</p>
				<h3>{selectedProduct}</h3>
				{#if selectedRepo}
					<p class="repo-name">{selectedRepo}</p>
					<a class="text-link" href={`https://github.com/${selectedRepo}`} target="_blank" rel="noopener noreferrer">View repository <span aria-hidden="true">↗</span></a>
				{:else}
					<p class="repo-name">General enquiries</p>
					<p>Use the contact form or Discord for messages that aren't tied to a specific repository.</p>
				{/if}
			</div>
			<div class="side-divider"></div>
			<div class="side-block response-block">
				<p class="eyebrow">A USEFUL BUG REPORT</p>
				<ul>
					<li>What you were trying to do</li>
					<li>What you expected to happen</li>
					<li>What actually happened</li>
					<li>Steps to reproduce the issue</li>
				</ul>
			</div>
		</aside>
	</section>
</main>

<style>
	@import url('https://unpkg.com/fluent-svelte/theme.css');

	:global(body) {
		margin: 0;
		background: var(--fds-solid-background-base);
		color: var(--fds-text-primary);
	}

	.contact-page {
		width: min(1120px, calc(100% - 48px));
		margin: 0 auto;
		padding: clamp(52px, 8vw, 104px) 0 88px;
	}

	.page-heading { max-width: 720px; margin: 0 auto 44px; text-align: center; }
	.eyebrow { margin: 0 0 12px; color: var(--fds-text-secondary); font-size: 11px; font-weight: 700; letter-spacing: .14em; }
	.page-heading h1 { margin: 0; font-size: clamp(42px, 6vw, 68px); line-height: 1.04; font-weight: 650; letter-spacing: -.055em; }
	.intro { max-width: 520px; margin: 18px auto 0; color: var(--fds-text-secondary); font-size: 16px; line-height: 1.65; }

	.contact-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		align-items: stretch;
		gap: 16px;
	}

	.form-panel, .side-panel {
		border: 1px solid var(--fds-card-stroke-default, var(--fds-control-stroke-default));
		border-radius: 12px;
		background: var(--fds-card-background-default, var(--fds-layer-fill-default));
	}
	.form-panel { min-width: 0; padding: clamp(22px, 4vw, 36px); }
	.panel-heading { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin-bottom: 26px; }
	.panel-heading .eyebrow { margin-bottom: 7px; }
	.panel-heading h2 { margin: 0; font-size: 25px; font-weight: 620; letter-spacing: -.025em; }
	.required-note { color: var(--fds-text-tertiary); font-size: 12px; }
	#contact-status { margin-bottom: 20px; }

	.field-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 16px; }
	.field { display: flex; min-width: 0; flex-direction: column; gap: 8px; color: var(--fds-text-primary); font-size: 13px; font-weight: 600; }
	.field > span { display: block; }
	.full-field { grid-column: 1 / -1; }
	.required { color: var(--fds-accent-default); }
	.field small { color: var(--fds-text-tertiary); font-size: 11px; font-weight: 400; line-height: 1.5; }

	select, textarea {
		width: 100%;
		box-sizing: border-box;
		border: 1px solid var(--fds-control-stroke-default);
		border-bottom-color: var(--fds-control-strong-stroke-default);
		border-radius: 6px;
		background: var(--fds-control-fill-default);
		color: var(--fds-text-primary);
		font: inherit;
		font-weight: 400;
		transition: background-color .15s ease, border-color .15s ease;
	}
	select { min-height: 36px; padding: 0 34px 0 11px; }
	textarea { min-height: 164px; padding: 11px; resize: vertical; line-height: 1.55; }
	select:hover, textarea:hover:not(:focus) { background: var(--fds-control-fill-secondary); }
	select:focus-visible, textarea:focus-visible { outline: 2px solid var(--fds-focus-stroke-outer, var(--fds-accent-default)); outline-offset: 1px; border-bottom-width: 2px; }
	textarea::placeholder, select:invalid { color: var(--fds-text-tertiary); }

	.form-footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--fds-divider-stroke-default); }
	.privacy-note { max-width: 230px; margin: 0; color: var(--fds-text-tertiary); font-size: 11px; line-height: 1.5; }
	.actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
	.action-link { display: inline-flex; min-height: 32px; align-items: center; justify-content: center; gap: 8px; padding: 0 11px; border: 1px solid transparent; border-radius: 6px; color: var(--fds-text-primary); font-size: 12px; font-weight: 600; text-decoration: none; transition: background-color .15s ease, border-color .15s ease; }
	.action-link svg { width: 15px; height: 15px; fill: currentColor; }
	.action-link.secondary { border-color: var(--fds-control-stroke-default); background: var(--fds-control-fill-default); }
	.action-link.secondary:hover { background: var(--fds-control-fill-secondary); border-color: var(--fds-control-stroke-secondary); }

	.side-panel { display: flex; flex-direction: column; padding: 26px 24px; }
	.side-block h2 { margin: 0 0 10px; font-size: 18px; font-weight: 620; letter-spacing: -.02em; }
	.side-block h3 { margin: 0 0 6px; font-size: 15px; font-weight: 620; }
	.side-block p:not(.eyebrow) { margin: 0; color: var(--fds-text-secondary); font-size: 12px; line-height: 1.65; }
	.side-icon { display: inline-flex; width: 34px; height: 34px; align-items: center; justify-content: center; margin-bottom: 18px; border-radius: 8px; background: var(--fds-subtle-fill-secondary); color: var(--fds-accent-default); font-size: 21px; }
	.side-divider { height: 1px; margin: 24px 0; background: var(--fds-divider-stroke-default); }
	.repo-name { overflow-wrap: anywhere; margin-bottom: 10px !important; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px !important; }
	.text-link { display: inline-flex; gap: 6px; margin-top: 12px; color: var(--fds-accent-text-primary, var(--fds-accent-default)); font-size: 12px; font-weight: 600; text-decoration: none; }
	.text-link:hover { text-decoration: underline; }
	.response-block ul { display: grid; gap: 9px; margin: 12px 0 0; padding-left: 17px; color: var(--fds-text-secondary); font-size: 12px; line-height: 1.5; }
	#h-captcha-container { display: none; }

	@media (max-width: 820px) {
		.contact-layout { grid-template-columns: 1fr; }
		.side-panel { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
		.side-divider { display: none; }
		.response-block { grid-column: 1 / -1; }
	}
	@media (max-width: 560px) {
		.contact-page { width: min(100% - 28px, 640px); padding-top: 44px; }
		.page-heading { margin-bottom: 28px; }
		.field-grid { grid-template-columns: 1fr; }
		.full-field { grid-column: auto; }
		.form-footer { align-items: stretch; flex-direction: column; }
		.privacy-note { max-width: none; }
		.actions { justify-content: stretch; }
		.actions :global(button), .action-link { flex: 1; }
		.side-panel { grid-template-columns: 1fr; }
		.response-block { grid-column: auto; }
	}
	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
	}
</style>
