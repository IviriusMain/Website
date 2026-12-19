---
title: "Configuration"
description: "Rebound Control Panel configuration page."
---

<script>
        //Imports
        import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Configuration

---

This page contains items found inside `System Properties - Computer Name` and `System Properties - Hardware`, specifically computer name, description, and device installation settings.

<Fluent.InfoBar severity=caution open title="Missing features" message="The following features are not implemented: domain/workgroup join via Network ID, domain/workgroup change"/>

<img src="/docs/rebound/apps/control-panel/configuration.png"/>

## Options

| Name | Description |
| - | - |
| Computer name | - |
| Computer description | - |
| Device Manager | Open the Device Manager app. |
| OEM apps | Toggle automated installation of OEM apps (also known as `Device installation settings` in Windows). |