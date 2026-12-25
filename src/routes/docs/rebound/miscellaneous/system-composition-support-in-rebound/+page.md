---
title: "System composition support in Rebound"
description: "Toggle system composition support in Rebound apps."
---

<script>
	import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# System composition support in Rebound

---

By default, WinUI apps use something called a lifted compositor: they draw their own UI inside the current process, without using the system's own composition capabilities. This is great for isolation and forwards compatibility, but not so good for visual effects. Since lifted composition requires that the app draws everything on its own, it also requires that the app can access every surface it can draw over. This would be dangerous for security to enable outside the current window, since it would expose all the pixels underneath the app to a potentially unprivileged process, and therefore allow the app in question to capture things like credentials, photos, and anything else that could be on your screen.

Using the system compositor solves the issues above by providing a secure implementation of backdrop blurs (the app cannot access the pixels on screen, as the Desktop Window Manager handles every drawing operation) and more optimized memory management (DWM owns the drawing stack, including all the memory required for it).

<Fluent.InfoBar severity="caution" title="Warning" message="Since this feature is still experimental, it won't work on every Windows version. Please proceed with caution and follow the instructions below carefully." open/>

## Side by side

Below, you can see the difference between an app that uses the lifted compositor, and one that uses the system compositor.

| Lifted compositor | System compositor |
| - | - |
| <img src="/docs/rebound/system-composition/lifted-compositor.png"/> | <img src="/docs/rebound/system-composition/system-compositor.png"/> |

As you can see, the difference is subtle, but still noticeable, especially on wallpapers and backgrounds with a bit higher contrast.

## How to toggle

To enable system composition support, go to `%LOCALAPPDATA%\Rebound` and create an empty file named `use_system_composition`. Once that is done, restart any Rebound app you want to see this effect applied to. **If the apps crash afterwards, revert the change by deleting the file.**