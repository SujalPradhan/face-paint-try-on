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

Objects: halo, orbiting bulbs (pass behind you), lightsaber (held in your hand). Tattoos: teardrop, star trio, tribal cheek, forehead mandala, rose, lightning, heart, constellation, watercolour butterfly, script, dotwork moon, freckles. Face paint: war paint, festival gems, clown, skull, bat mask, spider mask, iron mask, star captain, Joker.

Click an object to turn it on or off. Objects that use hand tracking or the person cut-out load those models the first time you turn them on.

## Make your own with AI

Every design is a plugin, and you can add, change or remove them.

Click **+ Add with AI**, say what you want ("a Charlie Chaplin moustache"), then either:

- click **Make it**. This asks [LLM Foundry](https://llmfoundry.straive.com/) (gpt-4.1) for the design and adds it, retrying once if the code has an error. It uses your LLM Foundry sign-in, so you need to be logged in there and on the Straive network. If the browser blocks the sign-in cookie, paste your LLM Foundry token into the box that appears. It is kept only while the page is open.
- or click **Copy prompt**, paste it into ChatGPT or Claude, paste the reply back and click **Add**.

Hover a card for **✎** (change it with AI, optionally replacing the original) and **×** (hide a built-in, delete your own). **Show hidden** brings built-ins back.

Your designs are saved in this browser. The site and the Meet panel keep separate lists, so use **Copy my designs** in the dialog and paste it into **Add with AI** on the other one. Pasted code runs on the page, so only paste code from your own chat.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. The camera needs localhost or https.

## Limits

- The face mesh stops near the hairline and jaw, so full-face paints end there.
- Paint does not cover the inside of the mouth.
- Hand tracking costs a few frames a second (about 28 down to 22 in testing).
