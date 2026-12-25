---
title: "Installing Rebound"
description: "Learn how to install Rebound from the available sources."
---

<script>
	import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Installing Rebound

---

Rebound distribution is a bit complicated to grasp at first, since there are so many parts to account for. When you download Rebound from anywhere, what you are actually getting is Rebound Hub: the dashboard application for all of Rebound. This is where you'll be able to install all of your mods later on.

Rebound Hub can be downloaded from the following places:

## Microsoft Store

The version of Rebound Hub in the Microsoft Store is a special edition, designed specifically for Store distribution. It's a one-time purchase meant for people who wish to support our work, or for those who would rather not deal with the hassle of manually downloading an installer all the time.

## Website/GitHub repository

Downloading Rebound Hub from here will give you an executable file, which contains the Rebound Hub package, alongside its certificate file. The certificate is installed first, then the package is extracted and opened. You should be able to see the App Installer window on your screen now; press `Install` and wait a few seconds, or up to a minute in some cases.

---

Now that you have installed Rebound Hub, it's time to install Rebound itself. Open Rebound Hub and head over to the `Rebound` tab in the sidebar - it should say that Rebound is not installed. Look for the `Install` button on the right and tap it; this will install every mandatory mod. After it's done, you can open the dropdown next to the `Uninstall` button to reveal the `Installation templates` menu. From there, you can select a template you wish to apply, and the Rebound apps corresponding to the selected template will be installed.

Some mods will be pulled as dependencies of others. If you see a mod installing itself without you having explicitly installed it, that's likely why.

Mods can have variants, such as `About Windows`, which can trigger different behaviors. Variants are designed to offer more variety in Rebound without causing conflicts between mods.