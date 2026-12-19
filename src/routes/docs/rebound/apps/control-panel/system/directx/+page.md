---
title: "DirectX"
description: "Rebound Control Panel DirectX page."
---

<script>
        //Imports
        import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# DirectX

---

<Fluent.InfoBar severity=caution open title="This document is incomplete"/>

This page contains all the options available in the DirectX Control Panel (dxcpl.exe) on Windows 11.

<Fluent.InfoBar severity=caution open title="Developer only" message="These features are only meant for videogame developers and other developers working with DirectX graphical stacks."/>

If a game you're developing crashes and you suspect an issue with Direct3D or the graphics driver, this guide can help you use DXCPL to investigate and diagnose the problem.

<Fluent.InfoBar open title="Note">
    <p>
        DXCPL is largely outdated and is no longer Microsoft's recommended tool for managing Direct3D configuration settings.
        Microsoft recommends using the
        <a href="https://devblogs.microsoft.com/directx/d3dconfig-a-new-tool-to-manage-directx-control-panel-settings">
            D3DConfig tool
        </a>
        instead.
    </p>
</Fluent.InfoBar>

<img src="/docs/rebound/apps/control-panel/directx.png"/>