---
title: "Advanced"
description: "Rebound Control Panel advanced page."
---

<script>
        //Imports
        import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Advanced

---

<Fluent.InfoBar severity=caution open title="Caution" message="Only modify these settings if you have full knowledge over their effects."/>

This page contains advanced system configuration settings; primarily boot options, memory management, and crash settings.

<Fluent.InfoBar severity=caution open title="Missing features" message="The following features are not implemented: startup selection, some boot options, advanced boot options"/>

<img src="/docs/rebound/apps/control-panel/advanced.png"/>

## Options

| Name | Description |
| - | - |
| Processor scheduling | Supports two values: `Apps and programs` and `Background services`. The selected option will be prioritized by the NT kernel for resource availability. On a personal computer, it is recommended to keep the `Apps and programs` option. On servers, `Background services` may be used more frequently. |
| Pagefile management | `Auto`, `No pagefile`, and `Custom`. It is not recommended to turn off the pagefile as it plays an important role in reliability when the system runs short on physical memory. |
| Pagefile size | Only available when the `Custom` pagefile management option is selected. The appropriate pagefile size depends on available physical memory, application requirements, system commit usage, and crash dump configuration. Windows automatically manages the pagefile size based on system requirements. It is recommended to keep the `Auto` option unless you have a specific reason to configure it manually. |
| Boot manager timeout | The amount of time, in seconds, that the Windows Boot Manager waits for you to choose an operating system or boot option before starting the default one. |
| No GUI boot | The OS boots without a boot logo and spinner. |
| Boot log | Create a log file containing detailed information about the boot process. |
| Base video | Forces Windows to use the basic display driver instead of the installed graphics driver. This option is primarily intended for troubleshooting graphics driver problems. |
| OS boot information | Show driver names on the screen while booting. |
| Automatically restart | Automatically restart the OS if a BSoD (Black Screen of Death, formerly known as a Blue Screen Of Death) occurs. |
| Write an event to the system log | Write an event to the system log, visible inside Event Viewer, in case of a BSoD. |
| Write debugging information | Supports the following values: `Disabled`, `Complete memory dump`, `Kernel memory dump`, `Small memory dump (256 KB)`, `Automatic memory dump`. It is recommended to keep the `Automatic memory dump` option. |
| Small dump directory | The directory where crash dumps are saved. The default location is `%SystemRoot%\Minidump`. |
| Users | Manage users on the current Windows machine. |
| Boot and recovery | View Windows Recovery options in Settings. |
| System protection | Manage security features and view the system protection status. |
| Services | View and manage services. |
| Startup apps | View and manage startup apps in Settings. |