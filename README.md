# @leonsilicon/com.github.agarrharr.awesome-cli-apps

`awesome-cli-apps.json` records the names, categories and primary links from a pinned revision of
[agarrharr/awesome-cli-apps](https://github.com/agarrharr/awesome-cli-apps). The npm package
publishes just that snapshot, the parser that produces it, and the script that regenerates it, so
the result is reproducible from the upstream README.

The snapshot records every project listing from the pinned README. A row containing two projects
gives each its own ID, and listings with colliding IDs are disambiguated with the GitHub owner.
The seven reference collections under Other Resources are recorded separately in `references`;
the executable x-cmd from that section stays with the projects.

## Usage

```sh
bun install @leonsilicon/com.github.agarrharr.awesome-cli-apps
```

```ts
import awesomeCliApps from "@leonsilicon/com.github.agarrharr.awesome-cli-apps";

console.log(awesomeCliApps.revision, awesomeCliApps.listings.length);
```

## Regenerating the snapshot

```sh
bun install
bun update.ts <40-character-upstream-commit-sha>
bun test && bun run check
```

Review the `awesome-cli-apps.json` diff (the parser rejects unrecognized listings and ambiguous
IDs), bump the package version, commit, and run `npm publish`.
