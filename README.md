# Face Paint Try-On

Try tattoos and face paint on your live face before committing to them. Drag a design onto your face, or paint straight on yourself or on a flat face map. Save looks and compare them side by side, live.

Runs entirely in the browser: face tracking with MediaPipe, rendering with three.js. Nothing is uploaded.

**Live:** https://sujalpradhan.github.io/face-paint-try-on/

## Use

1. Open the page and click **Start camera** (or try the demo head).
2. Drag a tattoo or face paint design onto your face, or pick a brush and paint.
3. **Save look** a few times, then **Compare live** to see them side by side.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. The camera needs localhost or https.

## Limits

- The face mesh stops near the hairline and jaw, so full-face paints end there.
- Paint does not cover the inside of the mouth.
