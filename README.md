# Tally connect with Neo

A clickable prototype of AI Accountant's setup. Neo, one assistant, helps someone sign up, connect TallyPrime and send their first bill to it, all in one chat.

**Live:** https://sandeep-j-designs.github.io/tally-connect-neo/

The company is Vardhan Precision Components Pvt Ltd, the same made-up company as in AI Accountant V2. Everything is simulated: there is no real Tally, login or account. The sample bill, companies, customer reviews and numbers are made up. Don't enter a real password.

## Try it

1. Choose **Create Account** and **Fill in sample details**.
2. Answer two questions, then download and open the connector.
3. Let Neo connect Tally, or choose **I'll do it** and follow the pointer. The chat stays next to Tally.
4. Start the sync, then upload a bill or use the sample one. Check it, approve it and send it.

**Set up manually** at the top right shows the same five steps without Neo.

Best on a laptop in Chrome. Every refresh starts again at the log in page. Add `?bar` to the address to show the prototype controls (skip ahead, moods, tracking log). They are hidden otherwise.

## Bills and voice

- Bills are read inside the browser and are not uploaded anywhere. The sample bill is Mahalaxmi Packaging Industries' invoice to Vardhan Precision Components (AP test bill 21). It always reads the same way, from a saved result (`assets/sample-bill.json`, `assets/sample-bill-page.jpg`): the in-browser reader's own output, with the supplier name and total corrected, because the in-browser reader misreads this bill's two-line letterhead and tax summary. Other bills are read with the in-browser tools, which take longer the first time because they are downloaded.
- Neo speaks with the computer's Indian-English male voice: Rishi on a Mac, Prabhat in Edge, Ravi on Windows. Browsers only play sound after a click, so Neo says hello when you choose Create Account. The old recordings in `voice/` are no longer used.
- The mic uses the browser's speech recognition, which may send audio to the browser maker.

## Files

- `desktop.css`: Windows 11 and Chrome as they really look; every window can be minimised, maximised and closed. `talk.js`: Neo speaks first. `neo-chat.css`: the chat in AI Accountant V2's shape.
- `index.html`: the flow. `views.js`: the screens. `onboard.js`: log in, sign up and the two questions.
- `chat.js`: the one chat. `beside.js`: the browser and Tally side by side. `drive.js`: in “Do it for me”, the browser steps back and Neo works in Tally from a small card (Stop, questions, take over by reaching into Tally), then lists what it changed.
- `bill.js`, `bill_rules.py`, `live.js`: uploading and reading a bill.
- `brain.js`, `commands.js`: what Neo says and understands. `voice.js`, `human-voice.js`: speaking and listening.
- `character.js`: Neo, its moods and the pointer. `neo.css`: Neo's rig. `v2.css`: AI Accountant V2's design system.

To run it locally, serve this folder with `python3 -m http.server` and open it with `?live`. To run the whole flow by itself, add `?test=auto` or `?test=manual`.

## Credits

Pointer movement adapted from Clicky (see `LICENSE-clicky.txt`). Voice: Suhani from Sarvam AI; each line is made once and kept in `voice/`. Bills are read with pdf.js, Tesseract.js and Pyodide. TallyPrime is a product of Tally Solutions; this prototype is not connected with them.
