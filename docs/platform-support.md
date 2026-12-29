# Platform support

iPhone and Android are equal, first-class senders. Local Wi-Fi has a first working version. The other rows describe the plan.

| Method | iOS | Android |
| --- | --- | --- |
| Local Wi-Fi (main method) | First version | First version |
| Bluetooth (fallback) | Not possible | Planned |
| AirDrop | Not possible | Not possible |

- **Local Wi-Fi** is the main method because it can serve both platforms.
- **Bluetooth** is a fallback for Android only. iPhones do not send photos through standard Bluetooth file transfer.
- **AirDrop** has no public API that lets a third-party app receive files, and Android phones do not offer it.

## Original quality

"Original quality" means that the received file is byte-for-byte identical to the file sent. Nothing is compressed, resized, converted or removed, including metadata.

The phone can change a file before Flingit sees it. Phone browsers and photo pickers may convert HEIC to JPEG, or compress a video, before sending. Flingit saves exactly the bytes it gets, but it cannot tell whether the phone converted a file first. **Browse files** on the phone page is a second way to pick a file if **Choose photos or videos** gives a converted one. On iPhone, save the video to the Files app first. Original quality must be tested on real iPhone and Android devices, by comparing checksums of the original and the received file.

## Formats

- **Photos:** HEIC/HEIF, JPEG, PNG, WebP and DNG
- **Videos:** MP4, M4V, MOV, 3GP, WebM and MKV

They work with both platforms, at any size. Other files are refused. Whether a video plays on the phone depends on the phone. Saving always works.
