---
title: "Compiling locally"
description: "Compile Rebound locally, for personal use or development."
---

<script>
	import * as Fluent from "fluent-svelte";
        import "fluent-svelte/theme.css";
</script>

# Compiling locally

---

Rebound, as most open source projects, can be compiled locally by anyone. This process typically takes ~20 minutes and is only recommended for tech savvy users and software developers willing to contribute to the project.

## Prerequisites

Make sure the following tools are installed:

- Visual Studio 2026 or newer
  - MSVC C++ build tools for your target architecture
  - Windows 26100 SDK
- CMake
- Ninja
- PowerShell 7 or newer
- .NET 10 SDK
- Git

The first step is to clone [the repository](https://github.com/IviriusCommunity/Rebound/) on your machine, either from Visual Studio or the command line:

```powershell
git clone https://github.com/IviriusCommunity/Rebound.git
```

Once that is finished, open `Rebound/build` in the terminal, either from File Explorer `Open in Terminal` or from the already opened terminal window, if you cloned the repository from there:

```powershell
cd Rebound/build
```

Now you can begin compiling Rebound locally, using either of the targets listed below:

## Local installer (recommended)

This is the target recommended for local use. Run this command in the build folder:
```powershell
./build/Build.ps1 -Local
```
This will output the installer file on your desktop, which you can run to begin the installation of Rebound Hub.

## All targets installer

This is the target recommended for development and build distribution:
```powershell
./build/Build.ps1 -Target All -Platform All
```
This will output the installer files on your desktop for both x64 and ARM64, and a `.msixupload` package for Microsoft Store uploads.

The build script also supports the following parameters:

**`-Target`** controls which packages are generated:
- `Store`: Microsoft Store package (`.msixupload`)
- `Installer`: Installer files
- `All`: Both Store and installer packages

**`-Platform`** controls the target architecture:
- `Host`: Current machine's architecture
- `x64`: 64-bit x86
- `ARM64`: ARM64
- `All`: Both x64 and ARM64
