# AI in Depth

An illustrated static guide with editable MDX chapters, interactive experiments, and downloadable Jupyter notebooks. The complete project uses Elixir 1.18+, OTP 27+ and Node.js 22+. Run `npm ci` and `npx playwright install chromium` first, then `mix site.serve` for the local preview or `mix site.build` for files in `dist/`. Each build generates the complete guide PDF at `dist/downloads/ai-in-depth.pdf`. Restart the preview after editing. You can open `dist/index.html` offline without installing anything.

## Editing MDX

Edit prose and headings in `content/chapters/*.mdx`. Each chapter exports its title, navigation information and figure description as `meta`. Shared React components in `content/components.mjs` render worked examples, experiments and answer reveals. The interactive inputs use `public/labs.js`. Elixir provides the page layouts, index and downloadable archives.

When citing an arXiv paper, import `ResearchPaper` from `../components.mjs` and pass its `arxivId`, `title` and `citation`. Write the explanation as Markdown inside the component. The component links to the original paper and its corresponding arXivisual page.

The MDX-only download includes the chapters, shared components, stylesheet, lab script and locked compiler dependencies. In that archive, use `npm ci` followed by `node scripts/render-mdx.mjs` to compile the collection to JSON containing each chapter’s HTML. To integrate the chapters in another MDX site, preserve their relative imports and load the included lab script after the chapter markup. Use the complete project download to build the Elixir site.

## Publishing

The GitHub Actions workflow builds and deploys `dist/` to GitHub Pages when changes are pushed to `main` (or when run manually). It uses the configured GitHub Pages site URL for canonical links. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.
