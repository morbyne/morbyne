# web-template

the starting point for atrophy zero web projects. SvelteKit 3, Svelte 5, TypeScript,
pnpm, static-first. copy it out, rename it and keep what the project needs.

## start

```sh
mkdir myproject
git -C ~/swe/tooling/morbyne archive HEAD:templates/web-template | tar -x -C myproject
cd myproject
git init
make setup
make dev
```

## commands

```sh
make dev      # vite dev server
make build    # static build to build/
make test     # Node, browser component checks, then production e2e
make lint     # prettier check, eslint, svelte-check
make format
```

`pnpm lint` syncs the generated Kit types before checking source, tests and CSS.
`pnpm check` fails on Svelte warnings as well as errors. `pnpm test` runs the
three required suites; replace the starter tests as you replace its behaviour.
an empty suite isn't a pass.

`make ci` verifies the frozen lockfile, checks source and config, then runs
the Node and Chromium tests. the page suite builds and serves production
output.

Browser Mode mounts components without Kit. keep actual `$app` runtime
behaviour in the page suite; pass values to components or mock that boundary
in their own tests. running component tests won't rewrite a live dev server's
generated env files.

`pnpm build && pnpm serve:build` serves the static output on `127.0.0.1:4173`.
the page suite reserves that port before building, so a second run can't
replace the first run's files. don't run a separate build while serving that
directory. Chromium is the default;
install the other Playwright engines and use `WEB_ENGINE=webkit pnpm test:browsers`
or `WEB_ENGINE=firefox pnpm test:browsers` to check them.

## shape

- `src/lib` grouped by domain as it grows, no barrel files
- components are `PascalCase.svelte`, rune modules are `lowercase.svelte.ts`
- prerender is on globally (`+layout.ts`), flip per route when a project earns a server
- e2e specs live in `e2e/` as `*.e2e.ts`; component tests are `*.svelte.test.ts`
- first-party CSS and Svelte styles each need a named layer. imports don't make
  a bare stylesheet safe if it can also be loaded directly

## deploy

static output behind caddy is the default, notes for that plus the node-server and
go:embed shapes are in [deploy/](deploy/README.md).

## template versioning

this repo is versioned by [CHANGELOG.md](CHANGELOG.md). projects that started from an
older version pull changes by hand when they matter.
