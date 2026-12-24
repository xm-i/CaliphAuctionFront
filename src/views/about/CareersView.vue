<script setup lang="ts">
// 採用情報ページ
import AboutLayout from "@/components/about/AboutLayout.vue";
import AboutSection from "@/components/about/AboutSection.vue";
</script>
<template>
  <AboutLayout
    title="採用情報"
    :enable-toc="true"
    description="リアルタイム競争体験の新しいスタンダードを共に形にする仲間を募集しています。技術的挑戦と透明性志向の文化の両立を目指します。"
  >
    <AboutSection title="募集職種（例）">
      <div class="two">
        <div>
          <h3>エンジニアリング</h3>
          <ul>
            <li>フロントエンドエンジニア（Vue3 / WebSocket 最適化）</li>
            <li>バックエンドエンジニア（C# / .NET ）</li>
            <li>SRE（Observability / インフラ自動化）</li>
            <li>セキュリティエンジニア（不正検知 / 脆弱性診断）</li>
          </ul>
        </div>
        <div>
          <h3>ビジネス・その他</h3>
          <ul>
            <li>プロダクトマネージャー</li>
            <li>カスタマーサクセス / オペレーション</li>
            <li>テクニカルライター（公開仕様 / 透明性レポート）</li>
            <li>データアナリスト（行動ログ解析）</li>
          </ul>
        </div>
      </div>
    </AboutSection>

    <AboutSection title="働き方">
      <p>
        フルリモートとオフィス出社のハイブリッド（任意）。非同期ドキュメント（ADR
        /
        実験ログ）を重視し週次で小規模リリース。数値インパクトを翌週レビューする短サイクル開発。深夜の常態的オンコールは避け
        SLO ベースで優先度判断します。
      </p>
    </AboutSection>

    <AboutSection title="開発スタック / プロセス">
      <ul>
        <li>フロント：Vue 3 / Vite / TypeScript / Tailwind</li>
        <li>リアルタイム：WebSocket / SignalR 互換レイヤー / Redis PubSub</li>
        <li>監視：OpenTelemetry / 時系列 DB + ログ集約 / SLO ダッシュボード</li>
        <li>品質：コントラクトテスト + 変更影響差分分析</li>
        <li>
          基盤（Azure）：
          <ul>
            <li>Compute: AKS / Container Apps</li>
            <li>Messaging: Service Bus / Event Hubs</li>
            <li>Cache & Realtime: Azure Cache for Redis</li>
            <li>Data: Azure SQL / Cosmos DB / Data Lake</li>
            <li>Storage: Blob Storage（署名付 URL）</li>
            <li>Observability: Monitor / Log Analytics / Managed Grafana</li>
            <li>Secrets & ID: Key Vault / Entra ID</li>
            <li>CI/CD: GitHub Actions → Deployment Environments</li>
            <li>Security: Defender for Cloud / Container Scan / Policy Gate</li>
          </ul>
        </li>
      </ul>
    </AboutSection>

    <AboutSection title="選考プロセス（目安）">
      <ol>
        <li>書類（職務経歴 / GitHub / 成果物 URL）</li>
        <li>カジュアル面談（カルチャーフィット）</li>
        <li>技術 or ケース課題（リポジトリクローン形式）</li>
        <li>最終面談（行動特性と価値観）</li>
        <li>オファー面談（条件 / 入社時期調整）</li>
      </ol>
      <p class="note">※ プロセスは変更される場合があります。</p>
    </AboutSection>

    <AboutSection title="ML（Management Level）体系 & 報酬レンジ">
      <p>
        職種横断で一貫したインパクト評価のため
        <strong>ML13 をエントリー</strong>
        とし数字が小さいほどスコープと戦略裁量が拡大。<strong
          >ML7 が People Manager</strong
        >
        の下限、<strong>ML4 以上が Managing Director</strong>
        領域。下記はベース給与目安（SO / ボーナス除く）。
      </p>
      <div class="table">
        <table>
          <thead>
            <tr>
              <th>ML</th>
              <th>レベル名</th>
              <th>主な責務</th>
              <th>年収レンジ（万円）</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>ML13</td>
              <td>Associate</td>
              <td>明確タスク安定遂行 / 品質基準習得</td>
              <td>500〜620</td>
            </tr>
            <tr>
              <td>ML12</td>
              <td>Engineer</td>
              <td>複数コンポーネント統合 / 軽微設計</td>
              <td>620〜780</td>
            </tr>
            <tr>
              <td>ML11</td>
              <td>Experienced Engineer</td>
              <td>機能 E2E / 運用指標可視化</td>
              <td>730〜920</td>
            </tr>
            <tr>
              <td>ML10</td>
              <td>Senior Engineer</td>
              <td>サービス境界設計 / 性能改善</td>
              <td>880〜1,120</td>
            </tr>
            <tr>
              <td>ML9</td>
              <td>Principal Engineer</td>
              <td>複数チーム技術方針 / 障害学習体系化</td>
              <td>1,050〜1,300</td>
            </tr>
            <tr>
              <td>ML8</td>
              <td>Associate Manager</td>
              <td>長期技術ロードマップ / 基盤判断</td>
              <td>1,250〜1,550</td>
            </tr>
            <tr>
              <td>ML7</td>
              <td>Manager</td>
              <td>組織ヘルス / 採用 / 戦術整合</td>
              <td>1,575〜1,950</td>
            </tr>
            <tr>
              <td>ML6</td>
              <td>Senior Manager</td>
              <td>複数ドメイン戦略 / 人材ポートフォリオ</td>
              <td>1,800〜2,250</td>
            </tr>
            <tr>
              <td>ML5</td>
              <td>Associate Director</td>
              <td>事業計画 / 投資配分 / ガバナンス</td>
              <td>2,100〜2,700</td>
            </tr>
            <tr>
              <td>ML4+</td>
              <td>Managing Director</td>
              <td>全社戦略 / 資本政策 / 大型提携</td>
              <td>2,550〜3,300+</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note">
        ※ レンジは参考。希少スキル・実績インパクト・勤務地で上下。SO /
        ボーナス別枠。前職総報酬と社内同一 ML
        バンド中央値整合性を考慮し最終オファーを提示。
      </p>
    </AboutSection>

    <AboutSection title="給与モデル / インセンティブ">
      <ul>
        <li>年 1 回ベース給与レビュー（市況 / 役割拡張考慮）</li>
        <li>四半期 OKR + プロダクト KPI 寄与でパフォーマンスボーナス</li>
        <li>全社インパクト（MTTR 改善 / 収益性改善等）にスポット賞与</li>
        <li>ストックオプション: 1 年クリフ / 4 年ベスト / 早期行使検討</li>
      </ul>
    </AboutSection>

    <AboutSection title="評価制度（概要）">
      <p>
        短期アウトプット量だけでなく
        <strong>再現性ある改善プロセス設計</strong> /
        <strong>長期負債コスト低減</strong> /
        <strong>チーム能力底上げ</strong>
        を総合評価。半期ごとに 360° コメントを収集。
      </p>
      <ol>
        <li>自己レビュー（定量指標 + 学習メトリクス）</li>
        <li>ピアレビュー（最大 5 名 / 行動特性）</li>
        <li>リード面談（成長支援ギャップ整理）</li>
        <li>最終キャリブレーション（バイアス低減）</li>
      </ol>
    </AboutSection>

    <AboutSection title="福利厚生（例）">
      <div class="two">
        <ul>
          <li>フルリモート手当 / コワーキング補助</li>
          <li>学習支援（技術書 / SaaS / カンファレンス）</li>
          <li>最新ノート PC + 外部モニタ 2 枚 + 周辺デバイス選択制</li>
          <li>インシデント改善貢献スポットボーナス</li>
          <li>OSS コントリビューション（週 4h 目安）業務計上</li>
          <li>年 1 回ヘルスチェック / メンタルサポート窓口</li>
        </ul>
        <ul>
          <li>副業（競合しない範囲）事前申請可</li>
          <li>有給前倒し付与 / 半休 / 1h 単位取得トライアル</li>
          <li>産休・育休 / 介護休（法定 + 追加日数）</li>
          <li>リモート電気・通信費一部補助</li>
          <li>ナレッジ共有会（月 1）登壇インセンティブ</li>
          <li>書類言語: 日本語 / 英語（段階的バイリンガル化）</li>
        </ul>
      </div>
      <p class="note">※ 制度はベータ運用中で改善フィードバック歓迎です。</p>
    </AboutSection>

    <AboutSection title="開発環境詳細">
      <ul>
        <li>Issue: GitHub Projects / 軽量 RFC (ADR)</li>
        <li>CI: GitHub Actions（静的解析 / 差分 / E2E）</li>
        <li>品質: パフォーマンスバジェット / Lighthouse 監視</li>
        <li>セキュリティ: 依存脆弱性自動 PR / ソース差分監査</li>
        <li>ナレッジ: SharePoint ポータル + アーカイブ検索</li>
        <li>コミュニケーション: Teams / 非同期設計メモ</li>
      </ul>
    </AboutSection>

    <AboutSection title="応募のヒント">
      <p>
        技術課題では「最適化前の正確さ」「計測による検証」「トレードオフ記述」を重視。OSS
        やアーキ記事への建設的批評、障害再発防止設計などの URL
        があれば添付ください。
      </p>
    </AboutSection>

    <AboutSection title="求めるマインド">
      <p>
        「最短で動くモノを出し計測し学習する」ループを楽しめる /
        抽象語だけでなく計測指標と再現手順を併記できる /
        完全性より改善速度と学習コスト最小化の均衡感覚 /
        セキュリティ・公平性懸念を率直に指摘できる。
      </p>
    </AboutSection>
  </AboutLayout>
</template>
