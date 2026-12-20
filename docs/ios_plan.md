# 🍎 まなびの木 iOS（App Store）配信計画

> 作成: 2026/12/20（JST）。のんとちゃぴの相談で決めたことと、お受験マネージャー（ojuken-manager）の実物を読んで分かったことをまとめた計画書。
> **これは計画であって、実装の承認ではない。** 各段階は、のんの GO をもらってから着手する。
> Apple の審査ガイドライン・手数料・外部決済ルールは変わる。手を動かす時点で Apple の公式情報を確認し、この文書の記述をそのまま根拠にしない。

---

## 1. 決めたこと

| 項目 | 決定 | 日付 |
|---|---|---|
| 配信の目標時期 | 年明け（2027年初め）に App Store | 2026/12/03 |
| カテゴリ | **教育カテゴリ**（キッズカテゴリには入れない） | 2026/12/20 |
| 作り方 | Capacitor（Web画面をアプリに同梱）＋ Codemagic（Macなしのクラウドビルド）。お受験マネージャーと同じ | 2026/07 旧方針を再確認 |
| Apple Developer アカウント | お受験マネージャーと共有 | 2026/07 旧方針を引き継ぎ |

### 教育カテゴリにした理由
- キッズカテゴリは、外部の解析ツール（GA4）を外す・外部リンクや課金の前に保護者ゲートを置くなど、作業と審査の負担が重い
- まず教育カテゴリで1回通し、反応を見てからキッズへ移る道を残す
- ⚠️ 教育カテゴリでも、利用者は小学生。子ども向けのプライバシー対応（プライバシーポリシー、App Privacy の申告、年齢区分）は丁寧にやる
- ⚠️ 要確認：キッズカテゴリ以外のアプリは、ストアの説明文で「子ども向け」「For Kids」のような言葉を使わないよう求められている（ガイドライン 1.3 付近）。説明文は「小学生の学習アプリ」「無学年式」などの書き方を、提出前に公式の文面で確認する

## 2. まだ決めていないこと（のんの判断が必要）

1. **iOSの価格**：Web は月額200円・年額2,100円。Apple の手数料ぶん上乗せするか。お受験マネージャーは iOS 月額¥650（Web とは別価格）
2. **5日間の無料トライアルの扱い**：いまは Supabase の `trial_started_at` で全機能を5日間開放している。iOS では Apple の「お試し期間（Introductory Offer）」に置き換えるか、いまの方式を続けられるか、Apple の規定を確認してから決める
3. **月額・年額の両方を出すか**：両方出すなら、課金商品は2つ（同じサブスクリプショングループ）
4. **アプリ名・Bundle ID**：例 `net.manabinoki.app`（未確定）

---

## 3. お受験マネージャーから持ってくるもの

調べたリポジトリ: `nokokoyk-hub/ojuken-manager`（2026/12/20 の main `80d82dc`、読み取りのみ）

| 持ってくるもの | お受験マネージャーでの場所 | メモ |
|---|---|---|
| Capacitor の設定 | `capacitor.config.json`（`webDir: build`） | Capacitor 8 系 |
| クラウドビルド | `codemagic.yaml`（`ios-testflight`、`mac_mini_m2`） | **Xcode は 26.6 に固定**（下の注意） |
| Apple 課金 | `@revenuecat/purchases-capacitor` 13.5.0、`src/billing.js` | |
| 購入前の説明画面 | `src/ApplePremiumPaywall.js` | 3.1.2(c) 対策の本命 |
| Apple でサインイン | `src/appleAuth.js` | Google ログインがあるので必要 |
| 課金の権利管理（Stripe と Apple の両方） | `supabase/migrations/*provider_entitlement_foundation.sql`、`*revenuecat_apple_entitlement.sql` | まなびの木のDBに合わせて作り直す。そのまま流さない |
| iPhone の画面のはみ出し対策 | `src/nativeViewport.js` | |

### ⚠️ ビルドの注意（お受験マネージャーで 2026/12/20 に起きたこと）
- Xcode を `latest`（27.2）にしたビルドが、TestFlight で起動直後に落ちた。Xcode 27.2 と RevenueCat の組み合わせが疑わしい（推測）
- まなびの木は最初から `xcode: 26.6` に固定する。上げるときは TestFlight で起動・購入画面を確かめてから

---

## 4. お受験マネージャーのリジェクトから学んだこと

お受験マネージャーは **4回リジェクトされ、5回目（2026/11/12）で通過**した。

| リジェクト理由 | 中身 | まなびの木での対策 |
|---|---|---|
| 2.3.10 Accurate Metadata | アプリの中に「Google Play」の文字があった | まなびの木も `PremiumGate.js`・`twaDetect.js`・`public/account-deletion.html`・`public/changelog.html` に言及あり。**iOS版では Google Play の文字を出さない** |
| 2.1(b) App Completeness | アプリでプレミアムに触れているのに、課金商品を一緒に提出していなかった | 課金商品（月額・年額）を、最初の提出に必ず含める |
| 3.1.2(c) Subscriptions（2回） | 購入シートの前に「プレミアムで何ができるか」の説明がなかった。審査員は料金だけが見えるボタンの画面を根拠にした | 購入シートの前に「できること・料金・自動更新の条件・規約リンク」の説明画面を必ず挟む。ボタンの時点でも料金だけを見せない |
| （3.1.2(c) の関連） | 課金商品の審査用スクリーンショットが古い画像のままで、あとから差し替えられなかった | 審査用スクリーンショットは、**最初から説明画面**のものを登録する |
| （価格表示） | 説明画面の価格が `$3.99` と表示されていた | 日本円（¥）で出るか、TestFlight の実機で確認する |

ほかの教訓：アプリの中で「Web ならもっと安い」と案内しない。

---

## 5. まなびの木で必要になる作業

### 段階A：土台づくり（Web側・Android にも効く）
iOS では、端末の空きが足りないとアプリ内の localStorage が消えることがある。子どものデータが消える事故を防ぐため、iOS より先にやる。

1. **localStorage → Supabase の移行**（7項目）：`subject_levels`・`pet_name`・`robot_name`・`selected_character`・`puzzle`・`costume`・`display_mode`。移行済みの `fruit_collection`（v1.0.4）の方式を雛形にする。DB変更を含むので、設計と戻し方を先に決めて、のんの承認をもらう
2. **アプリ内からのアカウント削除**：Apple はアプリの中から削除を始められることを求めている。いまある `public/account-deletion.html`（Web ページ）との関係を整理する
3. **課金の権利管理を Stripe と Apple の両対応に**：お受験マネージャーの `entitlement_sources` 方式を、まなびの木の `profiles.subscription_status` に合わせて移植する。DB・Webhook・Edge Function を触るので、のんの承認が必要

### 段階B：iOS アプリ化
4. Capacitor の導入と `ios/` プロジェクト作成、Codemagic の設定（Xcode 26.6 固定）
5. **Apple でサインイン**（Google ログインがあるため）。Supabase の認証設定に Apple を追加する
6. **Apple 課金**（RevenueCat）と購入前の説明画面。`PremiumGate.js`・`MimamoriScreen.js` の課金ボタンを、いまの `isTwa()` と同じ考え方で「iOS では Apple 課金」に出し分ける
7. **iOS では Stripe と Google Play の文字を出さない**（`twaDetect.js` を「どのアプリから開いたか」を見る仕組みに広げる）
8. **GA4 の扱い**：教育カテゴリなので必須ではないが、App Privacy でどう申告するか決める
9. **4.2（ただの Web ラッパー判定）対策のネイティブ機能**：候補は「きょうのミッション まだだよ」の通知、Apple 課金、タップ時の触覚フィードバック

### 段階C：審査に出す
10. TestFlight（Apple の配信前テスト）で実機確認：起動、ログイン（Apple・Google・メール）、購入・復元・解約、既存データの引き継ぎ
11. 審査用アカウントの用意：まなびの木はパスワードのないログインしかない。Android の審査で詰まりかけた教訓があるので、審査員がログインできる方法を先に決める（メールアドレスに `+` を付けた別名は、OTP がすぐ期限切れになる問題があったので使わない）
12. App Privacy の申告、年齢区分、プライバシーポリシー・利用規約の iOS 対応、スクリーンショット、審査メモ（英語）
13. 課金商品と一緒に審査へ提出

---

## 6. サービス設定チェックリスト（コード以外）

| サービス | 必要な設定 | 担当 |
|---|---|---|
| App Store Connect | アプリ登録、課金商品（月額・年額）、審査用スクショ、App Privacy、年齢区分 | のん（ちゃぴが手順と文面を用意） |
| Apple Developer | Bundle ID、Sign in with Apple の Service ID・Key | のん＋ちゃぴ |
| RevenueCat | まなびの木のプロジェクト、商品、Webhook | のん＋ちゃぴ |
| Codemagic | まなびの木のワークフロー、App Store Connect 連携、署名 | ちゃぴ（のんの承認） |
| Supabase | Apple ログインの有効化、移行用のテーブル・カラム、権利管理のマイグレーション、Webhook 用の Edge Function | ちゃぴ（のんの承認） |
| Vercel | 原則なし（Web はそのまま） | — |

---

## 7. 守ること

- 認証・課金・DB スキーマ・Edge Function・本番導線は、のんの明示の承認なしで触らない
- お受験マネージャーのリポジトリは**読むだけ**。書き込まない
- Android（TWA）の挙動を壊さない。`isTwa()` の判定は sessionStorage のまま
- 各段階は PR を分けて、Vercel のプレビューで確認してから本番へ
