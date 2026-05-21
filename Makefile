APP_DIR := scaffold
PORT ?= 3000
REMOTE ?= origin
BRANCH ?= main
GITHUB_REPO ?= git@github.com:miladtm94/Healthmate-app.git

.PHONY: help install dev dev-phone build lint test push clean

help:
	@echo "Healthmate commands:"
	@echo "  make install    Install Node dependencies"
	@echo "  make dev        Run the Next.js app at http://localhost:3000"
	@echo "  make dev-phone  Run on your Wi-Fi IP for iPhone testing"
	@echo "  make build      Build the Next.js app"
	@echo "  make lint       Run lint"
	@echo "  make test       Run tests"
	@echo "  make push       Push the current branch to GitHub"
	@echo "  make clean      Remove local build output"

install:
	npm ci --prefix $(APP_DIR)

dev:
	npm --prefix $(APP_DIR) run dev

dev-phone:
	npm --prefix $(APP_DIR) run dev -- --hostname 0.0.0.0 --port $(PORT)

build:
	npm --prefix $(APP_DIR) run build

lint:
	npm --prefix $(APP_DIR) run lint

test:
	npm --prefix $(APP_DIR) test

push:
	@if git remote get-url $(REMOTE) >/dev/null 2>&1; then \
		git remote set-url $(REMOTE) $(GITHUB_REPO); \
	else \
		git remote add $(REMOTE) $(GITHUB_REPO); \
	fi
	git push -u $(REMOTE) HEAD:$(BRANCH)

clean:
	rm -rf $(APP_DIR)/.next
