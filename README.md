<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/phoxel-logo-gradient-on-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/phoxel-logo-gradient-on-light.svg" />
  <img src=".github/assets/phoxel-logo-gradient-on-light.svg" alt="Phoxel logo" width="500" />
</picture>
</div>

<h3 align="center">phoxy-web</h3>

<h6 align="center">/ˈfɑksi ˌwɛb/</h6>

<p align="center">
    <img src=".github/assets/TransFlag%20Colours.svg" alt="Transgender pride colours" width="400" />
</p>

<p align="center">
    <a href="package.json">
        <img
            alt="Version 1.3.0"
            src=".github/assets/badge-version.svg"
        />
    </a>
    <a href="https://phoxy-web.vercel.app/api/visitors">
        <img
            alt="Visitors: view count"
            src=".github/assets/badge-visitors.svg"
        />
    </a>
    <a href="https://github.com/Haru3S/phoxy-web/deployments/Production">
        <img
            alt="Deploy: view status"
            src=".github/assets/badge-deploy.svg"
        />
    </a>
    <a href="https://phoxy-web.vercel.app">
        <img
            alt="Website: open site"
            src=".github/assets/badge-website.svg"
        />
    </a>
</p>

**phoxy-web** is my personal portfolio website, built with [Astro](https://astro.build/) to showcase my projects, artwork, and other things I've worked on.

This website gives me control over its appearance and experience, with support options using Stripe, NOWPayments, and Steam trade offers.

## 📦 Installing

### Requirements

- **Node.js 22.12.0 or newer**, with npm, as declared in `package.json`. Align your local Node.js version with the hosting runtime for deployment work.
- **Git** to clone the repository.

On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

### Repository Installation

Clone the repository and enter it:

```powershell
git clone https://github.com/Haru3S/phoxy-web.git
Set-Location phoxy-web
```

Install the locked dependencies:

```powershell
npm.cmd ci
```

## 📖 How to Use

### Local Development

Start the development server in the background:

```powershell
npm.cmd run dev -- --background
```

Open the URL reported by the server, normally `http://localhost:4321`. Manage the background server from the repository root:

```powershell
npm.cmd run dev -- status
npm.cmd run dev -- logs
npm.cmd run dev -- stop
```

The homepage, portfolio, links, and Foxtrot entrance use repository data and assets without payment credentials. The support page can render without a database, showing its unavailable-board state. Configure optional services using [Configuration](docs/Wiki/Configuration.md) before using their payment or database features.

### Validation and Build

Run the Astro checks:

```powershell
npm.cmd run check
```

Follow [Testing and validation](docs/Wiki/Testing-and-Validation.md) for the relevant isolated tests and a build with service secrets suppressed. The standard build command is:

```powershell
npm.cmd run build
```

The build prerenders the visitor badge and may query Vercel when its token is present. Ignored local reports and runtime data do not transfer through Git.

## 📖 Documentation

The [website documentation](docs/Wiki/Home.md) covers the current architecture, features, APIs, configuration, security limitations, and development workflows. The pages in `docs/Wiki/` are staged for GitHub Wiki publication and use Wiki page links. See [Wiki maintenance](docs/Wiki/Wiki-Maintenance.md) for navigation, validation, and transfer instructions.
