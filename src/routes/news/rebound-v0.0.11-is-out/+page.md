---
title: "Rebound v0.0.11 is out!"
avatar: "/Ivirius.png"
publisher: "Andrei Zaiț"
date: "2026-12-25"
header_image: "https://github.com/user-attachments/assets/0c512309-1106-4c8a-8472-408c1c09d341"
---

<script lang="ts">
  import NewsPage from '$lib/NewsPage.svelte';
  export { metadata } from './+page.md'; // if using mdsvex to extract frontmatter
</script>

<NewsPage
  title={metadata.title}
  avatar={metadata.avatar}
  publisher={metadata.publisher}
  date={metadata.date}
  header_image={metadata.header_image}
>

After a year and a half of working on this version, Rebound v0.0.11 is finally out! This is the most reliable release yet, tested by Ivirius Vanguard members constantly for the last few months. The journey of how we got here is an interesting story, so buckle up.

## UWP attempt

This version was never supposed to be anything too fancy, just a quick patch over v0.0.10. The only problem is, I got sidetracked with a challenge: trying to port Rebound to UWP XAML islands. I got the project to a relatively usable state, until I realized it is simply not worth it to continue pursuing an architecture that I would have to maintain myself on every step. UWP XAML islands require you to build your own windowing model, work around some bugs, and are rather unreliable for some applications - for example, settings expanders simply refused to work. I ended up ditching the UWP XAML islands attempt and went for packaged WinUI instead.

## 95% smaller

v0.0.10 was distributed as a 1.2 GB archive containing the entirety of Rebound. After extensive trimming, removal of unnecessary dependencies, assets compression, and individualized distribution, we've managed to bring Rebound down to a total of 70 MB for the installer, which is a reduction of ~95% of the original size!

## A proper control panel

In v0.0.10, the control panel was barely functional, mostly serving as a UI stub. Obviously, that's not what users expect from a control panel, so for 2 months during the summer of 2026, I worked to bring feature completion and parity to the Rebound Control Panel, to bring it on par with Windows' scattered utilities. In v0.0.11, Rebound Control Panel implements system properties, system configuration, DirectX control panel, ClearType tuning, Display Color Calibration, and UAC settings, alongside the reliability monitor, credential manager, and other pages already present inside the original control panel.

<img width="1785" height="1218" alt="image" src="https://github.com/user-attachments/assets/69072596-c7af-49a3-8af7-162f0a8539f2" />

In addition to these, we built the Privacy and User Choice page: a section of Rebound Control Panel where you can tweak telemetry, Windows Update configurations, AI presence across the OS, European Digital Markets Act, and everyone's favorite: a bit of debloating - Rebound Control Panel can uninstall apps like Microsoft Edge and OneDrive, something a lot of powerusers find themselves doing to get a cleaner Windows install. The Privacy and User Choice page only contains the options that are considered as useful as they are harmless to the OS; anything that would be considered a breaking feature isn't included, such as permanently deleting/stopping Windows Update services.

<img width="1785" height="1218" alt="image" src="https://github.com/user-attachments/assets/b6c10210-6c11-4280-9414-4450273012b8" />

## Redesigned apps

Every app in Rebound has been redesigned and extended to better match Fluent Design guidelines and expectations of users. These designs took multiple attempts to get right and have been tweaked according to feedback from community members to satisfy your needs.

| Rebound About | Rebound Disk Cleanup |
| - | - |
| <img width="885" height="1284" alt="image" src="https://github.com/user-attachments/assets/f7d79e1c-2702-4a9e-9ea0-1604cdf2b68f" /> | <img width="735" height="1098" alt="image" src="https://github.com/user-attachments/assets/32ad94b6-e9c7-4653-bcc0-a9b4d21fdefb" /> |

## Extended layouts

Compact apps like Rebound About and Rebound Disk Cleanup now support extended layouts - when resizing the window beyond a certain threshold, an alternative layout will be shown, containing more information than the default compact layout.

<img width="2285" height="1683" alt="image" src="https://github.com/user-attachments/assets/d01ca9dd-badc-4381-a6dd-6328ec8c6bee" />

<img width="1930" height="1394" alt="image" src="https://github.com/user-attachments/assets/2236dd9f-709d-4057-a0fa-94bc42edae72" />

## ARM support

This release brings proper ARM64 support to Rebound, allowing Snapdragon laptop owners to enjoy Rebound to its full extent. All injected DLLs and apps are compiled as ARM64 under a separate installer.

## The star

Take a close look at Rebound Hub; see anything particularly interesting? The header now contains an accent colored star, an effect achieved via Win2D. I noticed that people have been thinking of software as "soulless" lately, where corporate minimalism becomes the priority over anything that can bring you joy when using an app. Because of this, I decided to add the star header to Rebound Hub. Computers are a marvel of engineering, and used to be a place of wonder back when they were still new in households. It's only good that we bring some of those feelings into the modern day without being nostalgic of something.

<img width="2235" height="1338" alt="image" src="https://github.com/user-attachments/assets/de706a2f-8e4b-43cb-9caa-6b4a707b896d" />

## DLL injection

After careful consideration, we decided that the best solution for Rebound in terms of both capabilities and good isolation is to get rid of lazy hooks and Image File Execution Options hijacking, and instead use DLL injection with API hooking. This method has proven itself to be useful (and sometimes more reliable than others) in other popular tools like Windhawk and TranslucentTB: Rebound injects a DLL into a process, the DLL hooks into an API, and the behavior of an app changes, properly integrating Rebound into the system without tampering with anything.

## Per-user install

DLL injection also allowed us to remove components that relied on global configurations (IFEO -> Rebound Launcher executable), making the metamod a complete per-user installation rather than a hybrid of modifications for both the current user and all users at once.

## Experimental system composition support

Rebound v0.0.11 also supports system composition, allowing apps to render their contents through DWM instead of by themselves. This may not seem like much, but it's what brings back the blurs that UWP apps have had for over a decade that WinUI simply could not replicate. More information on this topic can be found here: https://ivirius.com/docs/rebound/miscellaneous/system-composition-support-in-rebound

## Coming soon to the Microsoft Store

Rebound Hub will soon be released in the Microsoft Store for the price of $9.99. Purchasing the Store version is a great way for users to support our work. If you can't afford to pay or simply do not wish to do so, you can still obtain Rebound Hub from the free portable installer.

## Download today

Head over to https://ivirius.com/rebound/ to download this version. Huge thanks to our talented developers (@dangotcrazy and @zingzy) and community members (Ivirius Vanguard members, translators) for their contributions to this project!

</NewsPage>
