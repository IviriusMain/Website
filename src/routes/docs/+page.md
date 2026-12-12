<script>
    //Imports
    import * as Fluent from "fluent-svelte";
    import "fluent-svelte/theme.css";

</script>

# Welcome to Ivirius™ Community Documentation

### Fluent Design, brought to you everywhere.

*Grow together, develop for the people.*

<div style="height:1px; margin:48px 16px; background: var(--fds-divider-stroke-default)"/>

We're a community of WinUI developers, designers, and Fluent Design fans, working to bring you the best with modern Windows. Since 2020, we've been building native WinUI applications such as Ivirius Text Editor and the Rebound metamod.

In this section, you can find documentation about us, our products, motivations, and everything else you might find useful.

# FAQ

<div class="faq">
<Fluent.Expander expanded>
  Do your apps work on Linux?
  <svelte:fragment slot="content">No, our applications do not support Linux and cannot run under Wine. Projects that rely heavily on Windows-exclusive APIs, such as Rebound, will not be ported to Linux. However, general-purpose apps like Ivirius Text Editor may have Linux builds in the future using cross-platform frameworks like Uno Platform.</svelte:fragment>
</Fluent.Expander>
<Fluent.Expander>
  What is Zippy and where did he come from?
  <svelte:fragment slot="content">Zippy is our mascot featured primarily in AI-related products and branding. Originally created as an April Fools’ joke in 2021, community enthusiasm led us to keep him around. Today, Zippy appears throughout our Discord server, website, GitHub repositories, and in Ivirius Text Editor Plus. Say hello if you find him!</svelte:fragment>
</Fluent.Expander>
<Fluent.Expander>
  Why is Ivirius Text Editor closed source?
  <svelte:fragment slot="content">Ivirius Text Editor is closed source because both free and paid versions share a single codebase. While using a restrictive license could help prevent piracy of the paid version, we prefer to take a gradual approach to properly open sourcing the application in the future, if that will be the case.</svelte:fragment>
</Fluent.Expander>
<Fluent.Expander>
  Is Rebound malware?
  <svelte:fragment slot="content">No, Rebound is not malware. Some antivirus software may flag it due to its potentially invasive (not clearly invasive) nature, but the project is entirely free, open source, and hosted on GitHub. These flags are typically false positives. You can always review the source code yourself before installing to ensure your trust.</svelte:fragment>
</Fluent.Expander>
<Fluent.Expander>
  Is Rebound dangerous or invasive?
  <svelte:fragment slot="content">No, Rebound is not dangerous or inherently invasive. It uses well documented modding techniques such as API hooking via DLL injection, alongside a set of standalone apps. This helps maintain stability with Windows updates and third-party modifications. While no mod can guarantee 100% stability, Rebound is generally considered safer and more reliable than most alternatives, due to the modding layer being as thin as we could get it to be.</svelte:fragment>
</Fluent.Expander>
<Fluent.Expander>
  Do your apps work on Windows 10?
  <svelte:fragment slot="content">Technically, yes; most of our apps would run on Windows 10. However, we do not actively test or optimize them for that platform. Since we aim to take full advantage of the latest Windows APIs and design systems, we recommend using Windows 11 for the best experience and long-term stability, and we cannot provide official support for Windows 10 due to the maintenance burden it implies.</svelte:fragment>
</Fluent.Expander>
<Fluent.Expander>
  Why do you avoid using Acrylic?
  <svelte:fragment slot="content">We intentionally avoid using Acrylic for window backdrops due to a principle of Fluent Design: top-level windows are either Mica or Mica Alt, transient windows are Acrylic. While this is partly subjective, it's one of the details that bring quality to our projects. Additionally, we’ve found that the term 'Acrylic' often sparks unproductive debates in the community, so we’ve chosen to discourage or restrict its use in certain spaces to keep conversations focused and consistent.</svelte:fragment>
</Fluent.Expander>
</div>

<style>

  .faq {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  a {
    color: var(--fds-accent-default);         /* Text color */
    text-decoration: none;  /* Removes underline */
    font-size: 16px;        /* Font size */
    font-family: Arial, sans-serif;  /* Font family */
}

</style>
