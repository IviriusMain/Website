---
title: "Environment variables"
description: "Rebound Control Panel environment variables page."
---

<script>
        //Imports
        import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Environment variables

---

<Fluent.InfoBar severity=caution open title="Caution" message="Modifying these values without prior knowledge of their functionality can potentially brick your Windows machine. If you don't know what a variable does, don't modify it."/>

Environment variables are a collection of variables accessible to every program in Windows at runtime, hence the "environment" labeling. The most commonly used variable is `PATH`, used by apps to locate processes by file name instead of full path (ex: `control.exe` instead of `C:\Windows\System32\control.exe`).

Environment variables have two scopes: user and global. Editing global environment variables requires administrator privileges.

This page displays environment variables in two lists by scope, as a table with two columns: `Name` and `Value`. You can add, edit, or delete a selected variable from the target list.

<img src="/docs/rebound/apps/control-panel/environment-variables.png"/>

Editing an environment variable will bring up either a simple text input field or a vertical list of items, if the variable in question contains the semicolon separator.

| Simple text input | Items list |
| - | - |
| <img src="/docs/rebound/apps/control-panel/environment-variables-input.png"/> | <img src="/docs/rebound/apps/control-panel/environment-variables-list.png"/> |

## Options

| Name | Description |
| - | - |
| User variables | View and edit environment variables for the current user. |
| Global variables | View and edit environment variables for all users. |