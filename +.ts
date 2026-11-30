import snapshot from "./awesome-cli-apps.json" with { type: "json" };

/** The parsed Awesome CLI Apps snapshot: `{ revision, listings, references }` from the pinned upstream revision. */
export default snapshot;
export const { revision, listings, references } = snapshot;
