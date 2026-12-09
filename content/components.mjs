import { createElement as element } from "react";

const heading = text => element("h2", null, text);
const eyebrow = text => element("p", {className: "eyebrow"}, text);

export function WorkedExample({title, formula, children}) {
  return element("section", {className: "example", id: "worked-example"}, eyebrow("Worked example"), heading(title),
    element("div", {className: "equation"}, formula), children);
}

export function SelfCheck({question, children}) {
  return element("section", {className: "check", id: "self-check"}, eyebrow("Check your understanding"), heading(question),
    element("details", null, element("summary", null, "Reveal the explanation"), children));
}

export function ResearchPaper({arxivId, title, citation, children}) {
  return element("aside", {className: "paper-note", "aria-label": title},
    element("h3", null, title),
    element("p", {className: "paper-citation"}, citation),
    children,
    element("div", {className: "paper-links"},
      element("a", {
        href: `https://arxiv.org/abs/${arxivId}`,
        "aria-label": `Read the paper: ${title}`
      }, "Read the paper"),
      element("a", {
        href: `https://www.arxivisual.org/abs/${arxivId}`,
        "aria-label": `Open in arXivisual: ${title}`
      }, "Open in arXivisual")));
}

export function Experiment({kind, title, label, min, max, step, initial, children}) {
  return element("section", {className: "lab", id: "lab", "data-lab": kind},
    eyebrow("Interactive experiment"), heading(title), children,
    element("label", {htmlFor: "parameter"}, label),
    element("input", {id: "parameter", type: "range", min, max, step, defaultValue: initial}),
    element("output", {htmlFor: "parameter"}), element("div", {className: "bars"}),
    element("p", {className: "lab-result", "aria-live": "polite"}),
    element("noscript", null, "Enable JavaScript to change the experiment. The worked example gives the starting calculation."));
}
