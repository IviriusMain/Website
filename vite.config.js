
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
import { mdsvex } from 'mdsvex';
import hljs from 'highlight.js';

const escapeHtml = (s) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function highlight(code, lang) {
	const language = lang && hljs.getLanguage(lang) ? lang : null;
	const body = language
		? hljs.highlight(code, { language }).value
		: escapeHtml(code);
	const label = lang || 'text';
	const html =
		`<div class="code-block"><div class="code-head"><span class="code-lang">${escapeHtml(label)}</span>` +
		`<button type="button" class="code-copy" aria-label="Copy code">Copy</button></div>` +
		`<pre><code class="hljs">${body}</code></pre></div>`;
	return `{@html \`${html.replace(/[\\`$]/g, '\\$&')}\`}`;
}

export default {
	plugins: [
		sveltekit({
			adapter: adapter(),
				  extensions: ['.svelte', '.md'],
				  preprocess: [
					  mdsvex({
						  extensions: ['.md'],
						 highlight: { highlighter: highlight }
					  })
				  ],
				  alias: {
					  '$lib': 'src/lib'
				  }
		})
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
};
