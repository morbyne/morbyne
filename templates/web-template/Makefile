dev:
	pnpm dev

build:
	pnpm build

test:
	pnpm test

lint:
	pnpm lint && pnpm check

format:
	pnpm format

setup:
	@top=$$(git rev-parse --show-toplevel 2>/dev/null) || { echo "not a git repo, git init first, setup writes repo config"; exit 1; }; \
	[ "$$top" = "$$(pwd -P)" ] || { echo "setup only runs in a scaffolded copy, this is the template inside $$top"; exit 1; }
	pnpm install && pnpm exec svelte-kit sync && pnpm exec playwright install chromium
	@# dont drop this as redundant, an absent flag never enrolls the wiring check
	@if [ -x "$$HOME/.local/bin/vox-engine" ]; then [ -n "$$(git config --local --get vox.enabled)" ] || git config vox.enabled true; fi

verify-setup:
	@test -d node_modules

browser-deps:
	pnpm install --frozen-lockfile
	@if [ "$${PLAYWRIGHT_WITH_DEPS:-0}" = 1 ]; then \
		pnpm exec playwright install --with-deps "$${WEB_ENGINE:-chromium}"; \
	else \
		pnpm exec playwright install "$${WEB_ENGINE:-chromium}"; \
	fi

ci: override export WEB_ENGINE := chromium
ci: browser-deps
	pnpm lint
	pnpm check
	CI=true pnpm test

ci-browsers: browser-deps
	CI=true pnpm test:browsers

.PHONY: dev build test lint format setup verify-setup browser-deps ci ci-browsers
