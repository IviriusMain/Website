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
    <meta name="description" content="Ivirius Community official website" />
    <meta name="author" content="Ivirius Community" />
    <meta name="theme-color" content="#74b67f" />

    <meta property="og:title" content="News - Ivirius Community" />
    <meta property="og:description" content="The latest announcements, releases, and updates from Ivirius Community." />
	{#if featured?.header_image}
		<meta
			property="og:image"
			content={featured.header_image.startsWith('http')
				? featured.header_image
				: `https://ivirius.com${featured.header_image}`}
		/>
		<meta
			property="twitter:image"
			content={featured.header_image.startsWith('http')
				? featured.header_image
				: `https://ivirius.com${featured.header_image}`}
		/>
	{/if}
    <meta property="og:image:alt" content="Ivirius Community" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1600" />
    <meta property="og:image:height" content="900" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://ivirius.com/" />
    <meta property="og:site_name" content="Ivirius Community" />

    <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<main class="news-page">
	{#if featured}
		<section class="featured" aria-labelledby="featured-title">
			<div class="featured-copy">
				{#if featured.publisher}
					<Fluent.TextBlock variant="bodyStrong" tag="p" class="publisher">
						{featured.publisher}
					</Fluent.TextBlock>
				{/if}

				<Fluent.TextBlock
					variant="titleLarge"
					tag="h1"
					id="featured-title"
					class="featured-title"
				>
					{featured.title}
				</Fluent.TextBlock>

				{#if featured.description}
					<Fluent.TextBlock variant="bodyLarge" tag="p" class="featured-description">
						{featured.description}
					</Fluent.TextBlock>
				{/if}

				{#if featured.date}
					<Fluent.TextBlock variant="caption" tag="p" class="featured-date">
						<time datetime={featured.date}>{formatDate(featured.date)}</time>
					</Fluent.TextBlock>
				{/if}

				<Fluent.Button variant="accent" href={`/news/${featured.slug}`}>
					Read the story
				</Fluent.Button>
			</div>

			{#if featured.header_image}
				<a class="featured-media" href={`/news/${featured.slug}`} aria-label={`Read ${featured.title}`}>
					<img src={featured.header_image} alt="" fetchpriority="high" />
				</a>
			{/if}
		</section>
	{/if}

	<section class="articles-section" aria-labelledby="articles-title">
		<header class="section-heading">
			<div class="section-heading-copy">
				<Fluent.TextBlock variant="title" tag="h2" id="articles-title">
					{featured ? 'More stories' : 'Community news'}
				</Fluent.TextBlock>
				<Fluent.TextBlock variant="body" tag="p" class="section-description">
					Announcements, product updates, and things happening across Ivirius Community.
				</Fluent.TextBlock>
			</div>
		</header>

		{#if articles.length > 0}
			<div class="article-grid">
				{#each articles as article (article.slug)}
					<article class="article-card">
						{#if article.header_image}
							<a class="article-image" href={`/news/${article.slug}`} aria-label={`Read ${article.title}`}>
								<img src={article.header_image} alt="" loading="lazy" />
							</a>
						{/if}

						<div class="article-content">
							{#if article.publisher}
								<Fluent.TextBlock variant="bodyStrong" tag="p" class="publisher">
									{article.publisher}
								</Fluent.TextBlock>
							{/if}

							<Fluent.TextBlock variant="subtitle" tag="h3" class="article-title">
								{article.title}
							</Fluent.TextBlock>

							<div class="article-footer">
								{#if article.date}
									<Fluent.TextBlock variant="caption" tag="p">
										<time datetime={article.date}>{formatDate(article.date)}</time>
									</Fluent.TextBlock>
								{/if}

								<Fluent.Button variant="hyperlink" href={`/news/${article.slug}`}>
									Read story
								</Fluent.Button>
							</div>
						</div>
					</article>
				{/each}
			</div>
		{:else if !featured}
			<div class="empty-state">
				<Fluent.TextBlock variant="title" tag="h2">No news just yet</Fluent.TextBlock>
				<Fluent.TextBlock variant="body" tag="p">
					Updates from Ivirius Community will appear here.
				</Fluent.TextBlock>
			</div>
		{:else}
			<Fluent.TextBlock variant="body" tag="p" class="single-story">
				You’re all caught up. Check back for the next community update.
			</Fluent.TextBlock>
		{/if}
	</section>
</main>

<style>
	:global(body) {
		background: var(--fds-solid-background-base);
		color: var(--fds-text-primary);
	}

	.news-page {
		--news-content-width: 1200px;
		width: min(var(--news-content-width), calc(100% - 64px));
		margin-inline: auto;
		padding-block: 48px 80px;
	}

	.featured {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		align-items: center;
		gap: 48px;
		padding-bottom: 48px;
		border-bottom: 1px solid var(--fds-divider-stroke-default);
	}

	.featured-copy {
		display: flex;
		align-items: flex-start;
		flex-direction: column;
		gap: 16px;
	}

	.publisher {
		margin: 0;
		color: var(--fds-accent-text-primary);
	}

	.featured-title,
	.featured-description,
	.featured-date {
		margin: 0;
	}

	.featured-title {
		max-width: 18ch;
	}

	.featured-description {
		max-width: 52ch;
		color: var(--fds-text-secondary);
	}

	.featured-date {
		color: var(--fds-text-secondary);
	}

	.featured-media {
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 10;
		background: var(--fds-solid-background-secondary);
		border-radius: 4px;
	}

	.featured-media img,
	.article-image img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.featured-media:focus-visible,
	.article-image:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 3px;
	}

	.articles-section {
		padding-top: 40px;
	}

	.section-heading {
		margin-bottom: 24px;
	}

	.section-heading-copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}

	.section-heading-copy :global(h2),
	.section-heading-copy :global(p) {
		margin: 0;
	}

	.section-description {
		color: var(--fds-text-secondary);
	}

	.article-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 28px 24px;
	}

	.article-card {
		display: flex;
		min-width: 0;
		flex-direction: column;
	}

	.article-image {
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 9;
		background: var(--fds-solid-background-secondary);
		border-radius: 8px;
	}

	.article-content {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		padding-top: 16px;
	}

	.article-title {
		margin: 0;
	}

	.article-footer {
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: auto;
		padding-top: 16px;
	}

	.article-footer p {
		margin: 0;
		color: var(--fds-text-secondary);
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		padding-block: 32px;
	}

	.empty-state h2,
	.empty-state p,
	.single-story {
		margin: 0;
	}

	.single-story {
		padding-block: 20px;
		color: var(--fds-text-secondary);
	}

	@media (max-width: 900px) {
		.article-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.featured {
			gap: 32px;
		}
	}

	@media (max-width: 640px) {
		.news-page {
			width: min(100% - 36px, var(--news-content-width));
			padding-block: 32px 56px;
		}

		.featured {
			grid-template-columns: 1fr;
			gap: 24px;
			padding-bottom: 32px;
		}

		.featured-title {
			max-width: none;
		}

		.articles-section {
			padding-top: 32px;
		}

		.article-grid {
			grid-template-columns: 1fr;
			gap: 28px;
		}
	}
</style>
