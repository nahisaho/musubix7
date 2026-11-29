# ローカルショッピングサイト（SHOP-001）

承認: GitHub CopilotによるAI承認。中規模の複雑な処理をするショッピングサイトという所有者指示を、
以下の教材仕様へ具体化した。価格・割引・在庫数はAI選択であり、人間確認済みの業務ルールではない。
関連: nahisaho/musubix7 Issue #34 / item60。旧TODO実演は別の完成履歴として保全する。

## 目的・読者・範囲

Node.jsの基本を知る開発者が、複合料金・状態・失敗原子性・冪等性を仕様からテストへつなぐ手順を学ぶ。
単なる画面表示でなく、商品→カート→見積り→注文→在庫減少までをローカルWebで確認する。
対象は3商品、カート、税込整数円の計算、数量割引、クーポン、送料、注文、JSON永続化、HTTP、ブラウザ。
実決済、外部サービス、認証・複数利用者、個人情報、DB、配送連携、商品管理、返品、公開・デプロイ、
複数サーバープロセス、電源断時fsync保証は対象外。商用サイトの完成要件を満たすという主張はしない。

## 教材の複合ルール

商品はBOOK「設計の本」3200円・初期在庫8、MUG「マグカップ」1800円・在庫6、
CABLE「USBケーブル」1200円・在庫10。各行quantityは1〜20の整数、SKU重複は拒否する。
価格は税込JPY整数。subtotalはprice×quantityの合計。
subtotalが10000円以上ならbulkDiscount=floor(subtotal/10)、それ以外は0。
couponは空文字またはSAVE500。SAVE500は数量割引後が5000円以上の場合だけ500円引き。
送料は両割引後の商品額が8000円以上なら0、それ以外は600円。
total=subtotal-bulkDiscount-couponDiscount+shipping。
例: BOOK×2+MUG×2は10000→数量割引1000→coupon500→8500、送料無料でtotal8500。
例: BOOK×2+MUG×1は8200。couponなしtotal8200、SAVE500だと7700+送料600=8300。
この「クーポンで送料境界を下回り総額が増える」挙動も意図した教材ルールとして画面に明示する。

## 受入条件とREQ/TEST対応

| ID | 観測可能な受入条件・負のケース | 根拠 |
|---|---|---|
| REQ-SHOP-001 | GET /api/productsは商品・税込価格・現時点の在庫を返す。注文成功後だけ在庫が減る。 | TEST-SHOP-ORDER、TEST-HTTP-FLOW、ブラウザ正常フロー |
| REQ-SHOP-002 | カートは既知SKU、重複なし、1〜20の整数qty。空・未知SKU・小数・非数・未知couponは400。在庫不足は409。見積りは在庫を予約しない。 | TEST-PRICE-INVALID、TEST-SHOP-ATOMIC、TEST-HTTP-CONCURRENT |
| REQ-SHOP-003 | 数量割引、couponの適用順と境界を上記どおり計算し、明細と各割引を返す。 | TEST-PRICE-COMPOSITE、TEST-PRICE-BOUNDARY |
| REQ-SHOP-004 | 送料は割引後の商品額で判定する。8200円のcouponあり/なしの逆転も表示する。 | TEST-PRICE-SHIPPING、ブラウザ見積り |
| REQ-SHOP-005 | 注文時に現在の全行在庫を再検査し、全減算+注文保存が一つの処理となる。後続SKU不足でも先行SKUを減らさず、競合注文で在庫を負にしない。 | TEST-SHOP-ATOMIC、TEST-HTTP-CONCURRENT |
| REQ-SHOP-006 | Idempotency-Keyは8〜80文字の英数/_/-。同key・同正規化cartは保存済み注文を再返却し再減算しない。異cartは409。新注文201、再送200。再起動後も有効。 | TEST-SHOP-IDEMPOTENCY、TEST-SHOP-ORDER、TEST-HTTP-FLOW |
| REQ-SHOP-007 | JSON保存は同ディレクトリの一意tempへ書いてrenameし、保存成功後だけメモリ状態を置換する。書込失敗は明示しメモリを変えない。不正JSON/schema/注文と在庫の不整合は起動時拒否しresetしない。 | TEST-SHOP-IO、TEST-SHOP-CORRUPT、TEST-SHOP-ORDER |
| REQ-SHOP-008 | GET products、POST quote/orders、静的UIを提供。JSON不正400、Content-Type不正415、16KiB超413、未知route404。エラーは{error:string}、内部I/O失敗はserverへ原因を記録しHTTP500。 | TEST-HTTP-FLOW、TEST-HTTP-ERRORS |
| REQ-SHOP-009 | ブラウザで数量入力→カート→coupon→見積り→注文と明細・在庫を確認できる。失敗はalertで原因を表示しcartを保全。同cartの通信再試行では同keyを保持する。 | ブラウザRed/正常/在庫不足フロー、server側冪等性テスト |

## 設計判断

AI承認: frameworkを使わないNode.js HTTPとES modules、標準node:test、素のHTML/CSS/JSを使う。
料金はpureな正規化・計算へ分離し、shopは在庫・保存・冪等性、serverはHTTP境界、UIは操作と表示に限定する。
DBは商用の複数writerに向くが、今回の単一processにはJSONと同期transactionが最小で十分。
並列HTTP本文読込の後、checkoutの同期区間内で検査→candidate→temp/rename→メモリ置換を行う。
別processが同じファイルを書くこと、ネットワーク共有FS、fsyncによる電源断耐性は保証しない。
注文履歴のcart・計算結果・在庫差分を起動時に照合し、手動の不整合な編集を黙って採用しない。
画面のボタン無効化だけで二重注文を防がず、server側でkeyを永続化する。
注文後に応答が失われても同key再送で保存済み結果を得る。キー保持は同ページ内のみで、リロード後のclient再試行復元は対象外。

## 増分・完了条件・未知

A: 料金の4件、runnable stubのassertion Red→同じGreen。
B: 注文・永続化・原子性・冪等性・I/O・破損の5件追加、計9件でRed→Green。
C: HTTPの3件追加、計12件でRed→Green。UIは実HTTPのplaceholderからブラウザで不足を観測して実装する。
限定refactor後の12件回帰、別の実HTTP receipt、Orcaブラウザの正常/負フロー、現在入力、制限を記録してDone。
必要な実演source・tests・UIはcompanionへ提供し、読者が同じrunnerで再現する。
破壊的復旧、商用承認、他OS・性能・独立レビューは未実施として残す。業務判断の未解決はない（AI教材仕様）。
