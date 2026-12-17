# Tally connect with Zane

A clickable prototype of AI Accountant's setup. Zane, one assistant, helps someone sign up, connect TallyPrime and send their first bill to it, all in one chat.

**Live:** https://iamsoundar26.github.io/tally-connect-zane/

Everything is simulated: there is no real Tally, login or account. The sample bill, companies, customer reviews and numbers are made up. Don't enter a real password.

## Try it

1. Choose **Create Account** and **Fill in sample details**.
2. Answer two questions, then download and open the connector.
3. Let Zane connect Tally, or choose **I'll do it** and follow the pointer. The chat stays next to Tally.
4. Start the sync, then upload a bill or use the sample one. Check it, approve it and send it.

**Set up manually** at the top right shows the same five steps without Zane.

Best on a laptop in Chrome. To begin again, open the settings menu in the chat and choose **Start again**. Add `?bar` to the address to show the prototype controls.

## Bills and voice

- Bills are read inside the browser and are not uploaded anywhere. The first one takes longer because the reading tools are downloaded.
- Zane's lines are recorded files in `voice/`. A line with no recording uses the browser's own voice.
- The mic uses the browser's speech recognition, which may send audio to the browser maker.

## Files

- `index.html`: the flow. `views.js`: the screens. `onboard.js`: log in, sign up and the two questions.
- `chat.js`: the one chat. `beside.js`: the browser and Tally side by side.
- `bill.js`, `bill_rules.py`, `live.js`: uploading and reading a bill.
- `brain.js`, `commands.js`: what Zane says and understands. `voice.js`, `human-voice.js`: speaking and listening.
- `character.js`: the cloud, its moods and the pointer.

To run it locally, serve this folder with `python3 -m http.server` and open it with `?live`. To run the whole flow by itself, add `?test=auto` or `?test=manual`.

## Credits

Pointer movement adapted from Clicky (see `LICENSE-clicky.txt`). Voice made with Kokoro. Bills are read with pdf.js, Tesseract.js and Pyodide. TallyPrime is a product of Tally Solutions; this prototype is not connected with them.
