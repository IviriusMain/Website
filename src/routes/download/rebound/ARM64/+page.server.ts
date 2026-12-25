import { redirect } from '@sveltejs/kit';

export function load() {
    redirect(302, 'https://github.com/IviriusCommunity/Rebound/releases/download/v0.0.11/ReboundHubInstaller-ARM64.exe', {
        external: true
    });
}