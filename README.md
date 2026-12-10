<div align="center">
<picture>
  <img src="https://github.com/Haru3S/phoxy-web/blob/main/.github/assets/Center%20PHXHOUND_2.png?raw=true" height="200" />
</picture>
</div>

<h3 align="center">phoxy-web</h3>

<h6 align="center">/ˈfɑksi ˌwɛb/</h6>

<p align="center">
    <img src="https://raw.githubusercontent.com/Haru3S/phoxy-web/4f38e22803c109330360eaf1777b05aeb21ef116/.github/assets/TransFlag%20Colours.svg" width="400" />
</p>

<p align="center">
    <a href="https://phoxy-web.vercel.app">
        <img
        src="https://img.shields.io/endpoint?url=https%3A%2F%2Fphoxy-web.vercel.app%2Fapi%2Fvisitors&style=for-the-badge&labelColor=363a4f"
        alt="Visitors"
    >
    </a>
    <a href="https://github.com/Haru3S/phoxy-web/commits/main">
        <img
        alt="Deployment Status"
        src="https://img.shields.io/github/checks-status/Haru3S/phoxy-web/main?colorA=363a4f&colorB=a6da95&style=for-the-badge&logo=vercel&logoColor=white&label=Deploy"
        >
    </a>
    <a href="https://phoxy-web.vercel.app">
        <img
        alt="Website Status"
        src="https://img.shields.io/website?url=https%3A%2F%2Fphoxy-web.vercel.app&up_message=Online&down_message=Offline&style=for-the-badge&colorA=363a4f&colorB=a6da95&label=Website&logo=vercel&logoColor=cad3f5"
        >
    </a>
</p>

**phoxy-web** is my personal/portfolio website, built to showcase my projects, artwork, and other things I've worked on. It is built with [Astro](https://astro.build/).

This website gives me control over its appearance and experience, with support options using Stripe, NOWPayments, and Steam trade offers.

Fox Space's Discourse development is retired. Its final implementation and history are
preserved on `feature/fox-space` and must not be merged into production. Foxtrot replaces
it as a private community on hosted Stoat; no Stoat fork, self-hosting or Foxtrot
implementation is planned in this repository maintenance. Active website work continues
on `main`, including the homepage grassland and looping wind. The legacy `/fs` placeholder
remains until a separately requested website update. Ignored local reports and runtime
data do not transfer through Git.

## 📖 Documentation

The [website documentation](docs/Wiki/Home.md) covers the current architecture, features, APIs, configuration, security limitations, and development workflows. The pages in `docs/Wiki/` are staged for GitHub Wiki publication and use Wiki page links. See [Wiki maintenance](docs/Wiki/Wiki-Maintenance.md) for navigation, validation, and transfer instructions.

Use Node.js 22.12.0 or newer and install the locked dependencies with `npm ci`. Run `npm run check`, `npm run build`, and the isolated tests described in [Testing and validation](docs/Wiki/Testing-and-Validation.md). On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.
