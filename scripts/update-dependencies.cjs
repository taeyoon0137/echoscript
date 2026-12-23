// Update direct dependencies and refresh the rest of the lockfile.
// Choose the latest versions allowed by Yarn's npmMinimalAgeGate
// and the peerDependencies of other direct dependencies.
const { execFileSync } = require("node:child_process");
const { readFileSync, writeFileSync } = require("node:fs");
const path = require("node:path");

process.chdir(path.join(__dirname, ".."));

const yarn = (...args) => execFileSync("yarn", args, { stdio: "inherit" });
const query = (...args) =>
  execFileSync("yarn", [...args, "--json"], { encoding: "utf8", maxBuffer: 2 ** 26 })
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
const split = (descriptor) => /^(@?[^@]+)@(.+)$/.exec(descriptor).slice(1);
const intersect = (ranges) =>
  ranges
    .map((range) => range.split("||"))
    .reduce((left, right) => left.flatMap((a) => right.map((b) => `${a} ${b}`)))
    .join("||");

const manifests = query("workspaces", "list").map(({ location }) => {
  const file = path.join(location, "package.json");
  return { file, json: JSON.parse(readFileSync(file, "utf8")) };
});
const direct = manifests
  .flatMap(({ json }) => [json.dependencies ?? {}, json.devDependencies ?? {}])
  .flatMap((scope) =>
    Object.entries(scope).map(([name, range]) => ({ scope, name, style: /^([~^]?)\d/.exec(range)?.[1] })),
  )
  .filter(({ style }) => style !== undefined);
const names = [...new Set(direct.map(({ name }) => name))];

function installed() {
  const versions = {};
  // TypeScript 7 cannot resolve packages through Yarn PnP.
  const peers = { typescript: { "Yarn PnP": "<7" } };
  for (const { value, children } of query("info", "--all", "--virtuals")) {
    const [name] = split(value);
    versions[name] = children.Version;
    for (const { descriptor } of children["Peer dependencies"] ?? []) {
      const [peer, range] = split(descriptor);
      peers[peer] = { ...peers[peer], [`${name}@${children.Version}`]: range };
    }
  }
  return { versions, peers };
}

// Exempt versions already in the lockfile so the age gate does not force a downgrade.
process.env.YARN_NPM_PREAPPROVED_PACKAGES = [
  ...query("config", "get", "npmPreapprovedPackages")[0],
  ...query("info", "--all", "--recursive").map(({ value, children }) => `${split(value)[0]}@${children.Version}`),
].join();
yarn("up", "--recursive", "--mode=update-lockfile", "**");

// Start with the latest versions Yarn allows. Use their peer ranges to choose versions again.
// Each choice can change the peer ranges. Repeat until the requests stop changing.
let requests = names;
let previous;
let newestAllowed;
let chosen;
for (let round = 1; String(requests) !== String(previous); round += 1) {
  if (round > 10)
    throw new Error(
      `Peer dependency requests still changed after 10 rounds: ${requests.filter((request) => !previous.includes(request)).join(", ")}`,
    );
  yarn("up", "--mode=update-lockfile", ...requests);
  chosen = installed();
  newestAllowed ??= chosen.versions;
  previous = requests;
  requests = names.map((name) =>
    chosen.peers[name] ? `${name}@${intersect(Object.values(chosen.peers[name]))}` : name,
  );
}

for (const { scope, name, style } of direct) scope[name] = style + chosen.versions[name];
for (const { file, json } of manifests) writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);
yarn("install", "--no-immutable");

// A range like "^6.0.3" can allow 6.1 even when a peer requires a version below 6.1.
// If Yarn installed a different version, restore the one chosen above.
const { versions } = installed();
for (const range of new Set(
  direct
    .filter(({ name }) => versions[name] !== chosen.versions[name])
    .map(({ scope, name }) => `${name}@npm:${scope[name]}`),
)) {
  yarn("set", "resolution", range, `npm:${chosen.versions[split(range)[0]]}`);
}

for (const { name, version: newest } of query("npm", "info", ...names, "--fields", "name,version")) {
  const version = chosen.versions[name];
  if (version === newest) continue;
  const reason =
    version === newestAllowed[name]
      ? "the latest version is too recent for npmMinimalAgeGate"
      : Object.entries(chosen.peers[name])
          .map(([by, range]) => `${by} supports ${range}`)
          .join(", ");
  console.log(`Held back: ${name} ${version} instead of ${newest} (${reason})`);
}
