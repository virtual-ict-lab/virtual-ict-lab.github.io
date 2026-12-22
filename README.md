# virtual-ict-lab.github.io

## Development

Use Bun 1.5.0. It installs the packages and runs every command; Node.js and npm are not needed. Run commands from the project root.

```bash
bun install
bun run start
```

Search only works on the built site (`bun run build && bun run serve`).

Edit Markdown files in `blog/` and `src/pages/` and preview changes at the URL shown in the terminal.

## Check before pushing

Install, build and test, the same as CI does:

```bash
bun run check
```
