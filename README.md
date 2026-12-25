# TODO

ブラウザーで動くTODOアプリです。タスクの追加、編集、削除、完了の切り替え、絞り込みができます。

データはお使いのブラウザー（localStorage）に保存され、外部には送信されません。別のブラウザーや端末とは共有されず、ブラウザーのサイトデータを消去するとタスクも消えます。

## 使い方

Node.js 24で動作を確認しています。

```sh
npm install
npm run dev
```

http://localhost:5173 を開いてください。

公開用のファイルは `npm run build` で `dist` に作成され、`npm run preview` で確認できます。
