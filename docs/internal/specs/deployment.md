# 公開の仕様

公開版 `https://translate.himadajin.com` の配信と自動公開の正本。
アプリの振る舞いは [翻訳仕様](translation.md) を正本とする。

## 配信

- `npm run build` が出力する `dist/` を、Cloudflare Workers の Static Assets で配信する。
  Worker のスクリプトは持たない。
- 配信の設定は `wrangler.jsonc`、HTTP ヘッダーは `public/_headers` を正本とする。
- 公開 URL は `https://translate.himadajin.com` の一つだけとする。
  `workers.dev` の URL とプレビュー URL は無効にする。
  選択中のモデルと API キーはオリジンごとにブラウザへ保存されるため、公開 URL を変えると利用者は再入力が必要になる。
- `himadajin.com` の Cloudflare の設定で、`http://` への要求を `https://` へ転送し（Always Use HTTPS）、
  Web Analytics のスクリプトの自動挿入を無効にする。
- `Cache-Control` は指定せず、Cloudflare の既定に任せる。
  ブラウザは保存したファイルを使う前に、毎回更新を確認する。
  `_headers` の指定は 404 の応答にも適用されるため、`/assets/*` にも長期のキャッシュを指定しない。
  公開が行き渡るまでの一時的な 404 を、ブラウザに残さないためである。

## 自動公開

- `main` への push を契機に、Cloudflare の Workers Builds がビルドして公開する。
- Workers Builds の設定は次のとおりとする。

  | 項目                       | 値                    |
  | -------------------------- | --------------------- |
  | Worker の名前              | `instant-translator`  |
  | 本番ブランチ               | `main`                |
  | ビルドコマンド             | `npm run check`       |
  | デプロイコマンド           | `npx wrangler deploy` |
  | 本番以外のブランチのビルド | 無効                  |

- `npm run check` は、書式、lint、テスト、ビルドを順に実行し、失敗した時点で止まる。
  CI も同じコマンドを使う。どれかに失敗した変更は公開しない。
- Node.js の版は `.node-version` で CI と Workers Builds に共通に指定する。
- 公開に使う Cloudflare の認証情報は Cloudflare 側だけで管理し、リポジトリと GitHub には置かない。
