<script lang="ts">
	import * as Fluent from 'fluent-svelte';
	import 'fluent-svelte/theme.css';

	type NewsMeta = {
		title: string;
		date?: string;
		header_image?: string;
		avatar?: string;
		publisher?: string;
		description?: string;
	};

	type NewsItem = NewsMeta & { slug: string };

	const modules = import.meta.glob('/src/routes/news/*/+page.md', {
		eager: true
	}) as Record<string, { metadata?: NewsMeta; frontmatter?: NewsMeta }>;

	function pathToSlug(path: string) {
		return path.replace('/src/routes/news/', '').replace('/+page.md', '');
	}

	function parseDate(date?: string) {
		const timestamp = date ? Date.parse(date) : Number.NaN;
		return Number.isNaN(timestamp) ? 0 : timestamp;
	}

	function formatDate(date?: string) {
		if (!date || Number.isNaN(Date.parse(date))) return '';
		return new Intl.DateTimeFormat(undefined, {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		}).format(new Date(date));
	}

	const allItems: NewsItem[] = Object.entries(modules)
		.map(([path, mod]) => {
			const metadata = mod?.metadata ?? mod?.frontmatter ?? {};
			return {
				slug: pathToSlug(path),
				title: metadata.title ?? '',
				date: metadata.date,
				header_image: metadata.header_image,
				avatar: metadata.avatar,
				publisher: metadata.publisher,
				description: metadata.description
			};
		})
		.filter((item) => item.title.trim().length > 0)
		.sort((a, b) => parseDate(b.date) - parseDate(a.date));

	const featured = allItems[0];
	const articles = allItems.slice(1);
</script>

<svelte:head>
	<title>News - Ivirius Community</title>
	<meta name="description" content="The latest announcements, releases, and updates from Ivirius Community." />
	<meta name="author" content="Ivirius Community" />
	<meta name="theme-color" content="#6ba4ff" />
	{#if featured?.header_image}
		<meta property="og:image" content={featured.header_image.startsWith('http') ? featured.header_image : `https://ivirius.com${featured.header_image}`} />
	{/if}
</svelte:head>

<main class="news-page">
	{#if featured}
		<section class="featured" aria-labelledby="featured-title">
			{#if featured.header_image}
				<div class="featured-backdrop" style={`background-image: url("${featured.header_image}")`}></div>
			{/if}
			<div class="featured-inner">
				<div class="featured-copy">
					<div class="eyebrow"><span class="eyebrow-dot"></span> Latest from Ivirius</div>
					{#if featured.publisher}
						<p class="publisher">{featured.publisher}</p>
					{/if}
					<h1 id="featured-title">{featured.title}</h1>
					{#if featured.description}
						<p class="featured-description">{featured.description}</p>
					{/if}
					<div class="featured-meta">
						{#if featured.date}<span>{formatDate(featured.date)}</span>{/if}
						<span>Featured story</span>
					</div>
					<div class="featured-actions">
						<Fluent.Button variant="accent" href={`/news/${featured.slug}`}>
							Read the story <span aria-hidden="true">↗</span>
						</Fluent.Button>
					</div>
				</div>
				{#if featured.header_image}
					<a class="featured-media" href={`/news/${featured.slug}`} aria-label={`Read ${featured.title}`}>
						<img src={featured.header_image} alt="" fetchpriority="high" />
					</a>
				{/if}
			</div>
		</section>
	{/if}

	<section class="articles-section" aria-labelledby="articles-title">
		<div class="section-heading">
			<div>
				<p class="eyebrow">From the community</p>
				<h2 id="articles-title">{featured ? 'More stories' : 'Community news'}</h2>
				<p class="section-description">Announcements, product updates, and things happening across Ivirius.</p>
			</div>
			{#if allItems.length > 0}
				<span class="article-count">{allItems.length} {allItems.length === 1 ? 'article' : 'articles'}</span>
			{/if}
		</div>

		{#if articles.length > 0}
			<div class="article-grid">
				{#each articles as article (article.slug)}
					<a class="article-card" href={`/news/${article.slug}`}>
						<div class="article-image">
							{#if article.header_image}
								<img src={article.header_image} alt="" loading="lazy" />
							{:else}
								<div class="image-placeholder"><span>IV</span></div>
							{/if}
							<span class="card-arrow" aria-hidden="true">↗</span>
						</div>
						<div class="article-content">
							{#if article.publisher}
								<p class="publisher">{article.publisher}</p>
							{/if}
							<h3>{article.title}</h3>
							<div class="article-meta">
								{#if article.date}<time datetime={article.date}>{formatDate(article.date)}</time>{/if}
								<span>Read story</span>
							</div>
						</div>
					</a>
				{/each}
			</div>
		{:else if !featured}
			<div class="empty-state">
				<div class="empty-icon" aria-hidden="true">IV</div>
				<h2>No news just yet</h2>
				<p>Updates from Ivirius Community will appear here.</p>
			</div>
		{:else}
			<div class="single-story">
				<p>You’re all caught up. Check back for the next community update.</p>
			</div>
		{/if}
	</section>
</main>

<style>
	:global(body) {
		background: var(--fds-solid-background-base);
		color: var(--fds-text-primary);
	}

	.news-page {
		--news-content-width: 1240px;
		width: 100%;
		padding-bottom: 88px;
	}

	.featured {
		position: relative;
		isolation: isolate;
		min-height: 430px;
		overflow: hidden;
		border-bottom: 1px solid var(--fds-divider-stroke-default);
		background: var(--fds-solid-background-secondary);
	}

	.featured-backdrop {
		position: absolute;
		z-index: -2;
		inset: 0;
		background-position: center;
		background-size: cover;
		opacity: 0.2;
		filter: blur(2px);
		transform: scale(1.03);
	}

	.featured::after {
		position: absolute;
		z-index: -1;
		inset: 0;
		content: '';
		background: linear-gradient(90deg, var(--fds-solid-background-base) 0%, color-mix(in srgb, var(--fds-solid-background-base) 92%, transparent) 48%, color-mix(in srgb, var(--fds-solid-background-base) 48%, transparent) 100%);
	}

	.featured-inner {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(360px, 1.1fr);
		align-items: center;
		gap: clamp(32px, 6vw, 88px);
		width: min(var(--news-content-width), calc(100% - 64px));
		min-height: 430px;
		margin: 0 auto;
		padding: 56px 0;
	}

	.featured-copy {
		max-width: 560px;
	}

	.eyebrow {
		display: flex;
		align-items: center;
		gap: 9px;
		margin: 0 0 18px;
		color: var(--fds-text-secondary);
		font-size: 0.78rem;
		font-weight: 650;
		letter-spacing: 0.11em;
		text-transform: uppercase;
	}

	.eyebrow-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--fds-accent-default);
	}

	.publisher {
		margin: 0 0 8px;
		color: var(--fds-accent-text-primary);
		font-size: 0.82rem;
		font-weight: 600;
	}

	.featured h1 {
		max-width: 680px;
		margin: 0;
		font-size: clamp(2.2rem, 4.5vw, 4.2rem);
		font-weight: 650;
		line-height: 1.06;
		letter-spacing: -0.045em;
		text-wrap: balance;
	}

	.featured-description {
		max-width: 520px;
		margin: 20px 0 0;
		color: var(--fds-text-secondary);
		font-size: 1.05rem;
		line-height: 1.65;
	}

	.featured-meta,
	.article-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		color: var(--fds-text-secondary);
		font-size: 0.82rem;
	}

	.featured-meta {
		margin-top: 24px;
	}

	.featured-meta span + span::before {
		content: '•';
		margin-right: 12px;
		color: var(--fds-text-tertiary);
	}

	.featured-actions {
		margin-top: 28px;
	}

	.featured-media {
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 10;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: 12px;
		background: var(--fds-card-background-default);
		box-shadow: 0 16px 48px rgb(0 0 0 / 18%);
	}

	.featured-media img,
	.article-image img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 220ms ease;
	}

	.featured-media:hover img,
	.article-card:hover .article-image img {
		transform: scale(1.025);
	}

	.articles-section {
		width: min(var(--news-content-width), calc(100% - 64px));
		margin: 0 auto;
		padding-top: 64px;
	}

	.section-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 24px;
		margin-bottom: 28px;
	}

	.section-heading .eyebrow {
		margin-bottom: 8px;
	}

	.section-heading h2 {
		margin: 0;
		font-size: clamp(1.8rem, 3vw, 2.4rem);
		font-weight: 650;
		letter-spacing: -0.035em;
	}

	.section-description {
		margin: 9px 0 0;
		color: var(--fds-text-secondary);
		line-height: 1.5;
	}

	.article-count {
		flex: none;
		padding: 6px 11px;
		border: 1px solid var(--fds-control-stroke-default);
		border-radius: 999px;
		color: var(--fds-text-secondary);
		font-size: 0.78rem;
	}

	.article-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 20px;
	}

	.article-card {
		display: flex;
		min-width: 0;
		flex-direction: column;
		overflow: hidden;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: 9px;
		background: var(--fds-card-background-default);
		color: inherit;
		text-decoration: none;
		transition: border-color 160ms ease, background 160ms ease, transform 160ms ease;
	}

	.article-card:hover {
		border-color: var(--fds-control-stroke-secondary);
		background: var(--fds-card-background-secondary);
		transform: translateY(-2px);
	}

	.article-card:focus-visible,
	.featured-media:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 3px;
	}

	.article-image {
		position: relative;
		overflow: hidden;
		aspect-ratio: 16 / 9;
		background: var(--fds-control-fill-secondary);
	}

	.image-placeholder {
		display: grid;
		width: 100%;
		height: 100%;
		place-items: center;
		background: linear-gradient(135deg, var(--fds-control-fill-secondary), var(--fds-solid-background-tertiary));
		color: var(--fds-text-secondary);
		font-size: 2.5rem;
		font-weight: 700;
		letter-spacing: -0.08em;
	}

	.card-arrow {
		position: absolute;
		right: 14px;
		bottom: 14px;
		display: grid;
		width: 34px;
		height: 34px;
		place-items: center;
		border: 1px solid rgb(255 255 255 / 24%);
		border-radius: 50%;
		background: rgb(0 0 0 / 48%);
		color: white;
		font-size: 1rem;
		opacity: 0;
		transform: translateY(4px);
		transition: opacity 160ms ease, transform 160ms ease;
	}

	.article-card:hover .card-arrow,
	.article-card:focus-visible .card-arrow {
		opacity: 1;
		transform: translateY(0);
	}

	.article-content {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: 20px;
	}

	.article-content h3 {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 620;
		line-height: 1.35;
		letter-spacing: -0.015em;
		text-wrap: pretty;
	}

	.article-meta {
		justify-content: space-between;
		margin-top: auto;
		padding-top: 24px;
		font-size: 0.76rem;
	}

	.article-meta span {
		color: var(--fds-accent-text-primary);
		font-weight: 600;
	}

	.empty-state,
	.single-story {
		padding: 64px 24px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: 9px;
		background: var(--fds-card-background-default);
		text-align: center;
	}

	.empty-icon {
		display: grid;
		width: 56px;
		height: 56px;
		margin: 0 auto 18px;
		place-items: center;
		border-radius: 14px;
		background: var(--fds-control-fill-secondary);
		color: var(--fds-text-secondary);
		font-weight: 700;
	}

	.empty-state h2 {
		margin: 0;
		font-size: 1.35rem;
	}

	.empty-state p,
	.single-story p {
		margin: 10px 0 0;
		color: var(--fds-text-secondary);
	}

	@media (max-width: 900px) {
		.featured-inner {
			grid-template-columns: 1fr;
			gap: 32px;
			padding: 48px 0;
		}

		.featured-copy {
			max-width: 720px;
		}

		.featured-media {
			max-width: 720px;
		}

		.article-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 600px) {
		.featured-inner,
		.articles-section {
			width: min(100% - 36px, var(--news-content-width));
		}

		.featured-inner {
			min-height: 0;
			padding: 42px 0;
		}

		.featured h1 {
			font-size: clamp(2rem, 10vw, 3rem);
		}

		.articles-section {
			padding-top: 44px;
		}

		.article-grid {
			grid-template-columns: 1fr;
			gap: 14px;
		}

		.section-heading {
			align-items: start;
		}

		.article-count {
			margin-top: 6px;
		}

		.card-arrow {
			opacity: 1;
			transform: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after {
			scroll-behavior: auto !important;
			transition-duration: 0.01ms !important;
			animation-duration: 0.01ms !important;
		}
	}
</style>
