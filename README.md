# TODO

ブラウザーで動くTODOアプリです。タスクの追加、編集、削除、完了の切り替え、絞り込みができます。

公開ページ: https://takenaka1.github.io/todo261225/

データはお使いのブラウザー（localStorage）に保存され、外部には送信されません。別のブラウザーや端末とは共有されず、ブラウザーのサイトデータを消去するとタスクも消えます。

## 手元で動かす

Node.js 24で動作を確認しています。

```sh
npm install
npm run dev
```

http://localhost:5173 を開いてください。

公開用のファイルは `npm run build` で `dist` に作成され、`npm run preview` で確認できます。

## 公開

`master` ブランチにプッシュすると、GitHub Actionsがリントとテストを行い、成功した場合だけ公開ページを更新します。
