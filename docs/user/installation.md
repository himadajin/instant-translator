# インストール

Instant Translator は、OpenAI 互換 API の推論先へ接続して翻訳する Web アプリである。
推論先には、ローカルで動く `llama.cpp` サーバか、OpenRouter や OpenAI などのリモートサービスを使う。
リモートサービスだけを使う場合、手順 1 と 2 は要らない。

アプリ自身は `llama.cpp` を同梱も起動もしないため、ローカルで翻訳する場合は次の二つを別々に用意する。

1. `llama.cpp` サーバとモデル
2. Instant Translator のアプリ

## 前提

- Apple Silicon の Mac。
- 単一利用者での利用。
- Node.js `^20.19.0 || >=22.12.0` と npm。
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
