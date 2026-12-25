# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

ブラウザーだけで動く日本語のTODOアプリ（Vite + React + TypeScript）。サーバーはなく、データはlocalStorageに保存する。画面の文言、コメント、テスト名は日本語で書く。

## コマンド

- `npm run dev` — 開発サーバー（http://localhost:5173）
- `npm run build` — 型チェックと本番ビルド。テストファイルも型チェックの対象になる
- `npx tsc -b` — 型チェックのみ
- `npm run lint` — ESLint
- `npm test` — すべてのテストを1回実行（監視モードは `npm run test:watch`）
- `npx vitest run src/todos.test.ts` — 1ファイルだけ実行
- `npx vitest run -t "別のタブ"` — テスト名で絞り込んで実行

## 構成

操作は次の順に流れる。

`App.tsx` / `TodoItem.tsx`（画面）→ `useTodos.ts`（状態と保存）→ `todos.ts`（一覧の変換）と `storage.ts`（localStorage）

- `todos.ts` は、一覧を受け取って新しい一覧を返す純粋関数だけを置く。空白の除去や空の入力の無視もここで行う。
- `useTodos.ts` の `commit()` が、stateの更新と保存を行う唯一の場所。操作を増やすときは、`todos.ts` に関数を書き、`commit()` を通して公開する。
- 別のタブでの変更は `storage` イベントで取り込む。これがないと、古い一覧で上書きして他のタブの変更を消してしまう。
- 絞り込みと入力中の文字は保存せず、各コンポーネントのstateに持つ。

## デプロイ

`master` へのプッシュが、そのまま本番への公開になる。`.github/workflows/deploy.yml` がリント、テスト、ビルドを行い、すべて成功すると https://takenaka1.github.io/todo261225/ を更新する。

サブフォルダーで配信されるため、`vite.config.ts` の `base` は相対パス（`./`）にしてある。URLの異なるページ（ルーティング）を加えると、深い階層のURLで読み込みに失敗するので、`/todo261225/` に変える。

## 注意点

- **`Todo` に項目を足すとき**: `storage.ts` の `isTodo` に合わないデータは読み込み時に捨てられ、次の保存で完全に消える。必須項目を足す場合は、保存済みの古いデータに既定値を補う処理も入れる。
- **日本語入力**: Enterでの確定は `<form>` のsubmitで受ける。keydownでEnterを処理すると、変換を確定しただけで送信されてしまう。keydownを使う場合は、`TodoItem.tsx` の `isImeKey` で変換中の操作を除く。
- **色**: `index.css` の先頭のCSS変数で管理する。ライトとダークの両方に値を定義する。
- **CSSの圧縮**: 本番ビルドでは、同じルールに `translate` と `transform` を書くと `translate` が消える。開発サーバーでは再現しないので、見た目を変えたら `npm run build && npm run preview` でも確認する。
- **テスト**: Vitestのglobalsは無効なので、`test` や `expect` はimportする。画面の後始末とlocalStorageの消去は `test-setup.ts` が毎回行う。
- **バージョンの制約**: jsdomは29系にとどめる（30以降はNode 24.15以上が必要で、開発環境は24.2.0）。TypeScriptは6.0系にとどめる（typescript-eslint 8.77が6.1以降に未対応）。
