# WORLD FLAGS

世界の国旗・国名を学習するブラウザゲームです。HTML / CSS / JavaScriptのみで動作します。

## 起動方法

1. `index.html` をブラウザで開くか、ローカルサーバーを起動します。
2. VS CodeのLive Serverなどを使用する場合は、ワークスペースのルートで起動します。

例:

```text
python -m http.server 8000
```

ブラウザで `http://localhost:8000` を開きます。

## GitHub Pagesで公開

このプロジェクトにはGitHub Pages用のActionsワークフローを含めています。

1. ファイル一式をGitHubのリポジトリにpushします（公開アクセスにはPublicリポジトリを使用）。
2. GitHubのリポジトリ設定で **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にします。
3. `main` ブランチへpushすると自動でデプロイされます。完了後、Settings → Pagesに表示されるURLを共有してください。

GitHub Pagesは静的ファイルを配信します。アプリは利用者のブラウザ上で動き、サーバーやAPIキーは不要です。国データの取得に外部APIを利用するため、インターネット接続が必要です。

## 機能

- 通常・選択式：4択で10問
- 通常・入力式：日本語・英語、一般的な別名・略称、空白や記号の違いを正規化して判定
- FLASH FLAGS：5～30か国、表示時間0.1～1.5秒（0.1秒刻み）
- 一括採点と正解・不正解・正答率の結果表示
- 国旗画像の事前読み込みと重複なしのランダム出題
- レスポンシブ対応

## データ・API

国・地域データと国旗画像は REST Countries API を使用します。

- API: `https://restcountries.com/v3.1/all`
- 国旗画像: API内のPNG/SVG URL
- 日本語名: APIの翻訳データ（取得できない場合は英語名）

API取得や画像読み込みに失敗した場合は、アプリ内のフォールバック国データを使用し、エラー表示を行います。
