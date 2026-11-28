# pelirax.com

The code behind my portfolio, **[pelirax.com](https://pelirax.com)**.

![pelirax.com preview](public/preview.webp)

## How it works

The site has two views of the same content:

- **The room.** A 3D room built with Three.js and React Three Fiber. Clicking things in the room opens parts of the portfolio. You can also play the MIDI keyboard, play Duck Runner on the handheld, and find the ten ducks hidden around the room.
- **The portfolio.** A plain, fast page. Phones see this first, and it has a button into the room.

All the text lives in `components/desk/content.ts`, and both views read from it.

The room's code only loads when you open it, so the plain page stays light. A build check fails if Three.js ends up in the first page load. The site is built with Next.js 16 as static files and served from Cloudflare Workers.

## License

All rights reserved. See [LICENSE](LICENSE).
