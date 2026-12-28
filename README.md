# InkFlow · Production planning demo

Can a factory finish order 74858 by July 13 if a pigment shipment arrives four days late? InkFlow follows the order from customer demand through the recipe, purchase order and production schedule.

[Interactive snapshot](./index.html) · [Video walkthrough](./video.html) · [MP4 recording](./InkFlow-Demo.mp4)

## Try the investigation

Open **Order 74858** and switch between **Expected** and **Slower**. Both scenarios use the same schedule and the July 6, 2025 planning snapshot.

| Receipt of PO4343 | Batch at Plant 5 | Ink 25 outstanding on July 13 |
| --- | --- | ---: |
| July 11 · Expected | Starts on schedule | 0.000 kg |
| July 15 · Slower | Blocked at the scheduled start | 350.971 kg |

Choose **Inspect calculation** to see why a 45 kg ingredient shortage can block 350.971 kg of finished ink. **Open evidence** traces the figures to the sales line, dispatches, opening stock and purchase order. The plan assumes same-day inspection and release. Actual customer delivery depends on shipping as well.

- **Batch 81710** explores a separate quality hold. Compare its effective date with the date the planner first knew about it.
- **Engineering** follows the records through the data pipeline and summarizes recovery checks and scheduling trade-offs.
- **Watch Demo** plays a 1 minute 46 second captioned recording. It includes Ask InkFlow and warehouse checks from the full local application.

## Run locally

From this folder, start a static server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in a modern browser. Press Ctrl+C to stop the server. Use loopback or HTTPS so the browser can load `evidence.json` and verify its SHA-256 digest with Web Crypto. Opening the HTML directly from disk bypasses the server and can prevent verification.

## Package scope

This read-only site uses synthetic factory records and two saved scenarios. It runs entirely in the browser with bundled HTML, CSS, JavaScript, JSON, fonts and media. It requires no build step, API, database or account.

Serve the folder contents together, preserving filenames and the empty `.nojekyll` file. All site paths are relative. The bundled Inter font is distributed under the [SIL Open Font License](./OFL.txt).
