import { expect, test } from "bun:test";
import { parseAwesomeCliApps } from "../parse.ts";
import snapshot from "../awesome-cli-apps.json" with { type: "json" };

test("the pinned catalog retains duplicate names and paired listings by project", () => {
  expect(snapshot.revision).toMatch(/^[a-f0-9]{40}$/);
  expect(snapshot.listings).toHaveLength(544);
  expect(snapshot.references).toHaveLength(7);
  expect(new Set(snapshot.listings.map(({ id }) => id)).size).toBe(544);
  expect(snapshot.listings.filter(({ name }) => name === "ttygif").map(({ id }) => id)).toEqual([
    "images/gif-creation/ttygif-icholy",
    "images/gif-creation/ttygif-sugyan",
  ]);
  expect(snapshot.listings.filter(({ name }) => name === "epr" || name === "epy")).toHaveLength(2);
});

test("the parser preserves primary links and ignores inline documentation links", () => {
  const { listings, references } = parseAwesomeCliApps(
    [
      "## Table of Contents",
      "- [Files](#files)",
      "## Files",
      "### Search",
      "- [First](https://example.com/first), [Second](https://example.com/second) - See [docs](https://example.com/docs).",
      "## Other Resources",
      "- [Terminal Trove](https://terminaltrove.com/) - An app catalog.",
      "- [x-cmd](https://github.com/x-cmd/x-cmd) - A command-line ecosystem.",
    ].join("\n"),
  );
  expect(listings.map(({ id }) => id)).toEqual([
    "files/search/first",
    "files/search/second",
    "other-resources/x-cmd",
  ]);
  expect(references.map(({ id }) => id)).toEqual(["other-resources/terminal-trove"]);
});
