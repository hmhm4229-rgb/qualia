# 🌐 DNS 設定チェックリスト

**ドメイン**: app.qualia-learning.org
**作成日**: 2025-10-16
**ステータス**: DNS 反映待ち

---

## ✅ 完了確認

### Vercel 側の設定 ✅
- ✅ ドメイン追加: `app.qualia-learning.org`
- ✅ エイリアス設定: `qualia-qonr41yi3-qualia2.vercel.app` → `app.qualia-learning.org`
- ✅ デプロイ成功: https://qualia-six.vercel.app

### Cloudflare 側の設定 ✅（ユーザー報告）
- ✅ レコードタイプ: CNAME
- ✅ 名前: app
- ✅ コンテンツ: cname.vercel-dns.com
- ✅ TTL: Auto
- ✅ Proxy status: DNS only（灰色の雲）

---

## 🔍 DNS 反映確認手順

### 1. Cloudflare で設定を再確認

**Cloudflare Dashboard** → `qualia-learning.org` → **DNS**

**確認ポイント**:
```
タイプ:   CNAME
名前:     app
コンテンツ: cname.vercel-dns.com
Proxy:    DNS only（灰色の雲アイコン）⚠️
TTL:      Auto
```

**重要**: 雲アイコンが**灰色**であることを必ず確認してください。
- ✅ **灰色（DNS only）** = 正しい
- ❌ **オレンジ（Proxied）** = Vercel が動作しない

### 2. DNS 伝播状況を確認

#### オンラインツールで確認（推奨）

1. https://dnschecker.org/ にアクセス
2. ホスト名: `app.qualia-learning.org`
3. タイプ: `CNAME`
4. **Check** をクリック

**期待される結果**: `cname.vercel-dns.com` が表示される

#### コマンドラインで確認

**Windows**:
```cmd
nslookup app.qualia-learning.org 8.8.8.8
```

**期待される結果**:
```
Name:    app.qualia-learning.org
Address: cname.vercel-dns.com
```

**Linux/Mac**:
```bash
dig app.qualia-learning.org @8.8.8.8
```

**期待される結果**:
```
app.qualia-learning.org. 300 IN CNAME cname.vercel-dns.com.
```

### 3. Vercel で検証

```bash
vercel domains inspect app.qualia-learning.org
```

**期待される結果**:
```
Status: Configured ✅
```

**現在の結果**:
```
Status: Not configured ⏳
```

---

## ⏱️ DNS 反映の待ち時間

### 通常の反映時間

- **最速**: 5〜15分
- **通常**: 30分〜2時間
- **最大**: 24〜48時間

### 反映を早める方法

1. **Cloudflare の TTL を短くする**
   - TTL を 300秒（5分）に設定
   - 反映後は Auto に戻す

2. **DNS キャッシュをクリア**
   ```cmd
   # Windows
   ipconfig /flushdns
   ```

3. **別の DNS サーバーで確認**
   ```cmd
   # Google Public DNS で確認
   nslookup app.qualia-learning.org 8.8.8.8

   # Cloudflare DNS で確認
   nslookup app.qualia-learning.org 1.1.1.1
   ```

---

## 🔧 トラブルシューティング

### 問題: DNS が "Non-existent domain" エラー

**原因**:
- Cloudflare でレコードが正しく追加されていない
- DNS 反映待ち

**確認手順**:
1. Cloudflare Dashboard → DNS レコード一覧を確認
2. `app` という名前の CNAME レコードが存在するか確認
3. ステータスが有効になっているか確認

**解決方法**:
- レコードが存在しない場合、再度追加
- レコードが存在する場合、5〜15分待つ

---

### 問題: Vercel で "Not configured" のまま

**原因**:
- Proxy status がオレンジ（Proxied）になっている
- DNS 反映待ち
- CNAME のターゲットが間違っている

**確認手順**:
1. Cloudflare で Proxy status を確認
   - ✅ 灰色（DNS only）
   - ❌ オレンジ（Proxied）

2. CNAME のコンテンツを確認
   - ✅ `cname.vercel-dns.com`
   - ❌ その他の値

**解決方法**:
1. Proxy status をクリックして **DNS only（灰色）** に変更
2. CNAME のコンテンツを `cname.vercel-dns.com` に修正
3. 5〜15分待つ

---

### 問題: ブラウザで "Could not resolve host" エラー

**原因**:
- DNS 反映待ち
- ローカル DNS キャッシュが古い

**解決方法**:
1. DNS キャッシュをクリア:
   ```cmd
   ipconfig /flushdns
   ```

2. 5〜15分待つ

3. 別の DNS サーバーを試す:
   - Google Public DNS: `8.8.8.8`
   - Cloudflare DNS: `1.1.1.1`

---

## 📋 確認コマンド一覧

### DNS 反映確認

```bash
# Windows
nslookup app.qualia-learning.org 8.8.8.8

# Vercel CLI
vercel domains inspect app.qualia-learning.org

# curl で HTTP ヘッダー確認（DNS 反映後）
curl -I https://app.qualia-learning.org
```

### DNS キャッシュクリア

```cmd
# Windows
ipconfig /flushdns

# 確認
ipconfig /displaydns | findstr "app.qualia-learning.org"
```

---

## 🎯 次のステップ

### DNS 反映後に実施

1. **HTTPS 接続確認**
   ```
   https://app.qualia-learning.org
   ```
   - ✅ SSL 証明書が有効
   - ✅ ページが正常に表示される

2. **Vercel 環境変数設定** ⚠️ 次の必須作業
   - Vercel Dashboard → Settings → Environment Variables
   - Production に環境変数を追加（15個以上）
   - 詳細: [PRODUCTION_SETUP_FINAL.md](docs/PRODUCTION_SETUP_FINAL.md)

3. **動作確認**
   ```
   https://app.qualia-learning.org         - トップページ
   https://app.qualia-learning.org/signin  - ログイン
   https://app.qualia-learning.org/drill   - ドリル
   https://app.qualia-learning.org/contact - お問い合わせ
   ```

---

## 📊 現在の状態

### Cloudflare DNS ✅
```
タイプ:   CNAME
名前:     app
コンテンツ: cname.vercel-dns.com
Proxy:    DNS only（灰色）
```

### Vercel エイリアス ✅
```
qualia-qonr41yi3-qualia2.vercel.app → app.qualia-learning.org
```

### DNS 反映状況 ⏳
```
ローカル DNS:  Non-existent domain ⏳
Google DNS:    確認待ち ⏳
Vercel 検証:   Not configured ⏳
```

**推定待ち時間**: 5〜15分

---

## ✅ DNS 反映確認済みの目印

DNS が反映されたら、以下のコマンドで確認できます：

```bash
# 1. nslookup が成功する
nslookup app.qualia-learning.org 8.8.8.8
# → cname.vercel-dns.com が返ってくる

# 2. Vercel で Configured になる
vercel domains inspect app.qualia-learning.org
# → Status: Configured

# 3. curl が成功する
curl -I https://app.qualia-learning.org
# → HTTP/2 200 が返ってくる
```

すべて成功したら、DNS 反映完了です！ 🎉

---

**作成日**: 2025-10-16
**ステータス**: ⏳ DNS 反映待ち（推定 5〜15分）
