# FC東京 YouTube動画まとめ - デプロイ手順

## 必要なもの

- Node.js 18以上
- YouTube Data API v3 のAPIキー
- Vercelアカウント

---

## 1. YouTube API キーの取得

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 新規プロジェクトを作成（または既存のものを選択）
3. 「APIとサービス」→「ライブラリ」を開く
4. 「YouTube Data API v3」を検索して有効化
5. 「APIとサービス」→「認証情報」→「認証情報を作成」→「APIキー」
6. 作成されたAPIキーをコピー

---

## 2. ローカルで動作確認

```bash
# プロジェクトフォルダに移動
cd fc-tokyo-videos

# 依存パッケージをインストール
npm install

# 環境変数ファイルを作成
cp .env.local.example .env.local
# .env.local を開き、YOUTUBE_API_KEY=の後に取得したAPIキーを入力

# 開発サーバー起動
npm run dev
# → http://localhost:3000 で確認
```

---

## 3. Vercelへのデプロイ

### 方法A: Vercel CLIを使う（推奨）

```bash
# Vercel CLIをインストール
npm i -g vercel

# デプロイ（初回はログインが求められます）
vercel

# 本番デプロイ
vercel --prod
```

### 方法B: GitHubと連携する

1. このプロジェクトをGitHubリポジトリにプッシュ
2. [vercel.com](https://vercel.com) にアクセスしてログイン
3. 「New Project」→ GitHubリポジトリを選択
4. 「Import」をクリック

---

## 4. Vercelで環境変数を設定（必須）

デプロイ後、以下の手順でAPIキーを設定します：

1. Vercelダッシュボードでプロジェクトを開く
2. 「Settings」→「Environment Variables」
3. 以下を追加：
   - **Name**: `YOUTUBE_API_KEY`
   - **Value**: 取得したYouTube APIキー
   - **Environment**: Production, Preview, Development すべてにチェック
4. 「Save」をクリック
5. プロジェクトを再デプロイ（Deployments → 最新の「...」→ Redeploy）

---

## APIキーの使用量制限について

YouTube Data API v3は無料枠があります：
- 1日あたり **10,000ユニット** まで無料
- 検索リクエスト: 100ユニット/回
- 動画情報取得: 1ユニット/回

サイトのキャッシュ設定（5分）により、アクセスが多くても消費を抑えています。
