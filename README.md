# Whatsit

The real names for the bits of a web page. Find a component, change its design, then copy the code or a prompt for your AI tool.

**Open it:** [whatsit.curiouslymade.dev](https://whatsit.curiouslymade.dev/)

- 73 components in 7 groups: actions, inputs, selection, navigation, content, feedback and overlays.
- Each component has its correct name, the other names that people use, and the components that people often confuse it with.
- Change the words, colours, sizes and behaviour. Options that do not apply to your choices are hidden.
- Copy the code (HTML, CSS and, where it is necessary, JavaScript), or copy a prompt that describes the component for an AI tool.
- Copy link gives an address with your settings, so that you can share your design. The settings stay in the part of the address after `#`, which the browser does not send to the server.
- The examples use native HTML elements and work with a keyboard and a screen reader.
- There is no sign-up, cookie or tracker.

Whatsit is one of the small web apps on [curiouslymade.dev](https://curiouslymade.dev/).

## Run it on your computer

You need Node.js 24, Git and [gitleaks](https://github.com/gitleaks/gitleaks).

1. Clone the repo.
2. Run `npm ci`. This also turns on the gitleaks pre-commit hook.
3. Run `npm run dev`, then open the address that it shows.
4. Run `npm test` to run the tests.
5. Run `npm run build` to build the site into `dist/` and check it.
6. Run `npm run preview` to serve `dist/` with the Cloudflare headers.

## Licence

MIT. See [LICENSE](LICENSE). The fonts have the SIL Open Font License.
