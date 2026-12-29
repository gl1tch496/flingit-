# Security

## Supported versions

Flingit is in early development and has no stable release. Only the latest code on the `main` branch gets security fixes.

## How transfers are protected

- The local server only runs while the QR code is shown, and only on the computer's address on the current network.
- Every link contains a new random 128-bit secret. **Stop** ends it for good, and so does leaving it unused for 30 minutes. You can change that time in Settings.
- Only supported photo and video formats are saved. Names are cleaned, and existing files are never replaced.
- Phones can only open files that were chosen on the Send page, and only through random ids. Removing one, or **Stop**, ends access.
- The connection uses plain HTTP. Someone who can read traffic on the same network could see the files and the link, so use a network you trust.

## Reporting a problem

Please do not open a public issue. Use **Report a vulnerability** in the Security tab of this repository on GitHub.

Include what you found, how to reproduce it, and which desktop OS and Flingit version you used.
