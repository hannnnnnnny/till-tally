import type { Language } from './index';
type Translation = Record<Exclude<Language, 'en'>, string>;
// English source text is the key and fallback. Keep translations together for review.
export const messages = new Map<string, Translation>([
  ['Language', { 'zh-CN': '语言', ko: '언어', ja: '言語' }],
  ['Settings', { 'zh-CN': '设置', ko: '설정', ja: '設定' }],
  [
    'Check business totals',
    { 'zh-CN': '核对全店合计', ko: '매장 합계 확인', ja: '店舗合計を確認' },
  ],
  [
    'Gross profit across all four SKUs ·',
    {
      'zh-CN': '四个 SKU 的毛利额合计 ·',
      ko: 'SKU 4개의 총매출이익 ·',
      ja: '全4 SKUの粗利益合計 ·',
    },
  ],
  [
    'Sales use later minus earlier. Refunds and net costs use earlier minus later because they reduce profit.',
    {
      'zh-CN': '销售额用后期减前期。退款和净成本会减少毛利，因此用前期减后期。',
      ko: '매출은 후주에서 전주를 뺍니다. 환불과 순원가는 이익을 줄이므로 전주에서 후주를 뺍니다.',
      ja: '売上は後の週から前の週を引きます。返金と純売上原価は利益を減らすため、前の週から後の週を引きます。',
    },
  ],
  [
    'Copy weekly summary',
    { 'zh-CN': '复制周报摘要', ko: '주간 요약 복사', ja: '週間概要をコピー' },
  ],
  ['Copy', { 'zh-CN': '复制', ko: '복사', ja: 'コピー' }],
  [
    'Weekly summary copied.',
    {
      'zh-CN': '已复制周报摘要。',
      ko: '주간 요약을 복사했습니다.',
      ja: '週間概要をコピーしました。',
    },
  ],
  [
    'Clipboard unavailable. Select and copy the summary below.',
    {
      'zh-CN': '无法访问剪贴板。请选中下方摘要并复制。',
      ko: '클립보드를 사용할 수 없습니다. 아래 요약을 선택해 복사하세요.',
      ja: 'クリップボードを使えません。下の概要を選択してコピーしてください。',
    },
  ],
  ['Weekly summary', { 'zh-CN': '周报摘要', ko: '주간 요약', ja: '週間概要' }],
  ['· Totals for all', { 'zh-CN': '· 合计行数', ko: '· 합계 대상', ja: '· 集計対象' }],
  [
    'rows changed · Saved → proposed (USD)',
    {
      'zh-CN': '行有变更 · 已保存 → 拟更新 (USD)',
      ko: '행 변경 · 저장값 → 변경안 (USD)',
      ja: '行変更 · 保存値 → 変更案 (USD)',
    },
  ],
  ['Net sales', { 'zh-CN': '净销售额', ko: '순매출액', ja: '純売上高' }],
  ['Gross profit', { 'zh-CN': '毛利额', ko: '매출총이익', ja: '粗利益' }],
  [
    'Missing net costs prevent a profit comparison.',
    {
      'zh-CN': '缺少净成本，无法比较毛利额。',
      ko: '순원가가 없어 이익을 비교할 수 없습니다.',
      ja: '純売上原価が不明のため粗利益を比較できません。',
    },
  ],
  [
    'Check changed product totals',
    { 'zh-CN': '核对有变动的商品合计', ko: '변경된 상품 합계 확인', ja: '変更商品の合計を確認' },
  ],
  ['· row', { 'zh-CN': '· 行号', ko: '· 행 번호', ja: '· 行番号' }],
  [
    ': no matched source row.',
    {
      'zh-CN': '：无匹配的来源行。',
      ko: '일치하는 원본 행이 없습니다.',
      ja: 'に一致する元データがありません。',
    },
  ],
  [
    'Matched weekly CSV row',
    {
      'zh-CN': '匹配的每周 CSV 行号',
      ko: '일치하는 주간 CSV 행 번호',
      ja: '一致した週次CSVの行番号',
    },
  ],
  ['· SKU', { 'zh-CN': '· SKU', ko: '· SKU', ja: '· SKU' }],
  ['Units shipped', { 'zh-CN': '发货量', ko: '출고 수량', ja: '出荷数' }],
  ['Units returned', { 'zh-CN': '退货量', ko: '반품 수량', ja: '返品数' }],
  [
    'Discounted sales (USD)',
    { 'zh-CN': '折后销售额 (USD)', ko: '할인 후 매출 (USD)', ja: '値引後売上高 (USD)' },
  ],
  ['Refunds (USD)', { 'zh-CN': '退款额 (USD)', ko: '환불액 (USD)', ja: '返金額 (USD)' }],
  [
    'Net COGS (USD)',
    { 'zh-CN': '净销货成本 (USD)', ko: '순매출원가 (USD)', ja: '純売上原価 (USD)' },
  ],
  [
    'Measured stock (units)',
    { 'zh-CN': '实盘库存（件）', ko: '실사 재고(개)', ja: '実棚数量（点）' },
  ],
  ['Inventory snapshot', { 'zh-CN': '库存快照', ko: '재고 스냅샷', ja: '在庫スナップショット' }],
  [
    'Supplier lead (days)',
    { 'zh-CN': '供应商交货期（天）', ko: '공급사 납기(일)', ja: '仕入先の納期（日）' },
  ],
  ['Missing', { 'zh-CN': '缺失', ko: '누락', ja: '未入力' }],
  ['Rule version', { 'zh-CN': '规则版本', ko: '규칙 버전', ja: 'ルールのバージョン' }],
  [
    '. Compare seven-day UTC periods ending',
    {
      'zh-CN': '。比较以下日期结束的两个七天周期（UTC）',
      ko: '. UTC 기준 7일간의 실적 비교 · 종료일',
      ja: '。UTC基準で各7日間を比較 · 終了日',
    },
  ],
  ['Unavailable', { 'zh-CN': '暂无数据', ko: '산출 불가', ja: '算出不可' }],
  ['Estimated gap ·', { 'zh-CN': '预计缺口 ·', ko: '예상 부족분 ·', ja: '推定不足分 ·' }],
  ['. Units =', { 'zh-CN': '。件数 =', ko: '. 수량 =', ja: '。数量 =' }],
  ['shipped ÷ 7 ×', { 'zh-CN': '件发货 ÷ 7 ×', ko: '개 출고 ÷ 7 ×', ja: '点出荷 ÷ 7 ×' }],
  ['lead days −', { 'zh-CN': '天交货期 −', ko: '일 납기 −', ja: '日納期 −' }],
  [
    'on hand. Incoming stock excluded. This is not an order quantity.',
    {
      'zh-CN': '件现货。不计在途库存，不能用作订货量。',
      ko: '개 보유 재고. 입고 예정분은 제외하며 발주 수량이 아닙니다.',
      ja: '点の手持在庫。入荷予定分は含まず、発注数量を示すものではありません。',
    },
  ],
  ['Stock cover', { 'zh-CN': '库存可用天数', ko: '재고 소진 예상 일수', ja: '在庫日数' }],
  [
    'Compare the dated count with delivery records for',
    {
      'zh-CN': '核对当天盘点与送货记录，日期',
      ko: '실사 수량과 배송 기록 대조 · 기준일',
      ja: '棚卸数と納品記録を照合 · 対象日',
    },
  ],
  [
    'Cover assumes the viewed week’s shipping rate continues.',
    {
      'zh-CN': '可用天数按所选周的发货速度持续不变估算。',
      ko: '선택한 주의 출고 속도가 유지된다고 가정합니다.',
      ja: '選択した週の出荷ペースが続くと仮定しています。',
    },
  ],
  ['Viewed week', { 'zh-CN': '所选周', ko: '선택한 주', ja: '選択週' }],
  ['Current week', { 'zh-CN': '本周', ko: '이번 주', ja: '今週' }],
  ['Prior week', { 'zh-CN': '上周', ko: '전주', ja: '前週' }],
  ['Stock risk', { 'zh-CN': '缺货风险', ko: '품절 위험', ja: '欠品リスク' }],
  ['Warning', { 'zh-CN': '预警', ko: '주의', ja: '警告' }],
  ['Data gap', { 'zh-CN': '数据缺口', ko: '데이터 부족', ja: 'データ不足' }],
  ['Normal', { 'zh-CN': '正常', ko: '정상', ja: '正常' }],
  ['Returns spike', { 'zh-CN': '退货率激增', ko: '반품률 급등', ja: '返品率の急上昇' }],
  ['Return rate', { 'zh-CN': '退货率', ko: '반품률', ja: '返品率' }],
  ['Gross margin decline', { 'zh-CN': '毛利率下降', ko: '매출총이익률 하락', ja: '粗利率の低下' }],
  ['Gross margin', { 'zh-CN': '毛利率', ko: '매출총이익률', ja: '粗利率' }],
  ['est. cover /', { 'zh-CN': '预计可用 /', ko: '예상 소진 기간 /', ja: '在庫見込み /' }],
  ['Warnings', { 'zh-CN': '预警', ko: '주의', ja: '警告' }],
  ['Data gaps', { 'zh-CN': '数据缺口', ko: '데이터 부족', ja: 'データ不足' }],
  [
    'Prioritized exceptions',
    { 'zh-CN': '按优先级排序的异常', ko: '우선순위별 이상 항목', ja: '優先度順の異常項目' },
  ],
  ['Exceptions', { 'zh-CN': '异常', ko: '이상 항목', ja: '異常項目' }],
  [
    'No weekly observations available.',
    {
      'zh-CN': '暂无每周观测数据。',
      ko: '주간 관측값이 없습니다.',
      ja: '週次データがありません。',
    },
  ],
  ['Week ending', { 'zh-CN': '周截止日', ko: '주 종료일', ja: '週末日' }],
  [
    '· No alerts or data gaps among assessed products.',
    {
      'zh-CN': '· 已评估商品无预警或数据缺口。',
      ko: '· 평가 상품에 경고나 누락이 없습니다.',
      ja: '· 評価対象に警告やデータ不足はありません。',
    },
  ],
  [
    'By top priority ·',
    { 'zh-CN': '按最高优先级 ·', ko: '최고 우선순위 기준 ·', ja: '最優先項目別 ·' },
  ],
  ['Also ·', { 'zh-CN': '另有 ·', ko: '추가 ·', ja: 'その他 ·' }],
  ['Back to weekly brief', { 'zh-CN': '返回周报', ko: '주간 보고서로 돌아가기', ja: '週報に戻る' }],
  [
    'Unable to read CSV.',
    { 'zh-CN': '无法读取 CSV。', ko: 'CSV를 읽을 수 없습니다.', ja: 'CSVを読み込めません。' },
  ],
  [
    'Unable to preview counts.',
    {
      'zh-CN': '无法预览盘点数。',
      ko: '실사 수량을 미리 볼 수 없습니다.',
      ja: '棚卸数をプレビューできません。',
    },
  ],
  [
    'Shopify inventory preview',
    { 'zh-CN': 'Shopify 库存预览', ko: 'Shopify 재고 미리보기', ja: 'Shopify在庫プレビュー' },
  ],
  [
    'Compare counted stock with units available to sell at one location. Use the sample or choose a synthetic Shopify All states CSV. This preview stays in this tab.',
    {
      'zh-CN':
        '对比同一地点的实盘库存与可售数量。可用示例或模拟的 Shopify All states CSV。预览仅保留在此标签页。',
      ko: '한 지점의 실사 재고와 판매 가능 수량을 비교합니다. 샘플 또는 가상의 Shopify All states CSV를 사용하세요. 미리보기는 이 탭에서만 유지됩니다.',
      ja: '1拠点の棚卸数と販売可能数を比較します。サンプルか架空のShopify All states CSVを使ってください。プレビューはこのタブ内のみ有効です。',
    },
  ],
  [
    'Use sample inventory',
    { 'zh-CN': '使用示例库存', ko: '샘플 재고 사용', ja: 'サンプル在庫を使用' },
  ],
  [
    'Synthetic All states CSV',
    { 'zh-CN': '模拟 All states CSV', ko: '가상 All states CSV', ja: '架空のAll states CSV' },
  ],
  ['Inventory location', { 'zh-CN': '库存地点', ko: '재고 위치', ja: '在庫拠点' }],
  ['Choose a location', { 'zh-CN': '选择地点', ko: '지점 선택', ja: '拠点を選択' }],
  ['Stock-count date', { 'zh-CN': '盘点日期', ko: '실사일', ja: '棚卸日' }],
  ['Preview counts', { 'zh-CN': '预览盘点数', ko: '실사 수량 미리보기', ja: '棚卸数を確認' }],
  ['On hand (current)', { 'zh-CN': '当前现货', ko: '현재 보유 재고', ja: '現在の手持在庫' }],
  ['Available to sell', { 'zh-CN': '可售数量', ko: '판매 가능 수량', ja: '販売可能数' }],
  ['Download', { 'zh-CN': '下载', ko: '다운로드', ja: 'ダウンロード' }],
  ['missing sample', { 'zh-CN': '条缺失的示例', ko: '건의 누락 샘플', ja: '件の不足サンプル' }],
  [
    'Consecutive sample dates ·',
    { 'zh-CN': '连续示例日期 ·', ko: '연속 샘플 날짜 ·', ja: '連続するサンプル日付 ·' },
  ],
  ['All', { 'zh-CN': '全部', ko: '전체', ja: '全' }],
  ['SKUs ·', { 'zh-CN': '个 SKU ·', ko: '개 SKU ·', ja: ' SKU ·' }],
  [
    'loaded sample dates',
    { 'zh-CN': '个示例日期已载入', ko: '개 샘플 날짜 로드됨', ja: '日分のサンプル読み込み済み' },
  ],
  ['Partial ·', { 'zh-CN': '部分 ·', ko: '일부 ·', ja: '一部 ·' }],
  ['· Missing', { 'zh-CN': '· 缺失', ko: '· 누락', ja: '· 不足' }],
  [
    'All bundled dates loaded through July 5.',
    {
      'zh-CN': '截至 7 月 5 日的示例已全部载入。',
      ko: '7월 5일까지의 샘플을 모두 불러왔습니다.',
      ja: '7月5日までのサンプルをすべて読み込みました。',
    },
  ],
  [
    'Add only missing rows to complete coverage.',
    {
      'zh-CN': '只需补齐缺失行。',
      ko: '누락된 행만 추가하세요.',
      ja: '不足行のみ追加してください。',
    },
  ],
  [
    'Reset to start again.',
    {
      'zh-CN': '重置后可重新开始。',
      ko: '초기화하면 다시 시작할 수 있습니다.',
      ja: 'リセットすると最初からやり直せます。',
    },
  ],
  [
    'synthetic week ·',
    { 'zh-CN': '模拟周数据 ·', ko: '가상 주간 데이터 ·', ja: '架空の週次データ ·' },
  ],
  ['Close', { 'zh-CN': '关闭', ko: '닫기', ja: '閉じる' }],
  ['Open', { 'zh-CN': '打开', ko: '열기', ja: '開く' }],
  ['gross profit evidence', { 'zh-CN': '毛利额依据', ko: '매출총이익 근거', ja: '粗利益の根拠' }],
  ['Profit evidence', { 'zh-CN': '毛利依据', ko: '이익 근거', ja: '利益の根拠' }],
  ['profit evidence', { 'zh-CN': '毛利依据', ko: '이익 근거', ja: '利益の根拠' }],
  [
    '· Gross profit change',
    { 'zh-CN': '· 毛利额变化', ko: '· 매출총이익 변동', ja: '· 粗利益の変化' },
  ],
  [
    'Joint largest profit drop while net sales rose.',
    {
      'zh-CN': '净销售额上升，毛利降幅并列最大。',
      ko: '순매출 증가, 이익 감소액 공동 1위.',
      ja: '純売上増加時の粗利益減少額が同率最大。',
    },
  ],
  [
    'Selected for a returns or margin warning among equal losses.',
    {
      'zh-CN': '降幅相同，因退货率或毛利率预警而选中。',
      ko: '감소액이 같아 반품률 또는 이익률 경고가 있는 상품을 선택했습니다.',
      ja: '減少額が同じ商品のうち返品率か粗利率に警告がある商品を選択しました。',
    },
  ],
  [
    'Largest product loss during a week of higher sales and lower profit.',
    {
      'zh-CN': '销售额上升、毛利下降当周，毛利减少最多的商品。',
      ko: '매출이 늘고 이익이 줄어든 주에 이익 감소액이 가장 큰 상품입니다.',
      ja: '増収減益の週に粗利益の減少額が最大の商品です。',
    },
  ],
  [
    'Largest profit drop among products with a returns or margin warning.',
    {
      'zh-CN': '退货率或毛利率预警商品中毛利降幅最大。',
      ko: '반품률 또는 이익률 경고 상품 중 이익 감소액이 가장 큽니다.',
      ja: '返品率か粗利率に警告がある商品の中で粗利益の減少額が最大です。',
    },
  ],
  ['Compared weeks', { 'zh-CN': '对比周', ko: '비교 주간', ja: '比較対象週' }],
  ['CSV row', { 'zh-CN': 'CSV 行号', ko: 'CSV 행 번호', ja: 'CSV行番号' }],
  [
    'Signed product contributions',
    {
      'zh-CN': '商品贡献（含正负号）',
      ko: '상품별 기여액(부호 포함)',
      ja: '商品別寄与額（符号付き）',
    },
  ],
  ['Declines and offsets', { 'zh-CN': '下降与抵消', ko: '감소 및 상쇄', ja: '減少と相殺' }],
  ['Profit contributions', { 'zh-CN': '毛利贡献', ko: '이익 기여액', ja: '利益寄与額' }],
  ['Total change', { 'zh-CN': '总变化', ko: '총변동', ja: '変化合計' }],
  ['Discounted sales', { 'zh-CN': '折后销售额', ko: '할인 후 매출', ja: '値引後売上高' }],
  ['Refunds', { 'zh-CN': '退款额', ko: '환불액', ja: '返金額' }],
  ['Net cost of goods', { 'zh-CN': '净销货成本', ko: '순매출원가', ja: '純売上原価' }],
  ['Back to', { 'zh-CN': '返回', ko: '돌아가기', ja: '戻る' }],
  [
    '· Gross profit by week',
    { 'zh-CN': '· 每周毛利额', ko: '· 주별 매출총이익', ja: '· 週別粗利益' },
  ],
  ['Change', { 'zh-CN': '变化', ko: '변동', ja: '変化' }],
  ['gross profit history', { 'zh-CN': '毛利额历史', ko: '매출총이익 추이', ja: '粗利益の推移' }],
  ['Starting week', { 'zh-CN': '起始周', ko: '시작 주', ja: '開始週' }],
  ['Change from prior week', { 'zh-CN': '较上周变化', ko: '전주 대비 변동', ja: '前週比' }],
  [
    'gross profit by week in USD:',
    { 'zh-CN': '每周毛利额 (USD)', ko: '주별 매출총이익 (USD)', ja: '週別粗利益 (USD)' },
  ],
  [
    'Profit & margin method',
    {
      'zh-CN': '毛利额与毛利率算法',
      ko: '매출총이익과 이익률 계산법',
      ja: '粗利益と粗利率の計算方法',
    },
  ],
  [
    'Net sales = discounted sales minus merchandise refunds recorded this week. Refunds may relate to older sales. Gross profit = net sales minus net COGS, including cost reversals. Gross margin = gross profit ÷ positive net sales.',
    {
      'zh-CN':
        '净销售额 = 折后销售额减去本周入账的商品退款。退款可能对应早期销售。毛利额 = 净销售额减去含成本冲回的净销货成本。毛利率 = 毛利额 ÷ 正的净销售额。',
      ko: '순매출액은 할인 후 매출에서 이번 주에 기록한 상품 환불액을 뺀 값입니다. 과거 판매분 환불도 포함될 수 있습니다. 매출총이익은 순매출에서 원가 환입을 반영한 순매출원가를 뺀 값입니다. 이익률은 매출총이익을 양수인 순매출로 나눕니다.',
      ja: '純売上高は値引後売上高から今週計上した商品返金額を引いた値です。過去の売上分の返金もあり得ます。粗利益は純売上高から原価の戻入を反映した純売上原価を引いた値です。粗利率は粗利益を正の純売上高で割った値です。',
    },
  ],
  [
    'Tax and shipping are excluded. Fees and operating expenses are unavailable. These changes describe the arithmetic only. They cannot establish a cause or net profit.',
    {
      'zh-CN': '不含税费和运费。无手续费和运营费用数据。变动仅反映算术关系，无法确定原因或净利润。',
      ko: '세금과 배송비는 제외하며 수수료와 운영비 자료는 없습니다. 산술적 변동만 나타내며 원인이나 순이익을 알 수 없습니다.',
      ja: '税と送料は除外し、手数料や経費のデータはありません。数値の変化だけでは原因や純利益は判断できません。',
    },
  ],
  [
    'Gross profit / net sales',
    { 'zh-CN': '毛利额 / 净销售额', ko: '매출총이익 / 순매출액', ja: '粗利益 / 純売上高' },
  ],
  [
    'Recorded returns / shipped',
    {
      'zh-CN': '已记录退货量 / 发货量',
      ko: '기록된 반품 수량 / 출고 수량',
      ja: '計上返品数 / 出荷数',
    },
  ],
  [
    'Change in percentage points',
    { 'zh-CN': '变化（百分点）', ko: '변동(%p)', ja: '変化（ポイント）' },
  ],
  [
    'Returns count when recorded. They can come from earlier shipments, so the rate can exceed 100%.',
    {
      'zh-CN': '退货按记录时间计入，可能来自早期发货，因此退货率可能超过 100%。',
      ko: '반품은 기록 시점에 집계하며 이전 출고분이 포함되면 반품률이 100%를 넘을 수 있습니다.',
      ja: '返品は記録時点で集計します。過去の出荷分を含むため返品率が100%を超える場合があります。',
    },
  ],
  [
    'Session correction + import',
    { 'zh-CN': '本次更正和导入', ko: '이번 세션 수정 및 가져오기', ja: '今回の修正と取込' },
  ],
  ['Loaded weeks (', { 'zh-CN': '已载入周数（', ko: '불러온 주(', ja: '読み込んだ週（' }],
  [') · sources', { 'zh-CN': '）· 来源', ko: ') · 출처', ja: '）· 出典' }],
  ['Latest ·', { 'zh-CN': '最新 ·', ko: '최신 ·', ja: '最新 ·' }],
  ['Viewed', { 'zh-CN': '所选', ko: '선택', ja: '選択' }],
  ['Latest', { 'zh-CN': '最新', ko: '최신', ja: '最新' }],
  ['Cost missing', { 'zh-CN': '缺少成本', ko: '원가 누락', ja: '原価未入力' }],
  [
    'Review delivery records',
    { 'zh-CN': '核查送货记录', ko: '배송 기록 확인', ja: '納品記録を確認' },
  ],
  [
    'Check the next delivery date',
    { 'zh-CN': '确认下次送货日期', ko: '다음 배송일 확인', ja: '次回納品日を確認' },
  ],
  ['est. cover', { 'zh-CN': '预计可用', ko: '예상 소진 기간', ja: '在庫見込み' }],
  ['lead time', { 'zh-CN': '交货期', ko: '납기', ja: '納期' }],
  ['Est.', { 'zh-CN': '预计', ko: '예상', ja: '推定' }],
  ['at this rate', { 'zh-CN': '按此速度', ko: '현재 속도 기준', ja: 'このペースの場合' }],
  ['Stock evidence for', { 'zh-CN': '库存依据', ko: '재고 근거', ja: '在庫の根拠' }],
  ['Stock evidence', { 'zh-CN': '库存依据', ko: '재고 근거', ja: '在庫の根拠' }],
  ['Business follow-up', { 'zh-CN': '全店跟进', ko: '매장 후속 조치', ja: '店舗の確認事項' }],
  [
    'Weekly Business Brief',
    { 'zh-CN': '每周经营简报', ko: '주간 경영 보고서', ja: '週間経営レポート' },
  ],
  ['Weekly brief', { 'zh-CN': '经营周报', ko: '주간 보고서', ja: '週報' }],
  ['Viewing', { 'zh-CN': '正在查看', ko: '조회 중', ja: '表示中' }],
  ['· Latest loaded', { 'zh-CN': '· 最新载入', ko: '· 최근 로드', ja: '· 最新読込' }],
  ['· USD / UTC', { 'zh-CN': '· USD / UTC', ko: '· USD / UTC', ja: '· USD / UTC' }],
  ['Comparison limits', { 'zh-CN': '对比限制', ko: '비교 제한', ja: '比較上の制約' }],
  [
    'Check net COGS in these CSV rows',
    {
      'zh-CN': '核对以下 CSV 行的净销货成本',
      ko: '다음 CSV 행의 순매출원가 확인',
      ja: '次のCSV行の純売上原価を確認',
    },
  ],
  ['Earlier', { 'zh-CN': '较早', ko: '이전', ja: '前期' }],
  ['Matched SKUs only', { 'zh-CN': '仅匹配 SKU', ko: '일치하는 SKU만', ja: '一致するSKUのみ' }],
  ['Viewed week totals', { 'zh-CN': '所选周合计', ko: '선택 주 합계', ja: '選択週の合計' }],
  ['Reported week', { 'zh-CN': '已上报周', ko: '보고 주간', ja: '報告週' }],
  [
    'Provisional · Refunds may relate to earlier sales.',
    {
      'zh-CN': '初步结果 · 退款可能对应早期销售。',
      ko: '잠정치 · 이전 판매분 환불이 포함될 수 있습니다.',
      ja: '暫定値 · 過去の売上分の返金を含む場合があります。',
    },
  ],
  ['Check first', { 'zh-CN': '优先核对', ko: '우선 확인', ja: '優先確認' }],
  ['Check stock records', { 'zh-CN': '核对库存记录', ko: '재고 기록 확인', ja: '在庫記録を確認' }],
  ['Product follow-up', { 'zh-CN': '商品跟进', ko: '상품 후속 조치', ja: '商品の確認事項' }],
  ['Contribution to profit', { 'zh-CN': '毛利贡献', ko: '이익 기여액', ja: '利益寄与額' }],
  ['(each)', { 'zh-CN': '（每项）', ko: '(각각)', ja: '（各項目）' }],
  ['Gross profit change', { 'zh-CN': '毛利额变化', ko: '매출총이익 변동', ja: '粗利益の変化' }],
  [
    'Same profit drop as',
    { 'zh-CN': '毛利降幅相同', ko: '동일한 이익 감소액', ja: '粗利益減少額が同じ商品' },
  ],
  [
    'Other stock risks',
    { 'zh-CN': '其他缺货风险', ko: '기타 품절 위험', ja: 'その他の欠品リスク' },
  ],
  ['more stock', { 'zh-CN': '项其他库存', ko: '건의 추가 재고', ja: '件の追加在庫' }],
  [
    'Check recorded returns ·',
    { 'zh-CN': '核对退货记录 ·', ko: '반품 기록 확인 ·', ja: '返品記録を確認 ·' },
  ],
  [
    'Business follow-up ·',
    { 'zh-CN': '全店跟进 ·', ko: '매장 후속 조치 ·', ja: '店舗の確認事項 ·' },
  ],
  [
    'Compare SKUs and check the calculation',
    { 'zh-CN': '对比 SKU 并核对计算', ko: 'SKU 비교 및 계산 확인', ja: 'SKUを比較して計算を確認' },
  ],
  ['· Gross profit', { 'zh-CN': '· 毛利额', ko: '· 매출총이익', ja: '· 粗利益' }],
  [
    'Weekly CSV rows, earlier → later. Ranked by',
    {
      'zh-CN': '每周 CSV 行，较早 → 较晚。按',
      ko: '주간 CSV 행, 이전 → 이후. 정렬 기준',
      ja: '週次CSV行、前期 → 後期。並べ替え項目',
    },
  ],
  ['net sales', { 'zh-CN': '净销售额', ko: '순매출액', ja: '純売上高' }],
  ['gross profit', { 'zh-CN': '毛利额', ko: '매출총이익', ja: '粗利益' }],
  [
    'change, lowest first.',
    { 'zh-CN': '变化从低到高。', ko: '변동 오름차순.', ja: 'の変化が小さい順。' },
  ],
  ['Net sales Δ', { 'zh-CN': '净销售额 Δ', ko: '순매출액 Δ', ja: '純売上高 Δ' }],
  ['Gross profit Δ', { 'zh-CN': '毛利额 Δ', ko: '매출총이익 Δ', ja: '粗利益 Δ' }],
  ['weekly comparison', { 'zh-CN': '每周对比', ko: '주간 비교', ja: '週間比較' }],
  [
    'Gross profit contributions ·',
    { 'zh-CN': '毛利贡献 ·', ko: '매출총이익 기여액 ·', ja: '粗利益寄与額 ·' },
  ],
  ['Rows', { 'zh-CN': '行', ko: '행', ja: '行' }],
  ['· Discounted sales', { 'zh-CN': '· 折后销售额', ko: '· 할인 후 매출', ja: '· 値引後売上高' }],
  ['· Refunds', { 'zh-CN': '· 退款额', ko: '· 환불액', ja: '· 返金額' }],
  ['· Net cost of goods', { 'zh-CN': '· 净销货成本', ko: '· 순매출원가', ja: '· 純売上原価' }],
  [
    'Playbook v2 reviews gross profit declines of at least $1 and 10% of absolute prior gross profit. With higher net sales, check the largest product loss. Otherwise, check business totals. From zero profit, only the dollar threshold applies. A full comparison requires all four SKUs and both weeks of costs.',
    {
      'zh-CN':
        '规则 v2 复核毛利额降幅至少为 1 美元且达到上周毛利额绝对值 10% 的情况。净销售额上升时核查毛利降幅最大的商品，否则核查全店合计。上周毛利为零时只用金额门槛。完整对比需要全部四个 SKU 和两周成本。',
      ko: '규칙 v2는 이익 감소액이 1달러 이상이면서 전주 이익 절댓값의 10% 이상일 때 검토합니다. 순매출이 늘면 이익이 가장 많이 줄어든 상품을, 아니면 매장 합계를 확인합니다. 전주 이익이 0이면 금액 기준만 적용합니다. 전체 비교에는 SKU 4개와 두 주의 원가가 필요합니다.',
      ja: 'ルールv2では粗利益の減少額が1ドル以上かつ前週の粗利益の絶対値の10%以上の場合に確認します。純売上が増えた場合は利益減少額が最大の商品、それ以外は店舗合計を確認します。前週の利益がゼロなら金額基準のみ適用します。完全な比較には全4 SKUと両週の原価が必要です。',
    },
  ],
  [
    'Sample data unavailable.',
    {
      'zh-CN': '示例数据不可用。',
      ko: '샘플 데이터가 없습니다.',
      ja: 'サンプルを利用できません。',
    },
  ],
  ['Starting sample', { 'zh-CN': '初始示例', ko: '초기 샘플', ja: '初期サンプル' }],
  [
    'Unable to read this CSV.',
    {
      'zh-CN': '无法读取此 CSV。',
      ko: '이 CSV를 읽을 수 없습니다.',
      ja: 'このCSVを読み込めません。',
    },
  ],
  ['Not imported.', { 'zh-CN': '未导入。', ko: '가져오지 못했습니다.', ja: '未取込です。' }],
  [
    'Weekly history is unchanged. Choose the corrected file again.',
    {
      'zh-CN': '历史周数据未变。请重新选择更正文件。',
      ko: '주간 기록은 그대로입니다. 수정 파일을 다시 선택하세요.',
      ja: '週次履歴に変更はありません。修正ファイルを選び直してください。',
    },
  ],
  [
    'Invalid text encoding. Export the weekly CSV as UTF-8.',
    {
      'zh-CN': '编码无效。请导出 UTF-8 编码的每周 CSV。',
      ko: '인코딩 오류입니다. 주간 CSV를 UTF-8로 내보내세요.',
      ja: '文字コードが無効です。週次CSVをUTF-8で出力してください。',
    },
  ],
  ['Duplicate week', { 'zh-CN': '重复周', ko: '중복 주간', ja: '重複週' }],
  ['. All', { 'zh-CN': '。全部', ko: '. 전체', ja: '。全' }],
  [
    'rows match the saved values. Nothing changed.',
    {
      'zh-CN': '行与保存值一致，未做更改。',
      ko: '행이 저장값과 같아 변경되지 않았습니다.',
      ja: '行が保存値と同じため変更はありません。',
    },
  ],
  ['Imported', { 'zh-CN': '已导入', ko: '가져옴', ja: '取込済み' }],
  ['Demo', { 'zh-CN': '演示', ko: '데모', ja: 'デモ' }],
  [
    'Review week ending',
    { 'zh-CN': '查看周截止日', ko: '검토할 주 종료일', ja: '確認する週の終了日' },
  ],
  ['View', { 'zh-CN': '查看', ko: '조회', ja: '表示' }],
  ['Import CSV', { 'zh-CN': '导入 CSV', ko: 'CSV 가져오기', ja: 'CSV取込' }],
  ['Import', { 'zh-CN': '导入', ko: '가져오기', ja: '取込' }],
  [
    'Sample weeks unavailable. Nothing loaded.',
    {
      'zh-CN': '示例周不可用，未载入任何数据。',
      ko: '샘플 주간을 불러오지 못했습니다. 로드된 데이터가 없습니다.',
      ja: 'サンプル週を利用できず、データは読み込まれていません。',
    },
  ],
  [
    'Loading sample weeks…',
    { 'zh-CN': '正在载入示例周…', ko: '샘플 주간 로드 중…', ja: 'サンプル週を読込中…' },
  ],
  [
    'Retry sample weeks',
    { 'zh-CN': '重新载入示例周', ko: '샘플 주간 다시 로드', ja: 'サンプル週を再読込' },
  ],
  [
    'Import a weekly CSV',
    { 'zh-CN': '导入每周 CSV', ko: '주간 CSV 가져오기', ja: '週次CSVの取込' },
  ],
  [
    'matched weekly rows',
    { 'zh-CN': '行每周数据已匹配', ko: '개 주간 행 일치', ja: '行の週次データが一致' },
  ],
  [
    'Synthetic demo · USD amounts and UTC weeks only. Use the samples. Reload clears imports.',
    {
      'zh-CN': '模拟演示 · 仅支持美元金额和 UTC 周。请使用示例。刷新将清除导入。',
      ko: '가상 데모 · USD 금액과 UTC 주간만 지원합니다. 샘플을 사용하세요. 새로고침하면 가져온 데이터가 지워집니다.',
      ja: '架空データのデモ · USD金額とUTC週のみ対応。サンプルを使ってください。再読込で取込データが消えます。',
    },
  ],
  [
    'How to import or correct a week',
    {
      'zh-CN': '如何导入或更正周数据',
      ko: '주간 데이터 가져오기 및 수정 방법',
      ja: '週次データの取込・修正方法',
    },
  ],
  [
    'Only a column named currency is checked for USD. Other metadata is not verified. No exchange rates or time zone conversion. To try a bundled week, download its CSV when offered. Choose that file, keep its suggested columns and select',
    {
      'zh-CN':
        '只检查名为 currency 的列是否为 USD，不核验其他元数据，也不换汇或转换时区。试用时下载提供的示例 CSV，选择文件，保留建议列并点击',
      ko: 'currency 열의 USD 여부만 확인하며 다른 메타데이터 검증이나 환율 및 시간대 변환은 하지 않습니다. 제공된 샘플 CSV를 내려받고 파일을 선택한 뒤 추천 열을 유지하고 다음을 누르세요',
      ja: 'currency列がUSDかのみ確認します。他のメタデータの検証や為替・時差の換算はありません。サンプルCSVをダウンロードし、ファイルを選択して推奨列のまま次を選びます',
    },
  ],
  [
    'Apply weekly import',
    { 'zh-CN': '应用每周导入', ko: '주간 데이터 반영', ja: '週次データを反映' },
  ],
  [
    '. To correct an imported week, choose a corrected file with exactly the same SKUs. Review changes before replacing that week.',
    {
      'zh-CN': '。要更正已导入的周，请选择 SKU 完全一致的更正文件，核对变动后再替换。',
      ko: '. 수정하려면 SKU가 정확히 같은 수정 파일을 선택하고 변경 사항을 확인한 후 교체하세요.',
      ja: '。修正する場合はSKUが完全に一致する修正ファイルを選び、変更点を確認してから置き換えます。',
    },
  ],
  [
    'Choose a synthetic or sanitized weekly CSV',
    {
      'zh-CN': '选择模拟或脱敏的每周 CSV',
      ko: '가상 또는 비식별 주간 CSV 선택',
      ja: '架空または匿名化した週次CSVを選択',
    },
  ],
  [
    'This Shopify All states file contains stock counts for a point in time. To compare counts, open the inventory preview and choose this file there. For weekly metrics, use',
    {
      'zh-CN':
        '此 Shopify All states 文件是某一时点的库存盘点。请打开库存预览并在那里选择该文件以对比数量。每周指标请使用',
      ko: '이 Shopify All states 파일은 특정 시점의 재고입니다. 재고 미리보기에서 파일을 선택해 수량을 비교하세요. 주간 지표용 파일',
      ja: 'このShopify All statesファイルは一時点の在庫数です。在庫プレビューでこのファイルを選んで比較してください。週次指標用のファイル',
    },
  ],
  [
    'the synthetic weekly template',
    { 'zh-CN': '模拟周报模板', ko: '가상 주간 템플릿', ja: '架空の週次テンプレート' },
  ],
  [
    'Open Shopify inventory preview',
    {
      'zh-CN': '打开 Shopify 库存预览',
      ko: 'Shopify 재고 미리보기 열기',
      ja: 'Shopify在庫プレビューを開く',
    },
  ],
  ['Review', { 'zh-CN': '核对', ko: '검토', ja: '確認' }],
  [
    'Choose a different file',
    { 'zh-CN': '另选文件', ko: '다른 파일 선택', ja: '別のファイルを選択' },
  ],
  ['Choose column', { 'zh-CN': '选择列', ko: '열 선택', ja: '列を選択' }],
  [
    'Review weekly correction',
    { 'zh-CN': '核对周数据更正', ko: '주간 수정 검토', ja: '週次修正を確認' },
  ],
  ['Replace', { 'zh-CN': '替换', ko: '교체', ja: '置換' }],
  ['rows for', { 'zh-CN': '行，周截止日', ko: '행 · 주 종료일', ja: '行 · 週末日' }],
  [
    'Correction cancelled. Weekly history is unchanged.',
    {
      'zh-CN': '已取消更正，周历史记录不变。',
      ko: '수정을 취소했습니다. 주간 기록은 그대로입니다.',
      ja: '修正を取り消しました。週次履歴に変更はありません。',
    },
  ],
  ['Cancel correction', { 'zh-CN': '取消更正', ko: '수정 취소', ja: '修正を取消' }],
  ['Session correction', { 'zh-CN': '本次更正', ko: '이번 세션 수정', ja: '今回の修正' }],
  ['Replaced', { 'zh-CN': '已替换', ko: '교체 완료', ja: '置換済み' }],
  ['Confirm replacement for', { 'zh-CN': '确认替换', ko: '교체 확인', ja: '置換を確定' }],
  [
    'Review changed fields (',
    { 'zh-CN': '核对变动字段（', ko: '변경 필드 검토(', ja: '変更項目を確認（' },
  ],
  ['· saved line', { 'zh-CN': '· 已保存行号', ko: '· 저장 행 번호', ja: '· 保存行番号' }],
  [') → incoming line', { 'zh-CN': '）→ 新行号', ko: ') → 새 행 번호', ja: '）→ 新しい行番号' }],
  [
    'Return to weekly file chooser',
    {
      'zh-CN': '返回周文件选择器',
      ko: '주간 파일 선택으로 돌아가기',
      ja: '週次ファイル選択に戻る',
    },
  ],
  [
    'Reset demo restores the two sample weeks and clears your imports. Reloading does the same.',
    {
      'zh-CN': '重置会恢复两周示例并清除导入，刷新效果相同。',
      ko: '초기화하면 두 주의 샘플을 복원하고 가져온 데이터를 지웁니다. 새로고침도 동일합니다.',
      ja: 'リセットすると2週分のサンプルが復元され、取込データが消えます。再読込も同様です。',
    },
  ],
  [
    'Restored both sample weeks.',
    {
      'zh-CN': '已恢复两周示例。',
      ko: '두 주의 샘플을 복원했습니다.',
      ja: '2週分のサンプルを復元しました。',
    },
  ],
  ['Reset demo', { 'zh-CN': '重置演示', ko: '데모 초기화', ja: 'デモをリセット' }],
  ['Session import', { 'zh-CN': '本次导入', ko: '이번 세션 가져오기', ja: '今回の取込' }],
  [
    'Use a real date in YYYY-MM-DD format. Check',
    {
      'zh-CN': '请输入有效日期 YYYY-MM-DD。请核对',
      ko: 'YYYY-MM-DD 형식의 유효한 날짜를 입력하세요. 확인 항목',
      ja: 'YYYY-MM-DD形式で有効な日付を入力してください。確認項目',
    },
  ],
  ['on row', { 'zh-CN': '所在行', ko: '행 번호', ja: '行番号' }],
  ['Check', { 'zh-CN': '核对', ko: '확인', ja: '確認' }],
  [
    '. Enter a nonnegative',
    { 'zh-CN': '。请输入非负', ko: '. 0 이상 입력 ·', ja: '。0以上で入力 ·' },
  ],
  ['whole number.', { 'zh-CN': '整数。', ko: '정수.', ja: '整数。' }],
  ['amount.', { 'zh-CN': '金额。', ko: '금액.', ja: '金額。' }],
  [
    'Cannot preserve exact cents for',
    {
      'zh-CN': '以下字段无法精确到美分',
      ko: '센트 단위 정확도 초과',
      ja: 'セント単位の精度を保持できません',
    },
  ],
  [
    '. Check the amount and USD units.',
    {
      'zh-CN': '。请核对金额及美元单位。',
      ko: '. 금액과 USD 단위를 확인하세요.',
      ja: '。金額とUSD単位を確認してください。',
    },
  ],
  [
    'Unknown synthetic SKU on row',
    {
      'zh-CN': '未知模拟 SKU，行号',
      ko: '알 수 없는 가상 SKU · 행 번호',
      ja: '不明な架空SKU · 行番号',
    },
  ],
  [
    '. Use a SKU from the sample.',
    {
      'zh-CN': '。请使用示例中的 SKU。',
      ko: '. 샘플 SKU를 사용하세요.',
      ja: '。サンプルのSKUを使用してください。',
    },
  ],
  [
    'Weeks must end on Sunday. Check row',
    {
      'zh-CN': '周截止日必须是星期日。请核对行号',
      ko: '주 종료일은 일요일이어야 합니다. 확인할 행',
      ja: '週末日は日曜日を指定してください。確認行',
    },
  ],
  [
    'Lead time must be positive or blank. Check row',
    {
      'zh-CN': '交货期须为正数或留空。请核对行号',
      ko: '납기는 양수 또는 빈칸이어야 합니다. 확인할 행',
      ja: '納期は正数か空欄にしてください。確認行',
    },
  ],
  [
    'Duplicate column names. Choose a CSV with unique headers.',
    {
      'zh-CN': '列名重复。请选择列名唯一的 CSV。',
      ko: '열 이름이 중복됩니다. 열 이름이 고유한 CSV를 선택하세요.',
      ja: '列名が重複しています。列名が一意のCSVを選択してください。',
    },
  ],
  [
    'Choose a column for',
    { 'zh-CN': '请选择对应列', ko: '열을 선택하세요 ·', ja: '列を選択してください ·' },
  ],
  [
    'shares a column with',
    { 'zh-CN': '与以下字段共用一列', ko: '열 중복 대상', ja: 'と同じ列を使用' },
  ],
  [
    '. Choose a different column.',
    {
      'zh-CN': '。请另选一列。',
      ko: '. 다른 열을 선택하세요.',
      ja: '。別の列を選択してください。',
    },
  ],
  [
    'Incompatible currency on line',
    {
      'zh-CN': '币种不兼容，行号',
      ko: '지원하지 않는 통화 · 행 번호',
      ja: '未対応の通貨 · 行番号',
    },
  ],
  [
    '. The synthetic demo accepts USD only. No conversion is available.',
    {
      'zh-CN': '。模拟演示仅接受 USD，不支持换汇。',
      ko: '. 가상 데모는 USD만 지원하며 환산하지 않습니다.',
      ja: '。デモはUSDのみ対応し、換算はできません。',
    },
  ],
  [
    'Choose a CSV with 1–1,000 data rows.',
    {
      'zh-CN': '请选择含 1–1,000 行数据的 CSV。',
      ko: '데이터가 1~1,000행인 CSV를 선택하세요.',
      ja: 'データが1～1,000行のCSVを選択してください。',
    },
  ],
  [
    'Map each field to a distinct, uniquely named column.',
    {
      'zh-CN': '每个字段须对应不同且列名唯一的列。',
      ko: '각 필드를 이름이 고유한 서로 다른 열에 연결하세요.',
      ja: '各項目を固有名の異なる列に割り当ててください。',
    },
  ],
  ['Duplicate', { 'zh-CN': '重复', ko: '중복', ja: '重複' }],
  [
    'in this file on lines',
    { 'zh-CN': '在此文件中的行号', ko: '파일 내 행 번호', ja: 'ファイル内の行番号' },
  ],
  [
    '. Keep one row for this SKU and week.',
    {
      'zh-CN': '。每个 SKU 每周只保留一行。',
      ko: '. SKU별로 주당 한 행만 남기세요.',
      ja: '。SKUごとに週1行だけ残してください。',
    },
  ],
  [
    'Import one week per file.',
    {
      'zh-CN': '每个文件只导入一周。',
      ko: '파일당 한 주만 가져오세요.',
      ja: '1ファイルにつき1週分を取り込んでください。',
    },
  ],
  [
    'The two starting sample weeks are read-only. Choose a later week.',
    {
      'zh-CN': '初始两周示例只读，请选择之后的周。',
      ko: '초기 두 주는 읽기 전용입니다. 이후 주를 선택하세요.',
      ja: '最初の2週は読取専用です。後の週を選択してください。',
    },
  ],
  [
    'For additions, include only new SKUs. To correct this week, include exactly the saved SKUs:',
    {
      'zh-CN': '追加时仅含新 SKU。更正时须与已保存 SKU 完全相同：',
      ko: '추가 시 새 SKU만, 수정 시 저장된 SKU와 정확히 같은 목록을 사용하세요.',
      ja: '追加は新規SKUのみ、修正は保存済みSKUと同じ一覧を使用してください。',
    },
  ],
  ['on incoming line', { 'zh-CN': '新文件行号', ko: '새 행 번호', ja: '新規行番号' }],
  [
    'matches a saved key from line',
    { 'zh-CN': '匹配已保存行号', ko: '일치하는 저장 행 번호', ja: '一致する保存行番号' },
  ],
  ['Ready to add', { 'zh-CN': '可以追加', ko: '추가 가능', ja: '追加可能' }],
  [
    'Already loaded · No changes',
    { 'zh-CN': '已载入 · 无变动', ko: '로드됨 · 변경 없음', ja: '読込済み · 変更なし' },
  ],
  [
    'Correction · Confirmation required',
    { 'zh-CN': '更正 · 需要确认', ko: '수정 · 확인 필요', ja: '修正 · 確認が必要' },
  ],
  ['Cannot import ·', { 'zh-CN': '无法导入 ·', ko: '가져오기 불가 ·', ja: '取込不可 ·' }],
  [
    'Check the weekly file.',
    {
      'zh-CN': '请检查每周文件。',
      ko: '주간 파일을 확인하세요.',
      ja: '週次ファイルを確認してください。',
    },
  ],
  [
    'Missing net COGS for',
    { 'zh-CN': '缺少净销货成本', ko: '순매출원가 누락', ja: '純売上原価が未入力' },
  ],
  [
    'No missing net COGS.',
    { 'zh-CN': '净销货成本无缺失。', ko: '순매출원가 누락 없음.', ja: '純売上原価の欠損なし。' },
  ],
  [
    'Measured zero costs:',
    { 'zh-CN': '实测零成本数：', ko: '실측 원가 0인 건수', ja: '実測原価ゼロの件数' },
  ],
  [
    'Your mapping is ready for the next week.',
    {
      'zh-CN': '下一周可沿用此列映射。',
      ko: '다음 주에도 이 열 매핑을 사용할 수 있습니다.',
      ja: '翌週もこの列の対応を使えます。',
    },
  ],
  [
    'Wait one minute before choosing another file.',
    {
      'zh-CN': '请等待一分钟后另选文件。',
      ko: '1분 후 다른 파일을 선택하세요.',
      ja: '1分待ってから別のファイルを選んでください。',
    },
  ],
  [
    'Choose a CSV file of 256 KiB or less.',
    {
      'zh-CN': '请选择不超过 256 KiB 的 CSV。',
      ko: '256 KiB 이하의 CSV를 선택하세요.',
      ja: '256 KiB以下のCSVを選択してください。',
    },
  ],
  [
    'Use at most 24 columns and headers of 64 characters or less.',
    {
      'zh-CN': '最多 24 列，列名不超过 64 个字符。',
      ko: '열은 최대 24개, 열 이름은 64자 이내입니다.',
      ja: '最大24列、列名は64文字以内です。',
    },
  ],
  ['Partial comparison.', { 'zh-CN': '部分对比。', ko: '부분 비교.', ja: '一部比較。' }],
  ['Add rows for', { 'zh-CN': '请补充数据行', ko: '행 추가 필요', ja: '行を追加' }],
  [
    'Supply missing net costs for the matched rows.',
    {
      'zh-CN': '请补齐匹配行缺失的净成本。',
      ko: '일치 행의 누락된 순원가를 입력하세요.',
      ja: '一致行の不足する純原価を入力してください。',
    },
  ],
  [
    'Gross profit is incomplete. Check net costs for',
    {
      'zh-CN': '毛利额不完整。请核对净成本',
      ko: '매출총이익이 불완전합니다. 순원가 확인 대상',
      ja: '粗利益のデータが不完全です。純原価の確認対象',
    },
  ],
  [
    'Net sales rose but gross profit fell overall.',
    {
      'zh-CN': '净销售额上升，但总毛利额下降。',
      ko: '순매출은 늘었지만 전체 매출총이익은 줄었습니다.',
      ja: '純売上高は増えましたが粗利益合計は減りました。',
    },
  ],
  [
    'Net sales rose. The overall gross profit decline was below the review threshold.',
    {
      'zh-CN': '净销售额上升，总毛利额降幅低于复核门槛。',
      ko: '순매출이 늘었고 총이익 감소폭은 검토 기준 미만입니다.',
      ja: '純売上高が増え、粗利益合計の減少幅は確認基準未満です。',
    },
  ],
  [
    'Overall gross profit fell. Net sales did not increase.',
    {
      'zh-CN': '总毛利额下降，净销售额未增长。',
      ko: '총이익이 줄었고 순매출은 늘지 않았습니다.',
      ja: '粗利益合計が減り、純売上高は増えていません。',
    },
  ],
  [
    'Overall gross profit rose.',
    {
      'zh-CN': '总毛利额上升。',
      ko: '전체 매출총이익이 늘었습니다.',
      ja: '粗利益合計が増えました。',
    },
  ],
  [
    'Overall gross profit was unchanged.',
    {
      'zh-CN': '总毛利额不变。',
      ko: '전체 매출총이익이 같습니다.',
      ja: '粗利益合計は横ばいです。',
    },
  ],
  [
    'Both weeks have rows but no SKUs in common.',
    {
      'zh-CN': '两周均有数据，但无共同 SKU。',
      ko: '두 주 모두 데이터가 있지만 공통 SKU가 없습니다.',
      ja: '両週にデータがありますが共通SKUはありません。',
    },
  ],
  [
    'No rows for the prior week. Import the week ending',
    {
      'zh-CN': '无上周数据。请导入截至',
      ko: '전주 데이터가 없습니다. 가져올 주 종료일',
      ja: '前週データがありません。取込対象の週末日',
    },
  ],
  [
    'to compare.',
    {
      'zh-CN': '的一周以比较。',
      ko: '주간 데이터를 가져와 비교하세요.',
      ja: 'の週を取り込んで比較してください。',
    },
  ],
  [
    'Repeat decline · Gross profit fell two weeks in a row.',
    {
      'zh-CN': '连续下降 · 毛利额连续两周下降。',
      ko: '연속 감소 · 이익이 2주 연속 줄었습니다.',
      ja: '連続減少 · 粗利益が2週連続で減少。',
    },
  ],
  [
    'New decline · Gross profit was flat or up the week before.',
    {
      'zh-CN': '新出现下降 · 此前一周毛利持平或上升。',
      ko: '신규 감소 · 직전 주 이익은 유지 또는 증가했습니다.',
      ja: '新たな減少 · その前の週の粗利益は横ばいか増加。',
    },
  ],
  [
    'Stabilized · Gross profit held flat after a decline.',
    {
      'zh-CN': '趋稳 · 毛利下降后持平。',
      ko: '안정 · 이익 감소 후 보합세입니다.',
      ja: '安定 · 粗利益が減少後に横ばい。',
    },
  ],
  [
    'Recovering · Gross profit rose after a decline.',
    {
      'zh-CN': '回升 · 毛利下降后上升。',
      ko: '회복 · 이익 감소 후 증가했습니다.',
      ja: '回復 · 粗利益が減少後に増加。',
    },
  ],
  ['Limited history ·', { 'zh-CN': '历史有限 ·', ko: '기록 부족 ·', ja: '履歴不足 ·' }],
  [
    'Compare the tied entries with both weekly source rows.',
    {
      'zh-CN': '请对照两周原始记录核查并列项。',
      ko: '동률 항목을 두 주의 원본 행과 대조하세요.',
      ja: '同額の項目を両週の元データと照合してください。',
    },
  ],
  [
    'Verify refunds recorded in each week against the refund ledger.',
    {
      'zh-CN': '请对照退款台账核查两周的退款记录。',
      ko: '각 주의 환불 내역을 환불 원장과 대조하세요.',
      ja: '各週の返金記録を返金台帳と照合してください。',
    },
  ],
  ['net COGS', { 'zh-CN': '净销货成本', ko: '순매출원가', ja: '純売上原価' }],
  [
    'Verify net COGS against cost records and return reversals for both weeks.',
    {
      'zh-CN': '请对照两周成本及退货冲回记录核查净销货成本。',
      ko: '두 주의 원가 및 반품 환입 기록과 순매출원가를 대조하세요.',
      ja: '両週の原価と返品戻入の記録に照らして純売上原価を確認してください。',
    },
  ],
  [
    'Verify discounted sales against the sales records for both weeks.',
    {
      'zh-CN': '请对照两周销售记录核查折后销售额。',
      ko: '두 주의 매출 기록과 할인 후 매출을 대조하세요.',
      ja: '両週の販売記録と値引後売上を照合してください。',
    },
  ],
  ['tied with', { 'zh-CN': '与', ko: '및', ja: 'と' }],
  [
    'for the same gross profit decline',
    { 'zh-CN': '毛利降幅相同', ko: '이익 감소액 동일', ja: 'は粗利益減少額が同じ' },
  ],
  [
    'had the largest gross profit decline',
    { 'zh-CN': '毛利降幅最大', ko: '이익 감소액 최대', ja: 'は粗利益減少額が最大' },
  ],
  [
    'had a gross profit decline with a warning',
    { 'zh-CN': '毛利下降且有预警', ko: '이익 감소 및 경고', ja: 'は粗利益減少と警告あり' },
  ],
  ['· contribution to profit', { 'zh-CN': '· 毛利贡献', ko: '· 이익 기여액', ja: '· 利益寄与額' }],
  ['week only ·', { 'zh-CN': '周数据 ·', ko: '주만 ·', ja: '週のみ ·' }],
  ['SKUs reported', { 'zh-CN': '个 SKU 已上报', ko: '개 SKU 보고됨', ja: ' SKU報告済み' }],
  ['Matched only ·', { 'zh-CN': '仅匹配项 ·', ko: '일치 항목만 ·', ja: '一致分のみ ·' }],
  [
    'Unmatched · Check net COGS for',
    {
      'zh-CN': '未匹配 · 核查净销货成本',
      ko: '불일치 · 순매출원가 확인',
      ja: '不一致 · 純売上原価を確認',
    },
  ],
  ['· CSV row', { 'zh-CN': '· CSV 行号', ko: '· CSV 행 번호', ja: '· CSV行番号' }],
  ['Reported', { 'zh-CN': '已上报', ko: '보고', ja: '報告' }],
  [
    'SKUs · Net sales',
    { 'zh-CN': '个 SKU · 净销售额', ko: '개 SKU · 순매출액', ja: ' SKU · 純売上高' },
  ],
  [
    'Check gross margin ·',
    { 'zh-CN': '核对毛利率 ·', ko: '매출총이익률 확인 ·', ja: '粗利率を確認 ·' },
  ],
  [
    'despite higher store gross profit',
    { 'zh-CN': '尽管全店毛利上升', ko: '매장 전체 이익은 증가', ja: '店舗全体の粗利益は増加' },
  ],
  [
    '· 0 on hand on',
    { 'zh-CN': '· 现货为零，日期', ko: '· 보유 재고 0 기준일', ja: '· 手持在庫ゼロの基準日' },
  ],
  [
    '. Verify the count and receipts. Cover unavailable.',
    {
      'zh-CN': '。请核对盘点与收货。无法估算可用天数。',
      ko: '. 실사와 입고를 확인하세요. 소진 일수 산출 불가.',
      ja: '。棚卸と入荷を確認してください。在庫日数は算出できません。',
    },
  ],
  ['Comparison ·', { 'zh-CN': '对比 ·', ko: '비교 ·', ja: '比較 ·' }],
  ['Historical review ·', { 'zh-CN': '历史复核 ·', ko: '과거 검토 ·', ja: '履歴確認 ·' }],
  [
    '· UTC · USD · Synthetic demo',
    {
      'zh-CN': '· UTC · USD · 模拟演示',
      ko: '· UTC · USD · 가상 데모',
      ja: '· UTC · USD · 架空デモ',
    },
  ],
  ['Stock risk ·', { 'zh-CN': '缺货风险 ·', ko: '품절 위험 ·', ja: '欠品リスク ·' }],
  [
    'est. cover vs',
    { 'zh-CN': '预计可用，对比', ko: '예상 소진 기간 대비', ja: '在庫見込みに対し' },
  ],
  ['lead time. Est.', { 'zh-CN': '交货期。预计', ko: '납기. 예상', ja: '納期。推定' }],
  ['at this rate.', { 'zh-CN': '按此速度。', ko: '현재 속도 기준.', ja: 'このペースの場合。' }],
  [
    'Review delivery records.',
    { 'zh-CN': '核查送货记录。', ko: '배송 기록 확인.', ja: '納品記録を確認。' },
  ],
  [
    'Check the next delivery date.',
    { 'zh-CN': '确认下次送货日期。', ko: '다음 배송일 확인.', ja: '次回納品日を確認。' },
  ],
  ['Net sales change', { 'zh-CN': '净销售额变化', ko: '순매출액 변동', ja: '純売上高の変化' }],
  [
    'Product follow-up ·',
    { 'zh-CN': '商品跟进 ·', ko: '상품 후속 조치 ·', ja: '商品の確認事項 ·' },
  ],
  [
    'Weekly changes ending',
    { 'zh-CN': '周变化，截止日', ko: '주간 변동 종료일', ja: '週別変化の週末日' },
  ],
  [
    'vs prior week. Returns may relate to earlier shipments.',
    {
      'zh-CN': '较上周。退货可能来自早期发货。',
      ko: '전주 대비. 이전 출고분 반품일 수 있습니다.',
      ja: '前週比。過去の出荷分の返品もあり得ます。',
    },
  ],
  [
    '. Compare costs, discounts and refunds.',
    {
      'zh-CN': '。对比成本、折扣和退款。',
      ko: '. 원가, 할인, 환불을 비교하세요.',
      ja: '。原価、値引き、返金を比較してください。',
    },
  ],
  [
    'Check missing net COGS ·',
    {
      'zh-CN': '核查缺失的净销货成本 ·',
      ko: '누락된 순매출원가 확인 ·',
      ja: '未入力の純売上原価を確認 ·',
    },
  ],
  ['(CSV row', { 'zh-CN': '(CSV 行号', ko: '(CSV 행 번호', ja: '(CSV行番号' }],
  [
    'Provisional · Refunds count when recorded.',
    {
      'zh-CN': '初步结果 · 退款按记录时间计入。',
      ko: '잠정치 · 환불은 기록 시점에 집계합니다.',
      ja: '暫定値 · 返金は記録時点で集計します。',
    },
  ],
  [
    'Check the weekly file for this SKU.',
    {
      'zh-CN': '核查该 SKU 的每周文件。',
      ko: '해당 SKU의 주간 파일을 확인하세요.',
      ja: 'このSKUの週次ファイルを確認してください。',
    },
  ],
  ['<0.01 days', { 'zh-CN': '<0.01 天', ko: '0.01일 미만', ja: '0.01日未満' }],
  ['short ·', { 'zh-CN': '缺口 ·', ko: '부족 ·', ja: '不足 ·' }],
  ['missing on-hand count', { 'zh-CN': '缺少现货数量', ko: '보유 수량 누락', ja: '手持数量なし' }],
  ['snapshot dated', { 'zh-CN': '快照日期', ko: '스냅샷 날짜', ja: '在庫基準日' }],
  [
    'missing snapshot date',
    { 'zh-CN': '缺少快照日期', ko: '스냅샷 날짜 누락', ja: '在庫基準日なし' },
  ],
  [
    'missing supplier lead time (days)',
    { 'zh-CN': '缺少供应商交货期（天）', ko: '공급사 납기(일) 누락', ja: '仕入先の納期（日）なし' },
  ],
  [
    'zero shipped units give no measurable rate',
    {
      'zh-CN': '发货量为零，无法估算速度',
      ko: '출고량이 0이라 속도 산출 불가',
      ja: '出荷数ゼロのためペース算出不可',
    },
  ],
  [
    'Check the shipment record. Keep a verified zero.',
    {
      'zh-CN': '核查发货记录。确认零值属实则保留。',
      ko: '출고 기록을 확인하세요. 실제 0이면 유지하세요.',
      ja: '出荷記録を確認し、実際にゼロならそのままにしてください。',
    },
  ],
  [
    'Check the dated count and supplier records. Leave unknowns blank.',
    {
      'zh-CN': '核查带日期的盘点与供应商记录。未知项请留空。',
      ko: '날짜가 있는 실사와 공급사 기록을 확인하세요. 모르면 비워 두세요.',
      ja: '日付付きの棚卸と仕入先記録を確認し、不明なら空欄にしてください。',
    },
  ],
  [
    'Check the next delivery date and the latest stock count.',
    {
      'zh-CN': '确认下次送货日期和最新库存。',
      ko: '다음 배송일과 최신 재고를 확인하세요.',
      ja: '次回納品日と最新の在庫数を確認してください。',
    },
  ],
  ['less than a day', { 'zh-CN': '不到一天', ko: '하루 미만', ja: '1日未満' }],
  [
    'At this shipping rate, stock cover falls',
    {
      'zh-CN': '按此发货速度，库存可用天数比交货期少',
      ko: '현재 출고 속도라면 납기까지 재고가',
      ja: '現在の出荷ペースでは納品までに在庫が',
    },
  ],
  ['short of the supplier lead time.', { 'zh-CN': '。', ko: '부족합니다.', ja: '不足します。' }],
  [
    'Check whether stock is on the way and confirm the earliest delivery date with your supplier.',
    {
      'zh-CN': '核查在途库存并向供应商确认最早送货日。',
      ko: '입고 예정 재고를 확인하고 공급사에 가장 빠른 배송일을 문의하세요.',
      ja: '入荷予定を確認し、仕入先に最短の納品日を問い合わせてください。',
    },
  ],
  ['units ÷ (', { 'zh-CN': '件 ÷ (', ko: '개 ÷ (', ja: '点 ÷ (' }],
  [
    'shipped / 7 days) =',
    { 'zh-CN': '件发货 / 7 天) =', ko: '개 출고 / 7일) =', ja: '点出荷 / 7日) =' },
  ],
  [
    'estimated days of cover. Supplier lead time is',
    {
      'zh-CN': '天预计可用。供应商交货期为',
      ko: '일 예상. 공급사 납기',
      ja: '日の在庫見込み。仕入先の納期',
    },
  ],
  [
    'days. Alert when cover is below lead time.',
    {
      'zh-CN': '天。可用天数低于交货期时预警。',
      ko: '일. 소진 예상 일수가 납기보다 짧으면 경고합니다.',
      ja: '日。在庫日数が納期を下回ると警告します。',
    },
  ],
  [
    'No matching SKU for',
    { 'zh-CN': '无匹配 SKU，日期', ko: '일치 SKU 없음 ·', ja: '一致するSKUなし ·' },
  ],
  [
    'Check the prior weekly file for this SKU.',
    {
      'zh-CN': '核查该 SKU 上周的文件。',
      ko: '해당 SKU의 전주 파일을 확인하세요.',
      ja: 'このSKUの前週ファイルを確認してください。',
    },
  ],
  [
    'No comparison below 20 shipped units in either week.',
    {
      'zh-CN': '任一周发货不足 20 件则不比较。',
      ko: '한 주라도 출고량이 20개 미만이면 비교하지 않습니다.',
      ja: 'どちらかの週の出荷数が20点未満なら比較しません。',
    },
  ],
  [
    'Alert at a rise of 10 percentage points (pp) or more.',
    {
      'zh-CN': '上升至少 10 个百分点时预警。',
      ko: '10%p 이상 상승 시 경고합니다.',
      ja: '10ポイント以上上昇すると警告します。',
    },
  ],
  [
    'Inspect the return records for the two weeks.',
    {
      'zh-CN': '核查两周的退货记录。',
      ko: '두 주의 반품 기록을 확인하세요.',
      ja: '両週の返品記録を確認してください。',
    },
  ],
  [
    'Missing net COGS ·',
    { 'zh-CN': '缺少净销货成本 ·', ko: '순매출원가 누락 ·', ja: '純売上原価が未入力 ·' },
  ],
  ['(row', { 'zh-CN': '(行号', ko: '(행 번호', ja: '(行番号' }],
  [
    'Verify net cost records. Use zero only when measured.',
    {
      'zh-CN': '核查净成本记录。仅在实测为零时填写零。',
      ko: '순원가 기록을 확인하세요. 실측값이 0일 때만 0을 쓰세요.',
      ja: '純原価を確認し、実測値がゼロの場合のみゼロを入力してください。',
    },
  ],
  [
    'Nonpositive net sales ·',
    { 'zh-CN': '净销售额不为正 ·', ko: '순매출액 0 이하 ·', ja: '純売上高がゼロ以下 ·' },
  ],
  [
    'Margin needs positive net sales in both weeks.',
    {
      'zh-CN': '两周净销售额均须为正才能比较毛利率。',
      ko: '두 주 모두 순매출액이 양수여야 이익률을 비교할 수 있습니다.',
      ja: '粗利率の比較には両週とも正の純売上高が必要です。',
    },
  ],
  [
    'Alert at a decline of 10 percentage points (pp) or more.',
    {
      'zh-CN': '下降至少 10 个百分点时预警。',
      ko: '10%p 이상 하락 시 경고합니다.',
      ja: '10ポイント以上低下すると警告します。',
    },
  ],
  [
    'Compare purchase costs, discounts and refunds.',
    {
      'zh-CN': '对比采购成本、折扣和退款。',
      ko: '매입 원가, 할인, 환불을 비교하세요.',
      ja: '仕入原価、値引き、返金を比較してください。',
    },
  ],
  ['Weekly coverage', { 'zh-CN': '周数据覆盖', ko: '주간 데이터 범위', ja: '週次データ範囲' }],
  ['No matched row for', { 'zh-CN': '无匹配行，日期', ko: '일치 행 없음 ·', ja: '一致行なし ·' }],
  ['discounted sales', { 'zh-CN': '折后销售额', ko: '할인 후 매출', ja: '値引後売上高' }],
  ['No', { 'zh-CN': '缺少', ko: '누락', ja: '不足' }],
  ['row for', { 'zh-CN': '行，日期', ko: '행 · 날짜', ja: '行 · 日付' }],
  [
    'No weekly rows for',
    { 'zh-CN': '无周数据，日期', ko: '주간 행 없음 ·', ja: '週次データなし ·' },
  ],
  [
    'Expected exactly one',
    {
      'zh-CN': 'All states CSV 须有且仅有一个',
      ko: 'All states CSV에 정확히 하나만 필요한 열',
      ja: 'All states CSVに1列だけ必要な項目',
    },
  ],
  ['column in the All states CSV.', { 'zh-CN': '列。', ko: '열.', ja: '列。' }],
  [
    'Missing location on row',
    { 'zh-CN': '缺少地点，行号', ko: '지점 누락 · 행', ja: '拠点なし · 行' },
  ],
  [
    'Ambiguous location spelling on row',
    { 'zh-CN': '地点拼写有歧义，行号', ko: '지점 표기 불명확 · 행', ja: '拠点表記が曖昧です · 行' },
  ],
  [
    'Choose one location.',
    {
      'zh-CN': '请选择一个地点。',
      ko: '지점을 하나 선택하세요.',
      ja: '拠点を1つ選択してください。',
    },
  ],
  [
    'Choose a valid stock-count date.',
    {
      'zh-CN': '请选择有效盘点日期。',
      ko: '유효한 실사일을 선택하세요.',
      ja: '有効な棚卸日を選択してください。',
    },
  ],
  ['Row', { 'zh-CN': '行号', ko: '행 번호', ja: '行番号' }],
  ['needs a whole-number', { 'zh-CN': '须填写整数', ko: '정수 입력 필요', ja: '整数を入力' }],
  ['count.', { 'zh-CN': '数量。', ko: '수량.', ja: '数量。' }],
  ['Missing SKU on row', { 'zh-CN': '缺少 SKU，行号', ko: 'SKU 누락 · 행', ja: 'SKUなし · 行' }],
  [
    'has no matching demo SKU.',
    {
      'zh-CN': '无匹配的演示 SKU。',
      ko: '일치하는 데모 SKU가 없습니다.',
      ja: 'に一致するデモSKUなし。',
    },
  ],
  [
    'Duplicate SKU at this location on row',
    { 'zh-CN': '此地点 SKU 重复，行号', ko: '지점 내 SKU 중복 · 행', ja: '拠点内SKU重複 · 行' },
  ],
  [
    'Unclosed quoted field',
    { 'zh-CN': '引号未闭合', ko: '닫히지 않은 따옴표', ja: '引用符が閉じていません' },
  ],
  [
    'Invalid CSV quoting',
    { 'zh-CN': 'CSV 引号无效', ko: 'CSV 따옴표 오류', ja: 'CSV引用符エラー' },
  ],
  [
    'in the record starting on line',
    { 'zh-CN': '记录起始行', ko: '레코드 시작 행', ja: 'レコード開始行' },
  ],
  [
    '. Close quoted fields and double any quotes inside them.',
    {
      'zh-CN': '。请闭合引号，内部引号写两次。',
      ko: '. 따옴표를 닫고 내부 따옴표는 두 번 쓰세요.',
      ja: '。引用符を閉じ、内部の引用符は二重にしてください。',
    },
  ],
  [
    'Missing weekly CSV headers on line',
    {
      'zh-CN': '缺少每周 CSV 表头，行号',
      ko: '주간 CSV 헤더 누락 · 행',
      ja: '週次CSV見出しなし · 行',
    },
  ],
  ['Column', { 'zh-CN': '列', ko: '열', ja: '列' }],
  ['Line', { 'zh-CN': '行号', ko: '행 번호', ja: '行番号' }],
  ['columns. Expected', { 'zh-CN': '列。应有', ko: '열. 필요한 열 수', ja: '列。必要な列数' }],
  [
    'from the header.',
    { 'zh-CN': '列（按表头）。', ko: '개(헤더 기준).', ja: '列（見出し基準）。' },
  ],
  ['CSV file is empty', { 'zh-CN': 'CSV 文件为空', ko: '빈 CSV 파일', ja: 'CSVファイルが空です' }],
  ['row', { 'zh-CN': '行', ko: '행', ja: '行' }],
  ['rows', { 'zh-CN': '行', ko: '행', ja: '行' }],
  ['day', { 'zh-CN': '天', ko: '일', ja: '日' }],
  ['days', { 'zh-CN': '天', ko: '일', ja: '日' }],
  ['unit', { 'zh-CN': '件', ko: '개', ja: '点' }],
  ['units', { 'zh-CN': '件', ko: '개', ja: '点' }],
  ['short', { 'zh-CN': '不足', ko: '부족', ja: '不足' }],
  ['shipped', { 'zh-CN': '已发货', ko: '출고', ja: '出荷' }],
  ['each', { 'zh-CN': '每项', ko: '각각', ja: '各項目' }],
  ['matched', { 'zh-CN': '已匹配', ko: '일치', ja: '一致' }],
  ['and', { 'zh-CN': '和', ko: '및', ja: 'と' }],
  ['evidence', { 'zh-CN': '依据', ko: '근거', ja: '根拠' }],
  ['risk', { 'zh-CN': '风险', ko: '위험', ja: 'リスク' }],
  ['risks', { 'zh-CN': '风险', ko: '위험', ja: 'リスク' }],
  ['product', { 'zh-CN': '种商品', ko: '개 상품', ja: '商品' }],
  ['products', { 'zh-CN': '种商品', ko: '개 상품', ja: '商品' }],
  ['lead', { 'zh-CN': '交货期', ko: '납기', ja: '納期' }],
  ['missing', { 'zh-CN': '缺失的', ko: '누락', ja: '不足' }],
  ['next', { 'zh-CN': '下一份', ko: '다음', ja: '次の' }],
  ['mapping', { 'zh-CN': '映射', ko: '매핑', ja: '割り当て' }],
  ['warning', { 'zh-CN': '项预警', ko: '건 주의', ja: '件の警告' }],
  ['gap', { 'zh-CN': '项数据缺口', ko: '건 누락', ja: '件の不足' }],
  ['red', { 'zh-CN': '红色', ko: '빨강', ja: '赤' }],
  ['yellow', { 'zh-CN': '黄色', ko: '노랑', ja: '黄' }],
  ['normal', { 'zh-CN': '正常', ko: '정상', ja: '正常' }],
  ['refunds', { 'zh-CN': '退款额', ko: '환불액', ja: '返金額' }],
  ['pp', { 'zh-CN': '个百分点', ko: '%p', ja: 'ポイント' }],
  ['about', { 'zh-CN': '约', ko: '약', ja: '約' }],
  ['for', { 'zh-CN': '对应', ko: '대상', ja: '対象' }],
  ['on', { 'zh-CN': '日期', ko: '날짜', ja: '日付' }],
  ['has', { 'zh-CN': '包含', ko: '열 수', ja: '列数' }],
  ['on-hand', { 'zh-CN': '现货', ko: '보유', ja: '手持' }],
  ['available', { 'zh-CN': '可售', ko: '판매 가능', ja: '販売可能' }],
  [
    'Loaded weekly sources',
    { 'zh-CN': '已载入的周数据来源', ko: '주간 데이터 출처', ja: '週次データの出典' },
  ],
]);
