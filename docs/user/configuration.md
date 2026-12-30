# 設定

翻訳には [OpenRouter](https://openrouter.ai) を使う。
設定するのは OpenRouter の API キーだけで、使うモデルは画面で選ぶ。

## API キーを設定する

1. [OpenRouter のキー管理画面](https://openrouter.ai/settings/keys)で API キーを発行する。
   翻訳の料金は OpenRouter のアカウントにかかるため、クレジットが必要になる。
2. 初回は訳文ペインの「API キーを設定する」、それ以降はヘッダーの歯車アイコンから設定ダイアログを開く。
3. API キーを入力して保存する。

保存するまで、アプリはどこへも接続しない。
先に原文を入力していた場合は、保存するとその翻訳が始まる。

キーが誤っている場合は、画面右上に「認証エラー」が表示され、
訳文ペインにも認証の失敗が表示される。

キーを削除するには、設定ダイアログで入力欄を空にして保存する。

API キーはブラウザの localStorage だけに保存され、OpenRouter 以外へは送られない。
共用の PC では保存しない。

## モデルを選ぶ

ヘッダーのプルダウンで次のモデルから選ぶ。初期値は Claude Haiku 5.5 である。

| 表示名                   | OpenRouter のモデル                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| Claude Haiku 5.5         | [`anthropic/claude-haiku-5.5`](https://openrouter.ai/anthropic/claude-haiku-5.5)               |
| GPT-6 Luna               | [`openai/gpt-6-luna`](https://openrouter.ai/openai/gpt-6-luna)                                 |
| DeepSeek V4.1 Flash 1214 | [`deepseek/deepseek-v4.1-flash-1214`](https://openrouter.ai/deepseek/deepseek-v4.1-flash-1214) |

料金は各モデルのページで確認できる。
モデルごとの設定値はアプリが決めているため、調整は要らない。
選んだモデルはブラウザに保存される。
