<p align="center">
  <img src="docs/images/pages/security.webp" alt="Security. How Flingit protects your files, and how to report a problem." width="100%">
</p>

<h1 align="center">Security</h1>

<p align="center">
  <a href="README.md">Home</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="CODE_OF_CONDUCT.md">Code of conduct</a> ·
  <b>Security</b> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/platform-support.md">Platform support</a>
</p>

## Supported versions

Flingit is in early development and has no stable release. Only the latest code on the `main` branch gets security fixes.

## How transfers are protected

<p align="center">
  <img src="docs/images/pages/security-secret.webp" alt="Random secret. Every link gets a new 128-bit secret that cannot be guessed." width="32%">
  <img src="docs/images/pages/security-close.webp" alt="Closes itself. Stop ends a link for good. So does 30 minutes without use." width="32%">
  <img src="docs/images/pages/security-network.webp" alt="Not encrypted. Transfers use plain HTTP, so use a network you trust." width="32%">
</p>

- The local server only runs while the QR code is shown, and only on the computer's address on the current network.
- Every link contains a new random 128-bit secret. **Stop** ends it for good, and so does leaving it unused for 30 minutes. You can change that time in Settings.
- Only supported photo and video formats are saved. Names are cleaned, and existing files are never replaced.
- Phones can only open files that were chosen on the Send page, and only through random ids. Removing one, or **Stop**, ends access.

> [!WARNING]
> The connection uses plain HTTP. Someone who can read traffic on the same network could see the files and the link, so use a network you trust.

## Reporting a problem

> [!IMPORTANT]
> Please do not open a public issue.

Use **Report a vulnerability** in the Security tab of this repository on GitHub.

Include what you found, how to reproduce it, and which desktop OS and Flingit version you used.

<p align="center">
  <img src="docs/images/en/footer.webp" alt="Scan it. Fling it. Done." width="100%">
</p>
