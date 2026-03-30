# CCFrank Userscript

**中文** | [English](./README.en.md)

[![CI](https://github.com/brushax/ccfrank-userscript/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brushax/ccfrank-userscript/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/brushax/ccfrank-userscript)](https://github.com/brushax/ccfrank-userscript/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/brushax/ccfrank-userscript/blob/main/LICENSE)

[`WenyanLiu/CCFrank4dblp`](https://github.com/WenyanLiu/CCFrank4dblp) 的 UserScript 版本，兼容 `Tampermonkey` 和 `Violentmonkey`，面向 `dblp`、`Google Scholar`、`Connected Papers`、`Semantic Scholar` 和 `Web of Science` 显示 `CCF` 排名徽标。

[ccfrank.user.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.user.js) · [ccfrank.meta.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.meta.js) · [Releases](https://github.com/brushax/ccfrank-userscript/releases)

## 功能

- 在支持站点上显示会议或期刊的 `CCF` 排名徽标
- 保留 `dblp` 页面上的 `ALL / CCF A / CCF B / CCF C` 过滤能力
- 生成可直接安装的 `ccfrank.user.js`
- 生成用于更新检测的 `ccfrank.meta.js`

## 支持站点

- `dblp`
- `Google Scholar`
- `Connected Papers`
- `Semantic Scholar`
- `Web of Science`

## 安装

1. 安装 [ccfrank.user.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.user.js)
2. 需要单独的更新链接时，可以使用 [ccfrank.meta.js](https://github.com/brushax/ccfrank-userscript/releases/latest/download/ccfrank.meta.js)
3. 其他版本见 [Releases](https://github.com/brushax/ccfrank-userscript/releases)

## 开发

```bash
pnpm install
pnpm verify
```

常用命令：

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

构建产物：

- `dist/ccfrank.user.js`
- `dist/ccfrank.meta.js`
- `dist/checksums.txt`
