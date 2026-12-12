---
title: "Writing docs"
description: "How code blocks, tables and other Markdown render in these docs"
---

# Writing docs

Every page in this section is a Markdown file. Put it in a folder under `src/routes/docs/`, add the title and description at the top, and it shows up in the navigation on its own.

# Code blocks

Wrap code in three backticks and name the language after the opening fence. The language label and a copy button appear on their own.

## PowerShell

```powershell
$cert = Import-Certificate -FilePath .\App.cer -CertStoreLocation Cert:\LocalMachine\TrustedPeople
Add-AppxPackage -Path .\App.msixbundle -DependencyPath .\VCLibs.appx

Get-AppxPackage *Rebound* | ForEach-Object {
    Write-Host "$($_.Name) $($_.Version)"
}
```

## C#

```csharp
public sealed partial class MainWindow : Window
{
    private readonly ILogger<MainWindow> _logger;

    public MainWindow(ILogger<MainWindow> logger)
    {
        InitializeComponent();
        _logger = logger;
        SystemBackdrop = new MicaBackdrop();
    }

    private async void OnInstallClick(object sender, RoutedEventArgs e)
    {
        var result = await Installer.RunAsync(timeout: TimeSpan.FromSeconds(30));
        _logger.LogInformation("Install finished with {Code}", result.ExitCode);
    }
}
```

## XAML

```xml
<Page
    x:Class="Rebound.Views.SettingsPage"
    xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">

    <StackPanel Spacing="8" Padding="24">
        <ToggleSwitch Header="Use Mica" IsOn="{x:Bind ViewModel.UseMica, Mode=TwoWay}" />
        <Button Content="Apply" Style="{StaticResource AccentButtonStyle}" />
    </StackPanel>
</Page>
```

## JSON

```json
{
  "name": "rebound",
  "version": "0.0.11",
  "channels": ["stable", "preview"],
  "telemetry": false
}
```

## Shell

```bash
git clone https://github.com/IviriusCommunity/Rebound.git
cd Rebound/build
./build.sh --configuration Release || echo "build failed"
```

## JavaScript

```js
const res = await fetch(`/api/releases/${id}`);
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const { version, notes } = await res.json();
```

## Diff

```diff
- Add-AppxPackage -Path .\App.msix
+ Add-AppxPackage -Path .\App.msixbundle -ForceApplicationShutdown
```

## Plain text

A block with no language, or one the site does not know, is shown as plain text.

```
C:\Users\you\Desktop\Rebound Installer.exe
```

# Inline code

Use backticks for short snippets like `Add-AppxPackage`, file names like `Build.ps1` or paths like `\build\`.

# Tables

| Language | Fence | Used for |
|---|---|---|
| PowerShell | `powershell` | Install and build scripts |
| C# | `csharp` | App code |
| XAML | `xml` | Layouts and styles |
| JSON | `json` | Settings and manifests |

# Quotes

> Keep steps short and put the command in a code block, not in a sentence.

# Lists

1. Create the folder and the `+page.md` file.
2. Add `title` and `description` at the top.
3. Run the site and check the page in the sidebar.

- Bullet lists work too.
  - Nested items are indented by two spaces.
