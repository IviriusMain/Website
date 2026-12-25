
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

	let selectedProduct: (typeof products)[number]['name'] =
		'Ivirius Text Editor';

	$: selectedRepo =
		products.find((product) => product.name === selectedProduct)?.repo ?? null;

	$: issuesUrl = selectedRepo
		? `https://github.com/${selectedRepo}/issues/new`
		: null;

	let statusOpen = false;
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
			scriptElement.src =
				'https://js.hcaptcha.com/1/api.js?render=explicit';
			scriptElement.async = true;
			scriptElement.defer = true;
			scriptElement.onload = initHCaptcha;
			scriptElement.onerror = () =>
				showMessage(
					'Captcha could not be loaded. Please try again later.',
					'critical'
				);

			document.head.appendChild(scriptElement);
		}

		return () => {
			if (scriptElement?.parentNode) {
				scriptElement.parentNode.removeChild(scriptElement);
			}
		};
	});

	function initHCaptcha() {
		if (!window.hcaptcha) return;

		hcaptchaLoaded = true;
		renderCaptcha();
	}

	function renderCaptcha() {
		if (
			!hcaptchaLoaded ||
			hcaptchaWidget !== undefined ||
			!window.hcaptcha ||
			!document.getElementById('h-captcha-container')
		) {
			return;
		}

		hcaptchaWidget = window.hcaptcha.render(
			'h-captcha-container',
			{
				sitekey: '4508becc-db6e-4e9e-8756-f5b8a042dfdc',
				size: 'invisible',
				callback: onCaptchaVerified,
				'expired-callback': onCaptchaExpired,
				'error-callback': onCaptchaError
			}
		);
	}

	function showMessage(text: string, level: string) {
		severity = level;
		errorMessage = text;
		statusOpen = true;
	}

	function onCaptchaVerified(token: string) {
		captchaToken = token;
		void proceedWithFormSubmission();
	}

	function onCaptchaExpired() {
		captchaToken = '';
		showMessage(
			'Verification expired. Please try sending your message again.',
			'critical'
		);
	}

	function onCaptchaError() {
		showMessage(
			'Verification failed. Please try again.',
			'critical'
		);
	}

	function validateEmail(value: string) {
		return /^\S+@\S+\.\S+$/.test(value.trim());
	}

	function validateForm() {
		if (!validateEmail(email)) {
			showMessage(
				'Enter a valid email address so we can reply.',
				'critical'
			);
			return false;
		}

		if (subject.trim().length < 5) {
			showMessage(
				'The subject must be at least 5 characters long.',
				'caution'
			);
			return false;
		}

		if (message.trim().length < 25) {
			showMessage(
				'The message must be at least 25 characters long.',
				'caution'
			);
			return false;
		}

		return true;
	}

	function handleSendClick() {
		if (isSending || !validateForm()) return;

		if (
			!hcaptchaLoaded ||
			hcaptchaWidget === undefined ||
			!window.hcaptcha
		) {
			showMessage(
				'Verification is still loading. Please try again in a moment.',
				'critical'
			);
			return;
		}

		window.hcaptcha.execute(hcaptchaWidget);
	}

	async function proceedWithFormSubmission() {
		if (!captchaToken) {
			showMessage(
				'Please complete the verification before sending.',
				'attention'
			);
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
			const response = await fetch(
				'https://ivirius-contact-host.vercel.app/contact',
				{
					method: 'POST',
					body: payload
				}
			);

			if (response.status === 429) {
				showMessage(
					'You are sending messages too quickly. Please wait a little before trying again.',
					'critical'
				);
				return;
			}

			if (!response.ok) {
				showMessage(
					'Your message could not be sent. Please try again later.',
					'critical'
				);
				return;
			}

			showMessage(
				'Message sent. Thank you for getting in touch.',
				'success'
			);

			email = '';
			subject = '';
			message = '';
		} catch {
			showMessage(
				'A network error prevented your message from being sent.',
				'critical'
			);
		} finally {
			if (window.hcaptcha && hcaptchaWidget !== undefined) {
				window.hcaptcha.reset(hcaptchaWidget);
			}

			captchaToken = '';
			isSending = false;
		}
	}
</script>

<svelte:head>
    <title>Contact - Ivirius Community</title>
    <meta name="description" content="Contact the Ivirius team about our apps, report an issue, or share feedback." />
    <meta name="author" content="Ivirius Community" />
    <meta name="theme-color" content="#74b67f" />

    <meta property="og:title" content="Contact - Ivirius Community" />
    <meta property="og:description" content="Contact the Ivirius team about our apps, report an issue, or share feedback." />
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

<main class="contact-page">
	<Fluent.ContentDialog
		open={true}
		title="Contact Ivirius"
		size="max"
		closable={false}
	>
		<p class="dialog-description">
			Questions, feedback, or something that needs fixing?
			Send a message to the Ivirius team.
		</p>

		<Fluent.InfoBar
			id="contact-status"
			bind:severity
			bind:open={statusOpen}
			title={severity === 'success' ? 'Message sent' : 'Contact form'}
			message={errorMessage}
		/>

		<div class="form-fields">
			<fieldset class="product-field">
				<legend>What is this about? *</legend>

				<p class="field-description">
					Select the product most relevant to your message.
				</p>

				<div class="product-options">
					{#each products as product}
						<Fluent.RadioButton
							bind:group={selectedProduct}
							value={product.name}
						>
							{product.name}
						</Fluent.RadioButton>
					{/each}
				</div>
			</fieldset>

			<div class="field">
				<label for="contact-email">Email address *</label>

				<Fluent.TextBox
					id="contact-email"
					type="email"
					placeholder="you@example.com"
					bind:value={email}
					style="width: 100%;"
				/>
			</div>

			<div class="field">
				<label for="contact-subject">Subject *</label>

				<Fluent.TextBox
					id="contact-subject"
					placeholder="A short summary"
					bind:value={subject}
					style="width: 100%;"
				/>
			</div>

			<div class="field message-field">
				<label for="contact-message">Message *</label>

				<div class="message-textbox">
					<textarea
						id="contact-message"
						placeholder="Include the details that will help us understand your question or reproduce the issue."
						bind:value={message}
						required
						minlength="25"
					></textarea>
					<div class="message-textbox-underline"></div>
				</div>

				<p class="field-description">
					For bug reports, include the expected behavior,
					what happened instead, and steps to reproduce it.
				</p>
			</div>
		</div>

		<div id="h-captcha-container" aria-hidden="true"></div>

		<p class="privacy-note">
			Your details are used only to respond to this message.
		</p>

		<div slot="footer" class="dialog-actions">
			{#if issuesUrl}
				<Fluent.Button
					variant="standard"
					href={issuesUrl}
					target="_blank"
					rel="noopener noreferrer"
				>
					GitHub issues
				</Fluent.Button>
			{/if}

			<Fluent.Button
				variant="standard"
				href="./discord"
			>
				Discord
			</Fluent.Button>

			<Fluent.Button
				variant="standard"
				href="./fluxer"
			>
				Fluxer
			</Fluent.Button>

			<Fluent.Button
				variant="accent"
				onclick={handleSendClick}
				disabled={isSending}
			>
				{isSending ? 'Sending…' : 'Send'}
			</Fluent.Button>
		</div>
	</Fluent.ContentDialog>
</main>

<style>
	:global(body) {
		margin: 0;
		background: var(--fds-solid-background-base);
		color: var(--fds-text-primary);
	}

	.contact-page {
		min-height: 100vh;
	}

	.dialog-description {
		margin: 0 0 20px;
		color: var(--fds-text-secondary);
		font-size: 13px;
		line-height: 1.5;
	}

	#contact-status {
		margin-bottom: 20px;
	}

	.form-fields {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 18px;
	}

	.product-field {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.product-field legend,
	.field label {
		display: block;
		margin-bottom: 8px;
		color: var(--fds-text-primary);
		font-size: 14px;
		font-weight: 600;
	}

	.product-options {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 18px;
		margin-top: 12px;
	}

	.field {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 8px;
	}

	.field-description {
		margin: 0;
		color: var(--fds-text-secondary);
		font-size: 12px;
		line-height: 1.5;
		font-weight: 400;
	}

	.message-textbox {
		position: relative;
		display: flex;
		width: 100%;
		box-sizing: border-box;
		border: 1px solid var(--fds-control-stroke-default);
		border-radius: var(--fds-control-corner-radius, 4px);
		background-color: var(--fds-control-fill-default);
		overflow: hidden;
	}

	.message-textbox:hover {
		background-color: var(--fds-control-fill-secondary);
	}

	.message-textbox:focus-within {
		background-color: var(--fds-control-fill-input-active);
	}

	.message-textbox textarea {
		display: block;
		box-sizing: border-box;
		flex: 1 1 auto;
		width: 100%;
		min-width: 0;
		min-height: 150px;
		margin: 0;
		padding: 9px 10px 12px;
		border: 0;
		outline: 0;
		border-radius: inherit;
		background: transparent;
		color: var(--fds-text-primary);
		font: inherit;
		font-size: 14px;
		line-height: 1.5;
		resize: vertical;
	}

	.message-textbox textarea::placeholder {
		color: var(--fds-text-secondary);
		opacity: 1;
	}

	.message-textbox:focus-within textarea::placeholder {
		color: var(--fds-text-tertiary);
	}

	.message-textbox-underline {
		position: absolute;
		inset: -1px;
		pointer-events: none;
		border-radius: inherit;
		overflow: hidden;
	}

	.message-textbox-underline::after {
		content: "";
		position: absolute;
		inset: 0;
		border-bottom: 1px solid var(--fds-control-strong-stroke-default);
	}

	.message-textbox:focus-within .message-textbox-underline::after {
		border-bottom: 2px solid var(--fds-accent-default);
	}

	.privacy-note {
		margin: 18px 0 0;
		color: var(--fds-text-secondary);
		font-size: 12px;
		line-height: 1.5;
	}

	.dialog-actions {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		align-items: stretch;
		gap: 8px;
		width: 100%;
	}

	.dialog-actions :global(.button) {
		width: 100%;
		min-width: 0;
	}

	#h-captcha-container {
		display: none;
	}

	:global(.content-dialog) {
		max-height: calc(100dvh - 24px);
		display: flex;
		flex-direction: column;
	}

	:global(.content-dialog-body) {
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	:global(.content-dialog-footer) {
		flex-shrink: 0;
	}

	@supports not (height: 100dvh) {
		:global(.content-dialog) {
			max-height: calc(100vh - 24px);
		}
	}

	@media (max-width: 480px) {
		.dialog-actions {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			justify-content: stretch;
		}

		.dialog-actions :global(.button) {
			flex: 1 1 auto;
		}
	}
</style>
