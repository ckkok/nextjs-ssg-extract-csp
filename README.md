# Running a NextJS SSG site without unsafe-inline

Setup: `npm install`.

Run `npm run build` and then `npm run serve`.

## Postbuild script

- Aggregates inline scripts and writes them to a separate file and generates the sha256 SRI hash for it. Removes the inline scripts from the DOM.
- Extracts all SRI hashes and outputs it to a json file in the build directory

## Serve script

- Reads the SRI hashes and constructs the appropriate CSP headers
- Serves the pages from an Express server