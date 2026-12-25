import { redirect } from '@sveltejs/kit';

export function load() {
    redirect(302, 'https://apps.microsoft.com/detail/9nhptdbxsnvd', {
        external: true
    });
}