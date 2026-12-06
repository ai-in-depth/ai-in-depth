import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { createElement } from "react";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { readdir, readFile } from "node:fs/promises";

const folder = new URL("../content/chapters/", import.meta.url);
const filenames = (await readdir(folder)).filter(name => name.endsWith(".mdx")).sort();
const chapters = [];
for (const filename of filenames) {
  const baseUrl = new URL(filename, folder);
  const {meta, default: Chapter} = await evaluate(await readFile(baseUrl, "utf8"), {...runtime, baseUrl, remarkPlugins: [remarkGfm]});
  const outline = [];
  const used = new Set();
  function SectionHeading({children}) {
    const title = String(children);
    const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    let id = base;
    for (let number = 2; used.has(id); number++) id = base + "-" + number;
    used.add(id);
    outline.push({title, id});
    return createElement("h2", {id}, createElement("a", {href: "#" + id}, children));
  }
  const html = renderToStaticMarkup(createElement(Chapter, {components: {h2: SectionHeading}}));
  const plainText = html.replace(/<[^>]+>/g, " ").replace(/&(?:#\d+|#x[\da-f]+|\w+);/gi, " ");
  const words = (plainText.match(/[\p{L}\p{N}]+(?:[’'−.-][\p{L}\p{N}]+)*/gu) || []).length;
  chapters.push({...meta, filename, html, outline, words});
}
process.stdout.write(JSON.stringify(chapters));
