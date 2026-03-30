# CCFrank Userscript

[中文](./README.md) | **English**

[![CI](https://github.com/brushax/ccfrank-userscript/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brushax/ccfrank-userscript/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/brushax/ccfrank-userscript)](https://github.com/brushax/ccfrank-userscript/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/brushax/ccfrank-userscript/blob/main/LICENSE)

UserScript version of [`WenyanLiu/CCFrank4dblp`](https://github.com/WenyanLiu/CCFrank4dblp), compatible with `Tampermonkey` and `Violentmonkey`, for showing `CCF` ranking badges on `dblp`, `Google Scholar`, `Connected Papers`, `Semantic Scholar`, and `Web of Science`.

[ccfrank.user.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.user.js) · [ccfrank.meta.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.meta.js) · [Releases](https://github.com/brushax/ccfrank-userscript/releases)

## Features

- Show `CCF` badges on supported academic sites
- Keep the `dblp` rank filter for `ALL / CCF A / CCF B / CCF C`
- Build an installable `ccfrank.user.js`
- Build an update endpoint `ccfrank.meta.js`

## Installation

1. Install [ccfrank.user.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.user.js)
2. Use [ccfrank.meta.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.meta.js) if you want a separate update URL
3. See [Releases](https://github.com/brushax/ccfrank-userscript/releases) for other versions

## Development

```bash
pnpm install
pnpm verify
```

Useful commands:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Build outputs:

- `dist/ccfrank.user.js`
- `dist/ccfrank.meta.js`
- `dist/checksums.txt`
