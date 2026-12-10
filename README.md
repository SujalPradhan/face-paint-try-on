# Face Paint Try-On

Try tattoos and face paint on your live face before committing to them. Drag a design onto your face, or paint straight on yourself or on a flat face map. Save looks and compare them side by side, live.

Runs entirely in the browser: face tracking with MediaPipe, rendering with three.js. Nothing is uploaded.

**Live:** https://face-paint-try-on.cbse-homework-worker.workers.dev (also on https://sujalpradhan.github.io/face-paint-try-on/)

**Meet bookmark:** https://face-paint-try-on.cbse-homework-worker.workers.dev/meet

## Use

1. Open the page and click **Start camera** (or try the demo head).
2. Drag a tattoo or face paint design onto your face, or pick a brush and paint.
3. **Save look** a few times, then **Compare live** to see them side by side.

## In Google Meet

Open `meet.html` and drag the **Face paint** button to your bookmarks bar. In a call, click the bookmark, then turn your camera off and on. A panel opens where you paint, and everyone in the call sees it. Made for Google Meet in Chrome. Other browser calls (Zoom or Teams on the web) should work the same way but are untested.

The bookmark wraps the page's camera, sends each frame to this app running in a small iframe, and hands the call the painted frames. Frames stay in your browser.

## Designs

Tattoos: teardrop, star trio, tribal cheek, forehead mandala, rose, lightning, heart, constellation, watercolour butterfly, script, dotwork moon, freckles. Face paint: war paint, festival gems, clown, skull, bat mask, spider mask, iron mask, star captain, Joker.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. The camera needs localhost or https.

## Limits

- The face mesh stops near the hairline and jaw, so full-face paints end there.
- Paint does not cover the inside of the mouth.
