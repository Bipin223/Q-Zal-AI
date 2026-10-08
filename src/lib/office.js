import { strFromU8 } from "fflate";
import { readArchive } from "./archive";
function parseXml(bytes) {
  const text = strFromU8(bytes);
  if (/<!DOCTYPE|<!ENTITY/i.test(text))
    throw new Error("This document contains unsupported XML declarations.");
  const xml = new DOMParser().parseFromString(text, "application/xml");
  if (xml.getElementsByTagName("parsererror").length)
    throw new Error("This Office document contains damaged text.");
  return xml;
}
function paragraphs(bytes) {
  const xml = parseXml(bytes);
  return Array.from(xml.getElementsByTagNameNS("*", "p"))
    .map((p) => {
      const walker = xml.createTreeWalker(p, NodeFilter.SHOW_ELEMENT);
      let result = "",
        node;
      while ((node = walker.nextNode())) {
        if (node.localName === "t") result += node.textContent;
        else if (node.localName === "tab") result += "\t";
        else if (node.localName === "br" || node.localName === "cr")
          result += "\n";
      }
      return result;
    })
    .filter((line) => line.trim())
    .join("\n");
}
export async function officeText(file, onProgress = () => {}) {
  onProgress(5);
  const word = /\.docx$/i.test(file.name);
  const entries = await readArchive(new Uint8Array(await file.arrayBuffer()), {
    accept: (name) =>
      word
        ? name === "word/document.xml"
        : /^ppt\/(?:slides\/slide|notesSlides\/notesSlide)\d+\.xml$/.test(name),
    maxBytes: 40 * 1024 * 1024,
    maxEntry: 10 * 1024 * 1024,
  });
  onProgress(50);
  if (word) {
    if (!entries["word/document.xml"])
      throw new Error("This is not a readable Word (.docx) document.");
    const text = paragraphs(entries["word/document.xml"]);
    onProgress(100);
    return text;
  }
  const slides = Object.keys(entries)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort(
      (a, b) =>
        Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]),
    );
  if (!slides.length)
    throw new Error("This is not a readable PowerPoint (.pptx) presentation.");
  const result = slides.map((name, i) => {
    onProgress(50 + Math.round(((i + 1) / slides.length) * 50));
    return `--- Slide ${name.match(/(\d+)\.xml$/)[1]} ---\n${paragraphs(entries[name])}`;
  });
  const notes = Object.keys(entries)
    .filter((name) => name.startsWith("ppt/notesSlides/"))
    .sort(
      (a, b) =>
        Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]),
    );
  for (const name of notes) {
    const text = paragraphs(entries[name]);
    if (text)
      result.push(
        `--- Speaker notes ${name.match(/(\d+)\.xml$/)[1]} ---\n${text}`,
      );
  }
  // Slide markers alone are not usable source text.
  if (!result.some((text) => text.replace(/---[^\n]+---/g, "").trim()))
    return "";
  return result.join("\n\n");
}
