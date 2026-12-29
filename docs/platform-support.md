<p align="center">
  <img src="images/pages/platforms.webp" alt="Platform support. What works on iPhone and Android today, and what is planned." width="100%">
</p>

<h1 align="center">Platform support</h1>

<p align="center">
  <a href="../README.md">Home</a> ·
  <a href="../CONTRIBUTING.md">Contributing</a> ·
  <a href="../CODE_OF_CONDUCT.md">Code of conduct</a> ·
  <a href="../SECURITY.md">Security</a> ·
  <a href="architecture.md">Architecture</a> ·
  <b>Platform support</b>
</p>

iPhone and Android are equal, first-class senders. Local Wi-Fi has a first working version. The other rows describe the plan.

<p align="center">
  <img src="images/pages/platforms-wifi.webp" alt="Local Wi-Fi. The main method. First version, for iPhone and Android." width="32%">
  <img src="images/pages/platforms-bluetooth.webp" alt="Bluetooth. Planned as a fallback, for Android only." width="32%">
  <img src="images/pages/platforms-airdrop.webp" alt="AirDrop. Not possible. It has no public API for other apps." width="32%">
</p>

| Method | iOS | Android |
| --- | --- | --- |
| Local Wi-Fi (main method) | First version | First version |
| Bluetooth (fallback) | Not possible | Planned |
| AirDrop | Not possible | Not possible |

- **Local Wi-Fi** is the main method because it can serve both platforms.
- **Bluetooth** is a fallback for Android only. iPhones do not send photos through standard Bluetooth file transfer.
- **AirDrop** has no public API that lets a third-party app receive files, and Android phones do not offer it.

<p align="center">
  <img src="images/en/phones.webp" alt="Works with iPhone and Android. Scan the code and the page opens in the browser." width="60%">
</p>

## Original quality

"Original quality" means that the received file is byte-for-byte identical to the file sent. Nothing is compressed, resized, converted or removed, including metadata.

The phone can change a file before Flingit sees it. Phone browsers and photo pickers may convert HEIC to JPEG, or compress a video, before sending. Flingit saves exactly the bytes it gets, but it cannot tell whether the phone converted a file first. **Browse files** on the phone page is a second way to pick a file if **Choose photos or videos** gives a converted one. On iPhone, save the video to the Files app first. Original quality must be tested on real iPhone and Android devices, by comparing checksums of the original and the received file.

## Formats

- **Photos:** HEIC/HEIF, JPEG, PNG, WebP and DNG
- **Videos:** MP4, M4V, MOV, 3GP, WebM and MKV

They work with both platforms, at any size. Other files are refused. Whether a video plays on the phone depends on the phone. Saving always works.

<p align="center">
  <img src="images/en/footer.webp" alt="Scan it. Fling it. Done." width="100%">
</p>
