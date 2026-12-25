---
title: "Display"
description: "Rebound Control Panel display page."
---

<script>
        //Imports
        import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Display

---

This page combines the SDR display color calibration wizard with the ClearType tuning utility. 

SDR display color calibration launches in its own window and applies an inversion filter over the currently used color profile. If your display supports HDR, it's recommended to use the Windows HDR Calibration utility instead to calibrate display brightness accordingly.

<Fluent.InfoBar severity=caution open title="Experimental feature" message="Display Color Calibration (SDR Calibration) relies on a custom implementation that has not been tested extensively."/>

Font smoothing settings were originally designed for CRT displays, where subpixel rendering was clearly visible to the naked eye. On HiDPI displays, these small tweaks tend to be very hard to notice.

<Fluent.InfoBar severity=attention open title="Important detail" message="Font smoothing settings do not apply to DirectWrite and other modern Windows font rendering technologies (they only apply to GDI rendered text - Win32 applications like Control Panel Applets, and File Explorer dialogs)."/>

<img src="/docs/rebound/apps/control-panel/display.png"/>

## Options

<Fluent.InfoBar severity=attention open title="Important detail" message="Changing font settings will prompt to refresh Win32 apps to see the changes applied. Note that some apps may not show the updated configuration immediately and may require a restart."/>

| Name | Description |
| - | - |
| Display Color Calibration (SDR Calibration) | Calibrate SDR color profiles for the current monitor. |
| Windows HDR Calibration | Calibrate HDR brightness and contrast for supported HDR monitors. |
| Font smoothing | Type of font smoothing. You can select from `None`, `Standard`, and `ClearType`. |
| ClearType level | The intensity of ClearType subpixel rendering. |
| Gamma | The gamma value of ClearType font rendering. |
| Subpixel layout | Physical arrangement of color elements in the pixels on your display. |