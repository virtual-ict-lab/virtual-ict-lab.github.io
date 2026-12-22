---
layout: ../layouts/Page.astro
title: 記事を書く
description: Virtual ICT Labに記事を投稿する手順
---

# 記事を書く


:::tip[お知らせ]
GitHub Organizationに入っていない人はDiscordでmentionしてください．
:::

:::info[執筆中です]
このガイドはまだ執筆中です．
:::


## 必読

マークダウンの構文集：[markdown-guide.mdx](/posts/markdown-guide)

投稿のテンプレート：[blog/template.mdx](/posts/template)

## 手順

このリポジトリは，[virtual-ict-lab/virtual-ict-lab.github.io](https://github.com/virtual-ict-lab/virtual-ict-lab.github.io)にあります．

mainブランチには直でPushしないでください！！
1. （まだブランチを切っていない人は）自分のブランチを切る
2. cloneして記事を書く
3. PRを出す
4. 承認される
5. 公開

## push/PR前のテスト

```bash title="Bash"
bun install --frozen-lockfile
bun run build
```

## 記事を書く際のガイド

記事は `blog/{handle_name}/yyyymmdd-記事名.md` に置きます．Reactコンポーネントを使う記事は `.mdx` にします．

### フロントマター

```yaml
---
date: 2026-10-13
authors: [mothue]
description: 検索結果や一覧に出る短い説明
tags:
  - Tech
---
```

`authors` は `blog/authors.yml` に登録した名前です．初めて書くときは自分を追加してください．

本文の冒頭の後に `<!-- truncate -->`（`.mdx` では `{/* truncate */}`）を置けます（任意）．記事一覧には `description` が出ます．ない場合は本文の冒頭が文字だけで出ます．マーカーを置くと，それより前の本文（空ならその後の本文）が使われます．

最終更新日時はGit履歴，読了目安は本文から自動で表示されます．

### 脚注・出典

本文に `[^名前]` を書き，`[^名前]: 内容` で脚注を定義します．

### アセットや写真などの置き場

`static/{handle_name}/` に置き，`/{handle_name}/画像.png` のように指定します．
