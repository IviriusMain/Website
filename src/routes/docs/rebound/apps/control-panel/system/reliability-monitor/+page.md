---
title: "Reliability monitor"
description: "Rebound Control Panel reliability monitor page."
---

<script>
        //Imports
        import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Reliability monitor

---

Reliability monitor is a Windows error reporting utility that displays a reliability graph based on the error history on your computer. The more errors there are, the lower the reliability score will be.

If an app crashed and you want to know what exactly happened or you want to send a crash report, you can use this page to quickly find the crash log.

<img src="/docs/rebound/apps/control-panel/reliability-monitor.png"/>

You can navigate the graph with the arrows on the left and right sides of it. You can also toggle between days and weeks views from the switch right above the graph.

Below the graph you will find 3 separate lists containing errors, warnings, and generic informational events.

<img src="/docs/rebound/apps/control-panel/reliability-monitor-list.png"/>

To view more details, right click an item and click on the `View details` option.

<img src="/docs/rebound/apps/control-panel/reliability-monitor-details.png"/>

You can also copy the raw XML data from the XML tab.

## Options

| Name | Description |
| - | - |
| Export | Export the current reliability history as a `.csv` file. |
| View all events | Open Event Viewer. |