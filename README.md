# Webhook Dispatcher

CloudEventsスタイルのエンベロープ、HMAC-SHA256署名、非同期配信で複数URLにイベントをディスパッチするライブラリ。

## 機能

- 型安全なイベントディスパッチング（ジェネリック対応）
- CloudEvents互換のエンベロープ形式
- HMAC-SHA256署名検証（X-Hub-Signature-256ヘッダー）
- 指数バックオフリトライによる非同期配信
- プラガブルなキュー・ストレージバックエンド（InMemory → Redis/PostgreSQL）
- グレースフルシャットダウンと配信追跡

## 動作要件

- Node.js 18.0.0以上
- TypeScript 5.0以上（開発時）

## インストール

```bash
npm install webhook-dispatcher
```

## クイックスタート

```typescript
import { createDispatcher } from 'webhook-dispatcher';

// イベントスキーマを定義
type EventMap = {
  'user.created': { id: string; name: string; email: string };
  'invoice.paid': { id: string; amount: number; currency: string };
};

// ディスパッチャーインスタンスの作成
const dispatcher = createDispatcher<EventMap>({
  // 設定オプション（任意）
  timeoutMs: 10000,
  userAgent: 'MyApp/1.0'
});

// ワーカー開始（通常はアプリ起動時に実行）
dispatcher.runWorker(10); // 10並行配信

// イベントのエンキュー（データベーストランザクション確定後に呼び出す）
await dispatcher.enqueueFanout('user.created', 
  { id: 'u123', name: 'Alice', email: 'alice@example.com' },
  [
    { 
      id: 'crm', 
      url: 'https://crm.example.com/webhook', 
      secret: 'your-webhook-secret' 
    },
    { 
      id: 'analytics', 
      url: 'https://analytics.example.com/webhook',
      secret: 'another-secret'
    }
  ],
  {
    source: 'auth-service',
    tenantId: 't001'
  }
);
```

## 設定

### 環境変数

| 変数名 | 例 | 説明 |
|-------|---|-----|
| `REDIS_URL` | `redis://localhost:6379` | インメモリではなく外部キュー（BullMQ）を使用 |
| `DATABASE_URL` | `postgres://user:pass@host/db` | メモリではなく配信履歴を永続化 |
| `DISPATCHER_TIMEOUT_MS` | `10000` | デフォルトHTTPタイムアウト（ミリ秒） |
| `DISPATCHER_USER_AGENT` | `Hookshot/1.0` | デフォルトUser-Agentヘッダー |

設定されていない場合、インメモリ実装にフォールバックし、警告ログを出力します。

## 重要：After-Commitパターン

**`enqueue*`メソッドは必ずデータベーストランザクション確定後に呼び出してください**：

```typescript
// ❌ 間違い - トランザクション内
await db.transaction(async (tx) => {
  await tx.users.create(userData);
  await dispatcher.enqueueFanout(...); // これはダメ
});

// ✅ 正しい - トランザクション後
await db.transaction(async (tx) => {
  await tx.users.create(userData);
});
// ここでディスパッチするのが安全
await dispatcher.enqueueFanout(...);
```

これにより、失敗したトランザクションに対してWebhookが送信されることを防げます。

## API

完全なAPI仕様については[TypeScript型定義](./dist/index.d.ts)を参照してください。

## 開発状況

現在は**Phase 0**段階です - 基本スキャフォールドと型定義のみ。Phase 1で完全な実装を行います。

## ライセンス

MIT