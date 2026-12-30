# インストール

Instant Translator は、OpenAI 互換 API の推論先へ接続して翻訳する Web アプリである。
`https://translate.himadajin.com` を開けば、インストールせずに使える。
リモートサービスだけを使うなら、この文書の手順は要らない。[設定](configuration.md)へ進む。

推論先には、ローカルで動く `llama.cpp` サーバか、OpenRouter や OpenAI などのリモートサービスを使う。
ローカルの `llama.cpp` を使う場合は手順 1 と 2 を、アプリも自分のマシンで起動する場合は手順 3 を行う。

アプリ自身は `llama.cpp` を同梱も起動もしないため、ローカルで翻訳する場合は `llama.cpp` サーバとモデルを別に用意する。

## 前提

- Apple Silicon の Mac（`llama.cpp` を使う場合）。
- Node.js `>=22.19.0` と npm（アプリを自分のマシンで起動する場合）。
- Homebrew（`llama.cpp` を導入する場合）。

## 1. llama.cpp を導入する

Homebrew で導入する。

```sh
brew install llama.cpp
```

導入すると `llama-server` コマンドが使えるようになる。

## 2. モデルを取得して起動する

使用モデルは
[`tencent/Hy-MT2-1.8B-GGUF`](https://huggingface.co/tencent/Hy-MT2-1.8B-GGUF)
の 4-bit 量子化（`Q4_K_M`）である。次のコマンドはモデルを取得してからサーバを起動する。
初回はダウンロードのぶん時間がかかる。

```sh
llama-server -hf tencent/Hy-MT2-1.8B-GGUF:Q4_K_M
```

`llama-server` は既定で `127.0.0.1` の `8080` 番ポートで待ち受ける。
アプリの初回の画面で「ローカルの llama.cpp を使う」を選ぶと同じ接続先が入力されるので、
追加のオプションは要らない。
ポートを変える場合は[設定](configuration.md)を見る。

起動できたかどうかは、別のターミナルから確認できる。
`{"status":"ok"}` が返れば、モデルの読み込みまで完了している。

```sh
curl http://127.0.0.1:8080/health
```

モデルには Tencent のライセンスが適用される。条件は Hugging Face のリポジトリにある
`LICENSE.txt` を確認する。

## 3. アプリを導入する

リポジトリを取得したディレクトリで、依存をインストールする。

```sh
npm install
```

## 次に読む

- [設定](configuration.md) — プロファイル（接続先）、量子化の選択、`llama-server` の起動オプション
- [使い方](usage.md) — アプリの起動と画面の操作
