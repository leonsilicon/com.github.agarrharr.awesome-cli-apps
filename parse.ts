export interface Listing {
  id: string;
  name: string;
  url: string;
  category: string;
  subgroup?: string;
}

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const resourceCatalogs = new Set([
  "awesome-cli-apps-in-a-csv",
  "Terminal Trove",
  "awesome-shell",
  "terminals-are-sexy",
  "awesome-zsh-plugins",
  "awesome-nodejs clis",
  "awesome-git-addons",
]);

/** Parse the primary links, including rows that list more than one project. */
export function parseAwesomeCliApps(readme: string) {
  const listings: Listing[] = [];
  const references: Listing[] = [];
  let category: string | undefined;
  let subgroup: string | undefined;
  let inContents = false;
  for (const line of readme.split(/\r?\n/)) {
    if (
      line === "<!-- START doctoc generated TOC please keep comment here to allow auto update -->"
    ) {
      inContents = true;
      continue;
    }
    if (line === "<!-- END doctoc generated TOC please keep comment here to allow auto update -->") {
      inContents = false;
      category = undefined;
      continue;
    }
    if (inContents) continue;
    const main = /^## (.+)$/.exec(line)?.[1];
    if (main) {
      category = main === "License" || main === "Table of Contents" ? undefined : main;
      subgroup = undefined;
      continue;
    }
    const section = /^### (.+)$/.exec(line)?.[1];
    if (section) {
      subgroup = section;
      continue;
    }
    if (!category || !/^\s*[-*+] /.test(line)) continue;
    let remaining = line.slice(2);
    for (;;) {
      const [link, name, url] = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/.exec(remaining) ?? [];
      if (!link || !name || !url) throw new Error(`Unrecognized listing in ${category}: ${line}`);
      new URL(url);
      const id = [slug(category), ...(subgroup ? [slug(subgroup)] : []), slug(name)].join("/");
      const listing = { id, name, url, category, ...(subgroup ? { subgroup } : {}) };
      if (category === "Other Resources" && resourceCatalogs.has(name)) references.push(listing);
      else listings.push(listing);
      remaining = remaining.slice(link.length);
      if (!remaining.startsWith(", [")) break;
      remaining = remaining.slice(2);
    }
    if (remaining && !/^\s+[-–]\s/u.test(remaining)) {
      throw new Error(`Unrecognized listing description in ${category}: ${line}`);
    }
  }
  if (!listings.length) throw new Error("The Awesome CLI Apps README has no listings");
  const counts = new Map<string, number>();
  for (const { id } of listings) counts.set(id, (counts.get(id) ?? 0) + 1);
  const unique = listings.map((listing) => {
    if (counts.get(listing.id) === 1) return listing;
    const url = new URL(listing.url);
    const owner = url.hostname === "github.com" ? url.pathname.split("/")[1] : url.hostname;
    if (!owner) throw new Error(`Could not disambiguate ${listing.id}`);
    return { ...listing, id: `${listing.id}-${slug(owner)}` };
  });
  if (new Set(unique.map(({ id }) => id)).size !== unique.length) {
    throw new Error("The Awesome CLI Apps README has duplicate listing IDs");
  }
  return { listings: unique, references };
}
