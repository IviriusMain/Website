---
title: "Uninstalling Rebound"
description: "Learn how to uninstall Rebound properly."
---

<script>
	import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Uninstalling Rebound

---

Rebound is rather simple to uninstall today, compared to previous versions. Since it's distributed as app packages, each one of them can be removed, and the effects are immediate.

Even if you forget to uninstall Rebound the recommended way, you can remove individual parts afterwards easily.

## Recommended

To properly uninstall both Rebound and Rebound Hub, open Rebound Hub, go to `Rebound`, and click `Uninstall` - this will remove every mod. Once that's finished, feel free to uninstall Rebound Hub.

## Manual uninstallation

If you accidentally uninstalled Rebound Hub and forgot to uninstall Rebound from within, you can go to `Settings > Apps > Installed apps`, scroll to the letter `R` or search for `Rebound` - uninstall every package named `Rebound` distributed by `Ivirius Community`. **You may need to kill some processes such as Rebound Shell and Rebound Service Host.** This will leave a bit more trace files than a proper uninstall, but none inside your program directories (`Program Files`, `AppData\Local\Programs`, etc.).