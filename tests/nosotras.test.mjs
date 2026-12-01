import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import test from "node:test";

const pageUrl = new URL("../src/pages/nosotras.astro", import.meta.url);
const headerUrl = new URL("../src/components/Header.astro", import.meta.url);
const footerUrl = new URL("../src/components/Footer.astro", import.meta.url);

test("Nosotras route includes the interviewed founders and article source", async () => {
  assert.equal(existsSync(pageUrl), true, "expected src/pages/nosotras.astro to exist");
  if (!existsSync(pageUrl)) return;

  const page = await readFile(pageUrl, "utf8");
  assert.match(page, /Ainara Alonso Treceño/);
  assert.match(page, /Eider Azofra González/);
  assert.match(page, /Ambivium/);
  assert.match(page, /1003744083105_0\.html/);
  assert.match(page, /href="\/menu"/);
});

test("Nosotras is available from the shared desktop and mobile header navigation", async () => {
  const header = await readFile(headerUrl, "utf8");
  assert.match(header, /label:\s*'Nosotras',\s*href:\s*'\/nosotras'/);
  assert.match(header, /id="main-nav"[\s\S]*?links\.map/);
  assert.match(header, /id="mobile-menu"[\s\S]*?links\.map/);
});

test("footer links to the Nosotras route", async () => {
  const footer = await readFile(footerUrl, "utf8");
  assert.match(footer, /href="\/nosotras"[^>]*>Nosotras<\/a>/);
});
