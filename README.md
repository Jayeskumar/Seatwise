# Seatwise

[Open the prototype](https://jayeskumar.github.io/Seatwise/) · [Watch the demo](https://jayeskumar.github.io/Seatwise/demo.mp4)

Silent walkthrough of the demo hall. The controls change a mock seating plan without booking seats. Created with Codex.

Run `node serve_site.mjs . --port 8791` in this directory with Node.js 20 or later. Open http://127.0.0.1:8791/. Run `node test.mjs` for 96 configurations and the version-conflict checks.

Use the three-person default. Pick **Best available**. The map highlights A1, A2 and A3. Click A2 to mark it occupied. The count drops to zero. The planner keeps the access requirements intact. Click A2 again to restore the original choice. The anonymous demo never books seats.

## How it works

The planner enumerates contiguous groups on each side of a central aisle. Occupancy, step-free access, bay count and aisle needs are hard constraints. Among valid results, row preference and centrality determine order. The browser runtime loads agent-manifest.json and seatwise.network.json. Its guide uses read_room to see a fresh plan, then preview_group to highlight a particular group if the map version still matches. When it highlights a group, the page scrolls up to the map so the highlight is in view. Only the local page can run those two actions. Other websites can discover the manifest. No cross-site writes are enabled.

The prototype needs a visitor-selected model for free-form chat. The deterministic controls work offline once the app loads. Test with synthetic room data. A configured provider may process the demo context and charge for inference. No provider key is distributed. The PNG export excludes chat and settings. This is a fictional room. The venue would need to confirm its own access map.

For deployment use HTTPS, preserve .well-known and the runtime folder, and serve the public manifest, network and discovery JSON with CORS. The included local server demonstrates the required headers. Check the browser console and connect a model before recording the entrant's walkthrough.

## Credits

Codex generated the planner and tests. The runtime, server and assistant styles come from [Cognizant AI Lab's reference implementation](https://github.com/cognizant-ai-labs/agentic-web/tree/6d14439f0e3c311e83b48ed84ba0fb6fae1d0fb4) with Apache 2.0 notices. The model configuration and manifest were adapted from its template. html2canvas 1.4.1 is distributed with its MIT license.

The MIT license in LICENSE applies to the new application code. The bundled browser runtime, server, templates and derived styles retain the upstream Apache 2.0 license in LICENSE-cognizant.txt and runtime/LICENSE.txt. The PNG export library retains its own MIT terms in html2canvas-LICENSE.txt.

![Demonstration of Seatwise](preview.png)
