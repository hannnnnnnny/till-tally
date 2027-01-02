import type { Language } from './index';
type Translation = Record<Exclude<Language, 'en'>, string>;
// English source text is the key and fallback. Keep translations together for review.
export const messages = new Map<string, Translation>([
  [
    'Check receipts and any missing weeks. These counts cannot establish how long stock was unavailable.',
    {
      'zh-CN': '请核对收货记录和缺失周。这些盘点无法确定持续缺货时间。',
      ko: '입고 기록과 누락된 주를 확인하세요. 이 수량만으로 품절 기간을 알 수 없습니다.',
      ja: '入荷記録と未記録の週を確認してください。これらの棚卸だけでは欠品期間は分かりません。',
    },
  ],
  [
    'Zero counts / Sundays since then',
    {
      'zh-CN': '此后零库存记录数 / 周日数',
      ko: '이후 재고가 0인 기록 수 / 일요일 수',
      ja: '以降のゼロ記録数 / 日曜日数',
    },
  ],
  [
    'No earlier positive week-end count in this history.',
    {
      'zh-CN': '现有记录中没有更早的周末正库存。',
      ko: '이 기록에 이전 주말의 양수 재고가 없습니다.',
      ja: 'この履歴には過去の正の週末在庫がありません。',
    },
  ],
  [
    'Latest positive week-end count',
    { 'zh-CN': '最近一次周末正库存', ko: '최근 양수였던 주말 재고', ja: '直近の正の週末在庫' },
  ],
  ['Missing SKU row', { 'zh-CN': '缺少 SKU 行', ko: 'SKU 행 누락', ja: 'SKU 行なし' }],
  [
    'Check transfers for new lows. Confirm availability before promoting an item. Two snapshots cannot show when or why a count changed.',
    {
      'zh-CN': '新降至下限时核对调拨。推广前请确认可售状态。两次快照无法确定变化时刻或原因。',
      ko: '새로 하한 이하가 된 품목은 이동을 검토하세요. 홍보 전 판매 가능 여부를 확인하세요. 두 시점만으로는 변화 시점이나 이유를 알 수 없습니다.',
      ja: '新たに下限以下となったら移動を検討し、宣伝前には販売可否を確認してください。2回の記録から変化の時刻や原因は分かりません。',
    },
  ],
  ['Show changes', { 'zh-CN': '筛选变化', ko: '변화 표시', ja: '変化を表示' }],
  [
    'Other comparable counts',
    { 'zh-CN': '其他可比数量', ko: '기타 비교 가능 수량', ja: 'その他の比較可能な数量' },
  ],
  ['Check source cells', { 'zh-CN': '核对源单元格', ko: '원본 셀 확인', ja: '元のセルを確認' }],
  ['Zero to positive', { 'zh-CN': '从零变为正数', ko: '0에서 양수로 전환', ja: 'ゼロからプラス' }],
  [
    'Newly at or below limit',
    { 'zh-CN': '新降至下限或以下', ko: '새로 하한 이하로 감소', ja: '新たに下限以下' },
  ],
  [
    'Low limit per location',
    { 'zh-CN': '各地点可售下限', ko: '지점별 판매 가능 하한', ja: '拠点ごとの販売可能数の下限' },
  ],
  [
    'Check a later snapshot date.',
    {
      'zh-CN': '请核对更晚日期的快照。',
      ko: '더 늦은 날짜의 스냅샷을 확인하세요.',
      ja: '後の日付のスナップショットを確認してください。',
    },
  ],
  [
    'Select exactly the same locations for both dates.',
    {
      'zh-CN': '请为两个日期选择完全相同的地点。',
      ko: '두 날짜에 같은 지점을 선택하세요.',
      ja: '両日とも同じ拠点を選択してください。',
    },
  ],
  [
    'Keep all selected locations here, then check a later Available file for the same locations. Reload or reset clears the comparison.',
    {
      'zh-CN': '在此保留所选地点，再用较晚的可售导出核对相同地点。刷新或重置会清除对比。',
      ko: '선택한 모든 지점을 보관하고 같은 지점의 이후 판매 가능 파일을 확인하세요. 새로고침 또는 초기화 시 비교가 지워집니다.',
      ja: '選択した全拠点を保持し、同じ拠点の後日の販売可能数ファイルを確認してください。再読み込みやリセットで比較が消えます。',
    },
  ],
  [
    'Availability changes',
    { 'zh-CN': '可售数量变化', ko: '판매 가능 수량 변화', ja: '販売可能数の変化' },
  ],
  ['Forget comparison', { 'zh-CN': '清除对比', ko: '비교 지우기', ja: '比較を解除' }],
  ['Keep for comparison', { 'zh-CN': '保留用于对比', ko: '비교용으로 보관', ja: '比較用に保持' }],
  ['Source surplus', { 'zh-CN': '调出地可调余量', ko: '출발지 여유 수량', ja: '移動元の余剰数' }],
  [
    'Gap to maximum',
    { 'zh-CN': '距离上限差额', ko: '최대 수량까지 부족분', ja: '上限までの不足数' },
  ],
  ['At or above trigger', { 'zh-CN': '未低于下限', ko: '최소 수량 이상', ja: '下限以上' }],
  [
    'Verify balanced counts, nonnegative availability and zero incoming at the destination.',
    {
      'zh-CN': '请核对两地数量是否平衡、可售量是否非负，以及调入地在途量是否明确为零。',
      ko: '두 지점의 재고 합계 일치 여부와 판매 가능 수량이 음수가 아닌지, 도착지 입고 예정이 0인지 확인하세요.',
      ja: '両拠点の在庫内訳が一致し、販売可能数が負でなく、移動先の入荷予定がゼロであることを確認してください。',
    },
  ],
  [
    'Missing or invalid row',
    { 'zh-CN': '缺行或行无效', ko: '행 누락 또는 오류', ja: '行なしまたは無効' },
  ],
  [
    'Enter three nonnegative whole counts. Minimum cannot exceed maximum.',
    {
      'zh-CN': '请输入三个非负整数。下限不能高于上限。',
      ko: '0 이상 정수 세 개를 입력하세요. 최소치는 최대치 이하여야 합니다.',
      ja: '0 以上の整数を3つ入力してください。下限は上限以下にしてください。',
    },
  ],
  [
    'Below minimum, fill toward maximum using only available units above the source reserve. Same limits for all destination rows. Verify current stock and transfer eligibility. No transfer is created.',
    {
      'zh-CN':
        '调入地可售量低于下限时，最多补到上限。只用调出地可售量超过保留量的部分。所有调入地行共用同一组设置。请核对最新库存和调拨资格，此处不会创建调拨。',
      ko: '도착지 판매 가능 수량이 최소치보다 적으면 출발지 보유 하한을 초과하는 판매 가능 재고로 최대치까지 채웁니다. 도착지 모든 행에 같은 기준을 적용합니다. 현재 재고와 이동 가능 여부를 확인하세요. 실제 이동은 생성되지 않습니다.',
      ja: '移動先の販売可能数が下限未満なら、移動元に残す数を超えた販売可能在庫で上限まで補います。移動先の全行に同じ条件を適用します。最新在庫と移動可否を確認してください。移動は作成されません。',
    },
  ],
  ['Destination', { 'zh-CN': '调入地点', ko: '도착 지점', ja: '移動先' }],
  [
    'Short of maximum after transfer',
    {
      'zh-CN': '调拨后距离上限仍差',
      ko: '이동 후 최대 수량까지 부족분',
      ja: '移動後の上限までの不足数',
    },
  ],
  ['Check both locations', { 'zh-CN': '核对两个地点', ko: '두 지점 확인', ja: '両拠点を確認' }],
  ['Units to review', { 'zh-CN': '待核对件数', ko: '검토 수량', ja: '確認する数量' }],
  ['Keep at source', { 'zh-CN': '调出地保留量', ko: '출발지 보유 하한', ja: '移動元に残す数' }],
  [
    'Destination maximum',
    { 'zh-CN': '调入地最高可售量', ko: '도착지 최대 수량', ja: '移動先の上限' },
  ],
  [
    'Destination minimum',
    { 'zh-CN': '调入地最低可售量', ko: '도착지 최소 수량', ja: '移動先の下限' },
  ],
  ['Transfer from', { 'zh-CN': '调出地点', ko: '출발 지점', ja: '移動元' }],
  ['Check a transfer', { 'zh-CN': '核对调拨', ko: '재고 이동 검토', ja: '在庫移動を確認' }],
  [
    'Enter a unit price above to start.',
    {
      'zh-CN': '请先在上方输入单价。',
      ko: '먼저 위에 단가를 입력하세요.',
      ja: 'まず上で単価を入力してください。',
    },
  ],
  [
    'No matches at this margin.',
    {
      'zh-CN': '没有已确认达到该毛利率的商品。',
      ko: '이 이익률을 충족하는 품목이 없습니다.',
      ja: 'この粗利率を満たすと確認できた商品はありません。',
    },
  ],
  [
    'Cost ceiling = price × (100% − goal), rounded down to cents. This limit never fills a missing cost.',
    {
      'zh-CN': '成本上限为单价 ×（100% − 目标毛利率），向下取整到美分。缺失的实际成本仍为空。',
      ko: '원가 상한은 단가 × (100% − 목표율)에서 센트 미만을 버린 값입니다. 누락된 원가를 대신 입력하지 않습니다.',
      ja: '原価上限は単価 ×（100% − 目標率）のセント未満を切り捨てた額です。未入力の原価は補完しません。',
    },
  ],
  [
    'Use the unit prices above before discounts. Sorted by (price − cost) ÷ price. Check the goal before rounding. A positive price is required.',
    {
      'zh-CN':
        '使用上方未打折的单价，按（单价 − 成本）÷ 单价从高到低排序。以未舍入的数值判定是否达标。单价须大于零。',
      ko: '위의 할인 전 단가를 사용합니다. (단가 − 원가) ÷ 단가가 높은 순으로 정렬하고 반올림 전에 판정합니다. 단가는 0보다 커야 합니다.',
      ja: '上の割引前の単価を使い、（単価 − 原価）÷ 単価の高い順に表示します。丸める前に判定します。単価は正の値が必要です。',
    },
  ],
  ['Cost ceiling', { 'zh-CN': '成本上限', ko: '원가 상한', ja: '原価上限' }],
  ['Cannot assess', { 'zh-CN': '无法判断', ko: '평가 불가', ja: '判定不可' }],
  ['Below goal', { 'zh-CN': '未达标', ko: '목표 미달', ja: '目標未達' }],
  ['Meets goal', { 'zh-CN': '达标', ko: '목표 충족', ja: '目標達成' }],
  [
    'Show matches only',
    { 'zh-CN': '只看达标商品', ko: '목표 충족 품목만 표시', ja: '条件を満たす商品のみ表示' },
  ],
  [
    'Minimum gross margin (%)',
    { 'zh-CN': '最低毛利率 (%)', ko: '최소 매출총이익률 (%)', ja: '最低粗利率 (%)' },
  ],
  [
    'Compare list margins',
    { 'zh-CN': '对比标价毛利率', ko: '정가 마진 비교', ja: '定価の粗利率を比較' },
  ],
  [
    'Check exclusions or reduce the discount on loss-making items. Each unit discount rounds half up to cents. Gross profit = discounted price minus cost. No fees, tax or stacked offers.',
    {
      'zh-CN':
        '请核对是否排除亏损商品或降低折扣力度。每件减免按美分四舍五入，毛利额为折后价减成本。未计费用、税费或叠加优惠。',
      ko: '손실 품목은 제외하거나 할인율을 낮출지 검토하세요. 개당 할인액은 센트 단위로 반올림합니다. 매출총이익은 할인가에서 원가를 뺀 값입니다. 수수료, 세금, 중복 할인은 제외합니다.',
      ja: '赤字品の対象外設定や割引率の引き下げを検討してください。1点ごとの割引額はセント単位で四捨五入します。粗利益は割引後価格から原価を引いた額です。手数料、税、重複割引は含みません。',
    },
  ],
  [
    'Use nonnegative amounts with up to 12 whole digits and two decimals.',
    {
      'zh-CN': '金额不能为负，整数最多 12 位，小数最多 2 位。',
      ko: '0 이상, 정수부 12자리와 소수부 2자리 이내로 입력하세요.',
      ja: '0 以上で整数部12桁、小数部2桁以内の金額を入力してください。',
    },
  ],
  [
    'Enter 0–100 with up to two decimals.',
    {
      'zh-CN': '请输入 0–100，最多两位小数。',
      ko: '0~100 사이의 값을 소수점 이하 두 자리까지 입력하세요.',
      ja: '0～100 を小数第2位までで入力してください。',
    },
  ],
  [
    'Synthetic USD per unit. Enter your own example or load sample prices. Separate from weekly history. Reload or reset clears inputs.',
    {
      'zh-CN':
        '按件试算，单位为美元。请使用合成数据或载入示例。与周记录独立，刷新或重置会清空输入。',
      ko: '개당 USD 기준입니다. 가상 데이터나 예시 가격을 사용하세요. 주간 기록과 별개이며 새로고침 또는 초기화 시 지워집니다.',
      ja: '1点あたりの米ドルで試算します。架空の値かサンプルを使用してください。週次履歴とは別で、再読み込みやリセットで入力は消えます。',
    },
  ],
  ['Clear scenario', { 'zh-CN': '清空试算', ko: '시나리오 지우기', ja: '試算をクリア' }],
  [
    'Use sample prices',
    { 'zh-CN': '使用示例价格', ko: '예시 가격 사용', ja: 'サンプル価格を使用' },
  ],
  ['Unit discount', { 'zh-CN': '每件减免', ko: '개당 할인액', ja: '1点あたりの割引額' }],
  ['After discount', { 'zh-CN': '折后价', ko: '할인가', ja: '割引後価格' }],
  ['Above cost', { 'zh-CN': '高于成本', ko: '원가 초과', ja: '原価超え' }],
  ['At cost', { 'zh-CN': '与成本持平', ko: '원가와 동일', ja: '原価と同額' }],
  ['Enter price', { 'zh-CN': '请填写单价', ko: '단가 입력', ja: '単価を入力' }],
  ['Enter cost', { 'zh-CN': '请填写成本', ko: '원가 입력', ja: '原価を入力' }],
  ['Below cost', { 'zh-CN': '低于成本', ko: '원가 미만', ja: '原価割れ' }],
  ['Unit cost', { 'zh-CN': '单位成本', ko: '단위 원가', ja: '単位原価' }],
  ['Discount (%)', { 'zh-CN': '降价比例 (%)', ko: '할인율 (%)', ja: '割引率 (%)' }],
  [
    'Check a planned discount',
    { 'zh-CN': '核对拟议折扣', ko: '할인 계획 검토', ja: '割引予定を確認' },
  ],
  ['Check minimum', { 'zh-CN': '核对下限', ko: '최소 수량 확인', ja: '下限を確認' }],
  ['Week-end on hand', { 'zh-CN': '周末在手库存', ko: '주말 보유 재고', ja: '週末の手持在庫' }],
  [
    'Both weeks at or below',
    { 'zh-CN': '连续两周达到或低于下限', ko: '2주 연속 최소 수량 이하', ja: '2週連続で下限以下' },
  ],
  [
    'Newly at or below',
    {
      'zh-CN': '本周降至下限或以下',
      ko: '이번 주 최소 수량 이하로 하락',
      ja: '今週下限以下に低下',
    },
  ],
  [
    'On hand vs minimum',
    { 'zh-CN': '在手库存减下限', ko: '보유 재고와 최소 수량의 차이', ja: '手持在庫と下限の差' },
  ],
  ['Minimum units', { 'zh-CN': '下限件数', ko: '최소 수량', ja: '下限数' }],
  ['Above minimum', { 'zh-CN': '高于下限', ko: '최소 수량 초과', ja: '下限超過' }],
  [
    'Compare week-end on hand with your minimum. Check incoming deliveries before ordering. Differences are not order quantities.',
    {
      'zh-CN': '用周末在手库存对照下限。订货前先核实在途交付，差额不是订购量。',
      ko: '주말 보유 재고를 최소 수량과 비교합니다. 주문 전 입고 일정을 확인하세요. 차이는 주문량이 아닙니다.',
      ja: '週末の手持在庫を下限と比較します。発注前に入荷予定を確認してください。差は発注数ではありません。',
    },
  ],
  [
    'Use whole units from 0 to 9007199254740991.',
    {
      'zh-CN': '请输入 0 到 9007199254740991 之间的整数。',
      ko: '0에서 9007199254740991 사이의 정수를 입력하세요.',
      ja: '0 から 9007199254740991 までの整数を入力してください。',
    },
  ],
  [
    'Enter minimum units by SKU. Blank skips a SKU. Zero watches for no stock. Settings clear on reset or reload.',
    {
      'zh-CN': '按 SKU 输入下限件数。留空跳过，填 0 只提醒零库存。重置或刷新会清除此设置。',
      ko: 'SKU별 최소 수량을 입력하세요. 빈칸은 제외하고 0은 재고가 없을 때만 표시합니다. 초기화하거나 새로고침하면 설정이 지워집니다.',
      ja: 'SKU ごとに下限数を入力します。空欄は対象外、0 は在庫ゼロのみを確認します。リセットや再読み込みで設定は消えます。',
    },
  ],
  ['Verify count', { 'zh-CN': '核对盘点', ko: '실사 확인', ja: '棚卸を確認' }],
  ['At or below minimum', { 'zh-CN': '达到或低于下限', ko: '최소 수량 이하', ja: '下限以下' }],
  ['My stock minimums', { 'zh-CN': '我的库存下限', ko: '내 최소 재고', ja: '在庫の下限設定' }],
  [
    'Download filtered removals',
    {
      'zh-CN': '下载筛选后的出库记录',
      ko: '필터링된 출고 다운로드',
      ja: '絞り込んだ出庫をダウンロード',
    },
  ],
  [
    'Only the selected records are included. Check the event costs before booking any loss.',
    {
      'zh-CN': '仅统计所选记录。确认损失前请核对每笔成本。',
      ko: '선택한 기록만 포함합니다. 손실을 기록하기 전에 각 원가를 확인하세요.',
      ja: '選択した記録のみが対象です。損失計上前に各原価を確認してください。',
    },
  ],
  [
    'No matching records. Check the week, filters and file coverage.',
    {
      'zh-CN': '没有匹配记录，请核对周次、筛选条件和文件范围。',
      ko: '일치하는 기록이 없습니다. 주차, 필터 및 파일 범위를 확인하세요.',
      ja: '該当記録がありません。週、絞り込み条件、ファイルの範囲を確認してください。',
    },
  ],
  [
    'Check the unit cost on the marked lines. Total cost is unavailable.',
    {
      'zh-CN': '请核对标记行的单位成本，暂无法合计成本。',
      ko: '표시된 행의 단가를 확인하세요. 총원가를 계산할 수 없습니다.',
      ja: '該当行の単価を確認してください。合計原価は算出できません。',
    },
  ],
  [
    'Recorded cost (USD)',
    { 'zh-CN': '记录成本（美元）', ko: '기록 원가(USD)', ja: '記録原価（米ドル）' },
  ],
  ['Units removed', { 'zh-CN': '出库数量', ko: '출고 수량', ja: '出庫数' }],
  ['Promotion', { 'zh-CN': '促销赠送', ko: '판촉', ja: '販促' }],
  ['Donation', { 'zh-CN': '捐赠', ko: '기부', ja: '寄付' }],
  ['Damage', { 'zh-CN': '损坏', ko: '파손', ja: '破損' }],
  [
    'All removal reasons',
    { 'zh-CN': '全部出库原因', ko: '모든 출고 사유', ja: 'すべての出庫理由' },
  ],
  [
    'All file locations',
    { 'zh-CN': '文件中全部地点', ko: '파일 내 모든 지점', ja: 'ファイル内の全拠点' },
  ],
  ['Removal reason', { 'zh-CN': '出库原因', ko: '출고 사유', ja: '出庫理由' }],
  ['Removal site', { 'zh-CN': '出库地点', ko: '출고 지점', ja: '出庫拠点' }],
  [
    'Use documented decreases in on-hand units only. Exclude stock moved to unavailable, orders and returns. This separate record does not change sales or gross profit.',
    {
      'zh-CN':
        '仅记录有依据的在手数量减少。排除转为不可售、订单和退货。独立核对，不改变销售与毛利。',
      ko: '기록된 보유 수량 감소만 사용하세요. 판매 불가 상태로 이동한 재고, 주문 및 반품은 제외합니다. 매출과 매출총이익은 바뀌지 않습니다.',
      ja: '記録のある手持在庫の減少のみが対象です。販売不可への移動、注文、返品は除きます。売上や粗利益は変わりません。',
    },
  ],
  [
    'Choose a synthetic removal CSV',
    {
      'zh-CN': '选择合成非销售出库 CSV',
      ko: '판매 외 출고 예시 CSV 선택',
      ja: '架空の出庫CSVを選択',
    },
  ],
  [
    'Use removal sample',
    { 'zh-CN': '使用非销售出库样例', ko: '판매 외 출고 예시 사용', ja: '出庫サンプルを使う' },
  ],
  ['Non-sale removals', { 'zh-CN': '非销售出库', ko: '판매 외 출고', ja: '販売以外の出庫' }],
  [
    'Ambiguous site names. Check capitalization.',
    {
      'zh-CN': '地点名有歧义，请检查大小写。',
      ko: '지점명이 모호합니다. 대소문자를 확인하세요.',
      ja: '拠点名が曖昧です。大文字と小文字を確認してください。',
    },
  ],
  [
    'Use a nonnegative USD unit cost with up to two decimals or leave blank.',
    {
      'zh-CN': '美元单位成本应为非负数，最多两位小数，未知留空。',
      ko: 'USD 단가는 소수 둘째 자리까지 0 이상으로 입력하거나 비워 두세요.',
      ja: '米ドル単価は小数第2位までの非負数または空欄にしてください。',
    },
  ],
  [
    'Use a negative whole on-hand change.',
    {
      'zh-CN': '在手数量变化请填写负整数。',
      ko: '보유 수량 변동은 음의 정수로 입력하세요.',
      ja: '手持在庫の変化量を負の整数で入力してください。',
    },
  ],
  [
    'Use damaged, donation or promotion.',
    {
      'zh-CN': '请使用 damaged、donation 或 promotion。',
      ko: 'damaged, donation 또는 promotion을 사용하세요.',
      ja: 'damaged、donation、promotionのいずれかを使用してください。',
    },
  ],
  [
    'Use a sample site such as Demo North.',
    {
      'zh-CN': '请使用 Demo North 等样例地点。',
      ko: 'Demo North 같은 예시 지점을 사용하세요.',
      ja: 'Demo Northなどのサンプル拠点を使用してください。',
    },
  ],
  [
    'Use a sample SKU.',
    {
      'zh-CN': '请使用样例 SKU。',
      ko: '예시 SKU를 사용하세요.',
      ja: 'サンプルSKUを使用してください。',
    },
  ],
  [
    'Check the UTC date (YYYY-MM-DD).',
    {
      'zh-CN': '请检查 UTC 日期（YYYY-MM-DD）。',
      ko: 'UTC 날짜(YYYY-MM-DD)를 확인하세요.',
      ja: 'UTC日付（YYYY-MM-DD）を確認してください。',
    },
  ],
  [
    'Repeated event reference. Check for a duplicate.',
    {
      'zh-CN': '出库编号重复，请核对是否重复录入。',
      ko: '출고 번호가 중복됩니다. 중복 입력을 확인하세요.',
      ja: '出庫番号が重複しています。二重入力を確認してください。',
    },
  ],
  [
    'Use EX- followed by 1–12 digits.',
    {
      'zh-CN': '请使用 EX- 加 1 至 12 位数字。',
      ko: 'EX- 다음에 숫자 1~12자리를 입력하세요.',
      ja: 'EX-の後に1～12桁の数字を入力してください。',
    },
  ],
  [
    'Use exactly the removal sample headers.',
    {
      'zh-CN': '请严格使用非销售出库样例的列名。',
      ko: '판매 외 출고 예시의 열 이름만 사용하세요.',
      ja: '出庫サンプルと同じ列名のみを使用してください。',
    },
  ],
  [
    'Same date. Confirm that the second export was taken later.',
    {
      'zh-CN': '日期相同，请确认第二份文件的导出时间更晚。',
      ko: '날짜가 같습니다. 두 번째 파일을 나중에 내보냈는지 확인하세요.',
      ja: '同じ日付です。2つ目のファイルが後で出力されたことを確認してください。',
    },
  ],
  [
    'Check movements between these two records before retrying.',
    {
      'zh-CN': '重试前请核对两次记录之间的库存变动。',
      ko: '재시도 전 두 기록 사이의 재고 이동을 확인하세요.',
      ja: '再試行の前に2つの記録間の在庫移動を確認してください。',
    },
  ],
  [
    'Review the submitted target and any skipped lines before retrying.',
    {
      'zh-CN': '重试前请核对提交的目标数量和跳过的行。',
      ko: '재시도 전 제출한 목표와 건너뛴 행을 확인하세요.',
      ja: '再試行の前に送信した目標とスキップされた行を確認してください。',
    },
  ],
  [
    'Check that the later export includes this location and SKU.',
    {
      'zh-CN': '检查后续导出是否包含此地点和 SKU。',
      ko: '후속 파일에 이 지점과 SKU가 포함되어 있는지 확인하세요.',
      ja: '後続ファイルにこの拠点とSKUが含まれるか確認してください。',
    },
  ],
  [
    'All compared targets match the later counts.',
    {
      'zh-CN': '所有参与对比的目标均与后续记录吻合。',
      ko: '대조한 모든 목표가 후속 수량과 일치합니다.',
      ja: '照合した目標はすべて後続の数量と一致しています。',
    },
  ],
  [
    'Review unmatched targets',
    { 'zh-CN': '核对未吻合的目标', ko: '불일치 목표 검토', ja: '一致しない目標を確認' },
  ],
  [
    'No edited or invalid quantities.',
    {
      'zh-CN': '没有变更或无效的数量。',
      ko: '변경 또는 오류 수량이 없습니다.',
      ja: '変更または無効な数量はありません。',
    },
  ],
  [
    'Review only edited or invalid rows',
    {
      'zh-CN': '仅查看有变更或无效的行',
      ko: '변경 또는 오류 행만 보기',
      ja: '変更または無効な行のみ表示',
    },
  ],
  ['Invalid target', { 'zh-CN': '目标无效', ko: '잘못된 목표', ja: '無効な目標' }],
  ['Unchanged target', { 'zh-CN': '与原数量相同', ko: '기존 수량과 동일', ja: '変更なし' }],
  ['Changed', { 'zh-CN': '有变更', ko: '변경', ja: '変更あり' }],
  ['Target review', { 'zh-CN': '目标数量核对', ko: '목표 수량 검토', ja: '目標数量の確認' }],
  [
    'Recorded minus target',
    { 'zh-CN': '后续记录减目标', ko: '후속 기록 − 목표', ja: '後続記録 − 目標' },
  ],
  [
    'Only valid targets are compared with later recorded on-hand counts. Check export scope and intervening movements. A match cannot prove an import succeeded.',
    {
      'zh-CN': '仅对比有效目标与后续在手记录。请核对导出范围及期间库存变动。吻合不能证明导入成功。',
      ko: '유효한 목표만 후속 보유 기록과 대조합니다. 내보낸 범위와 그사이의 재고 이동을 확인하세요. 일치만으로 가져오기 성공을 입증할 수 없습니다.',
      ja: '有効な目標のみ後続の手持記録と照合します。出力範囲とその間の在庫移動を確認してください。一致しても取り込み成功は証明できません。',
    },
  ],
  ['Follow-up date', { 'zh-CN': '后续日期', ko: '후속 날짜', ja: '後続日付' }],
  [
    'Choose a later synthetic All states export',
    {
      'zh-CN': '选择后续合成 All states 导出',
      ko: '후속 합성 All states 파일 선택',
      ja: '後続の架空のAll statesファイルを選択',
    },
  ],
  [
    'Different from both counts',
    { 'zh-CN': '与原数量和目标均不同', ko: '두 수량 모두와 다름', ja: '両方の数量と不一致' },
  ],
  ['Matches target', { 'zh-CN': '符合目标', ko: '목표와 일치', ja: '目標と一致' }],
  [
    'Still at original count',
    { 'zh-CN': '仍为原数量', ko: '기존 수량과 동일', ja: '元の数量のまま' },
  ],
  ['Missing follow-up row', { 'zh-CN': '缺少后续记录', ko: '후속 행 없음', ja: '後続の行なし' }],
  [
    'Compare recorded counts',
    { 'zh-CN': '核对后续记录', ko: '후속 기록 대조', ja: '後続記録と照合' },
  ],
  [
    'The follow-up date cannot precede the original date.',
    {
      'zh-CN': '后续日期不能早于原日期。',
      ko: '후속 날짜는 원래 날짜보다 빠를 수 없습니다.',
      ja: '後続日付は元の日付以降にしてください。',
    },
  ],
  [
    'No changed quantities here. If you intended a change, check On hand (new).',
    {
      'zh-CN': '未发现变更的数量。如需变更，请核对 On hand (new)。',
      ko: '수량 변경이 없습니다. 변경이 필요하면 On hand (new)를 확인하세요.',
      ja: '数量の変更はありません。変更する場合はOn hand (new)を確認してください。',
    },
  ],
  ['Proposed difference', { 'zh-CN': '拟变更差额', ko: '변경 예정 차이', ja: '変更予定差' }],
  ['No quantity change', { 'zh-CN': '数量未变', ko: '수량 변경 없음', ja: '数量変更なし' }],
  [
    'Invalid target · check the whole number on this line.',
    {
      'zh-CN': '目标无效，请核对该行整数。',
      ko: '목표가 잘못되었습니다. 이 행의 정수를 확인하세요.',
      ja: '目標が無効です。この行の整数を確認してください。',
    },
  ],
  ['No target entered', { 'zh-CN': '未填写目标', ko: '목표 미입력', ja: '目標の入力なし' }],
  [
    'Read-only comparison of On hand (current) and On hand (new). Keep the original count for verification. Blank targets are not zeros.',
    {
      'zh-CN':
        '只读对比 On hand (current) 和 On hand (new)。请保留原数量供核验。目标为空不表示零。',
      ko: 'On hand (current)와 On hand (new)를 읽기 전용으로 비교합니다. 검증을 위해 기존 수량을 유지하세요. 빈 목표는 0이 아닙니다.',
      ja: 'On hand (current)とOn hand (new)の読み取り専用比較です。検証のために元の数量を残してください。目標の空欄はゼロを意味しません。',
    },
  ],
  [
    'Proposed on-hand changes',
    { 'zh-CN': '拟变更的在手数量', ko: '보유 재고 변경안', ja: '手持在庫の変更案' },
  ],
  [
    'Open this file in Available by location',
    {
      'zh-CN': '用此文件按地点核对可售数量',
      ko: '이 파일을 지점별 판매 가능 수량에서 열기',
      ja: 'このファイルを拠点別の販売可能数で開く',
    },
  ],
  [
    'No matching cells in this selection.',
    {
      'zh-CN': '当前选择中没有符合条件的单元格。',
      ko: '선택 범위에 일치하는 셀이 없습니다.',
      ja: '選択範囲に該当するセルはありません。',
    },
  ],
  [
    'Check missing or invalid cells and reconcile negative quantities against location records.',
    {
      'zh-CN': '请补核空白或无效值，并对照地点记录检查负数。',
      ko: '누락되거나 잘못된 셀을 확인하고 음수를 지점 기록과 대조하세요.',
      ja: '空欄や無効な値を確認し、負数は拠点の記録と照合してください。',
    },
  ],
  [
    'Verify the location assignment in the source. Zero is a quantity, not an assignment status.',
    {
      'zh-CN': '请核对来源中的地点分配。零是数量，不能据此判断是否在该地点备货。',
      ko: '원본의 지점 할당을 확인하세요. 수량이 0이어도 지점 할당 여부는 알 수 없습니다.',
      ja: '元データで拠点の割り当てを確認してください。数量がゼロでも取扱いの有無は判断できません。',
    },
  ],
  [
    'Missing, invalid or negative',
    { 'zh-CN': '空白、无效或负数', ko: '누락, 오류 또는 음수', ja: '空欄・無効・負数' },
  ],
  [
    'All selected cells',
    { 'zh-CN': '全部所选单元格', ko: '선택한 모든 셀', ja: '選択したすべてのセル' },
  ],
  [
    'Review availability',
    { 'zh-CN': '筛选可售状态', ko: '판매 가능 상태 필터', ja: '販売可能状態の絞り込み' },
  ],
  [
    'No total. Check every selected location.',
    {
      'zh-CN': '无法合计。请核对各所选地点。',
      ko: '합계가 없습니다. 선택한 모든 지점을 확인하세요.',
      ja: '合計は表示できません。各選択拠点を確認してください。',
    },
  ],
  [
    'Selected locations only',
    { 'zh-CN': '仅所选地点', ko: '선택한 지점만', ja: '選択した拠点のみ' },
  ],
  [
    'Invalid quantity · check the source',
    {
      'zh-CN': '数量无效，请核对来源',
      ko: '잘못된 수량 · 원본 확인',
      ja: '数量が無効です。元データを確認',
    },
  ],
  [
    'Check a missing quantity',
    { 'zh-CN': '核对缺失数量', ko: '누락된 수량 확인', ja: '未入力の数量を確認' },
  ],
  ['Location columns', { 'zh-CN': '地点列', ko: '지점 열', ja: '拠点列' }],
  [
    'Select only location columns in a synthetic Available export. Use sample SKUs and names such as Demo North. No on-hand or incoming quantities are supplied.',
    {
      'zh-CN':
        '仅选择合成 Available 导出中的地点列。请使用样例 SKU 和 Demo North 等地点名。此格式不提供在手或在途数量。',
      ko: '합성 Available 파일에서 지점 열만 선택하세요. 예시 SKU와 Demo North 같은 지점명을 사용하세요. 보유 및 입고 예정 수량은 제공되지 않습니다.',
      ja: '架空のAvailableファイルの拠点列のみを選択してください。サンプルSKUとDemo Northなどの拠点名を使用します。手持・入荷予定数は含まれません。',
    },
  ],
  [
    'Choose a synthetic Available CSV',
    {
      'zh-CN': '选择合成 Available CSV',
      ko: '합성 Available CSV 선택',
      ja: '架空のAvailable CSVを選択',
    },
  ],
  [
    'Use sample available quantities',
    {
      'zh-CN': '使用可售数量样例',
      ko: '판매 가능 수량 예시 사용',
      ja: '販売可能数のサンプルを使う',
    },
  ],
  ['Not stocked', { 'zh-CN': '此地点不备货', ko: '재고 미취급', ja: '取扱いなし' }],
  [
    'Check selected locations',
    { 'zh-CN': '核对所选地点', ko: '선택한 지점 확인', ja: '選択した拠点を確認' },
  ],
  [
    'Available by location',
    { 'zh-CN': '按地点核对可售数量', ko: '지점별 판매 가능 수량', ja: '拠点別の販売可能数' },
  ],
  [
    'Select at least one listed location.',
    {
      'zh-CN': '请至少选择一个所列地点。',
      ko: '목록에서 지점을 하나 이상 선택하세요.',
      ja: '一覧から拠点を1つ以上選んでください。',
    },
  ],
  [
    'Use the Available sample with SKU and Demo location headers.',
    {
      'zh-CN': '请使用含 SKU 和 Demo 地点列的 Available 样例。',
      ko: 'SKU 및 Demo 지점 열이 있는 Available 예시를 사용하세요.',
      ja: 'SKUとDemo拠点列があるAvailableサンプルを使用してください。',
    },
  ],
  [
    'No rows in this selection. Show all rows to continue.',
    {
      'zh-CN': '所选范围内没有记录。选择全部盘点行可继续。',
      ko: '선택한 행이 없습니다. 전체 실사 행을 표시해 계속하세요.',
      ja: '該当する行がありません。すべての棚卸行を表示してください。',
    },
  ],
  [
    'Includes hidden rows. Blank quantities are unconfirmed. This file does not update inventory.',
    {
      'zh-CN': '包含筛选隐藏的行。空白数量未经确认。此文件不会更新库存。',
      ko: '숨긴 행도 포함합니다. 빈 수량은 미확인 상태입니다. 이 파일은 재고를 변경하지 않습니다.',
      ja: '非表示の行も含みます。空欄の数量は未確認です。在庫は更新されません。',
    },
  ],
  [
    'Download all count rows',
    { 'zh-CN': '下载全部盘点行', ko: '전체 실사 행 다운로드', ja: 'すべての棚卸行をダウンロード' },
  ],
  [
    'Recheck counts and intervening stock movements before adjusting records.',
    {
      'zh-CN': '调整前请复盘并核实期间的库存变动。',
      ko: '기록 조정 전 수량과 그사이 발생한 재고 이동을 확인하세요.',
      ja: '記録を変更する前に再集計し、その間の在庫移動を確認してください。',
    },
  ],
  [
    'Recount differences',
    { 'zh-CN': '复盘差异商品', ko: '차이 품목 재실사', ja: '差異商品を再確認' },
  ],
  [
    'Physical minus recorded',
    { 'zh-CN': '实盘减账面', ko: '실사 수량 − 장부 수량', ja: '実棚数 − 帳簿数' },
  ],
  [
    'This list stays fixed while you type. Select a filter again to refresh.',
    {
      'zh-CN': '输入时列表保持不变，重新选择筛选条件可刷新。',
      ko: '입력 중 목록은 고정됩니다. 필터를 다시 선택해 갱신하세요.',
      ja: '入力中は一覧が固定されます。絞り込みを選び直すと更新されます。',
    },
  ],
  [
    'Show all count rows',
    { 'zh-CN': '查看所有盘点行', ko: '전체 실사 행 보기', ja: 'すべての棚卸行を表示' },
  ],
  [
    'Show items to count',
    { 'zh-CN': '查看待盘商品', ko: '실사할 품목 보기', ja: '未確認の商品を表示' },
  ],
  [
    'Still to count or correct',
    { 'zh-CN': '待盘或待更正', ko: '실사 또는 수정 필요', ja: '未確認または要修正' },
  ],
  [
    'Enter a whole number of zero or more. Leave blank if not counted.',
    {
      'zh-CN': '请填写非负整数，未盘点请留空。',
      ko: '0 이상의 정수를 입력하세요. 실사 전이면 비워 두세요.',
      ja: '0以上の整数を入力してください。未棚卸なら空欄にしてください。',
    },
  ],
  ['Count entered', { 'zh-CN': '已录入实盘数', ko: '실사 수량 입력됨', ja: '棚卸数入力済み' }],
  ['Counted zero', { 'zh-CN': '实盘为零', ko: '실사 수량 0', ja: '棚卸数ゼロ' }],
  ['Not counted', { 'zh-CN': '尚未盘点', ko: '미실사', ja: '未棚卸' }],
  ['Physical quantity', { 'zh-CN': '实盘数量', ko: '실사 수량', ja: '実棚数' }],
  [
    'Only exported rows at this location. Leave uncounted items blank. Enter 0 only after checking. Changing the date, location or file clears these entries. Recorded inventory stays unchanged.',
    {
      'zh-CN':
        '只核对此地点的导出行。未盘点请留空，确认无货后才填 0。更改日期、地点或文件会清空输入，不会修改库存记录。',
      ko: '이 지점의 내보낸 행만 확인합니다. 미실사 항목은 비워 두고 확인 후에만 0을 입력하세요. 날짜, 지점 또는 파일 변경 시 입력이 지워집니다. 기록된 재고는 바뀌지 않습니다.',
      ja: 'この拠点の出力行のみ対象です。未確認は空欄のまま、確認後にのみ0を入力してください。日付・拠点・ファイルを変えると入力が消えます。記録済み在庫は変更しません。',
    },
  ],
  ['Physical stock take', { 'zh-CN': '实物盘点', ko: '재고 실사 대조', ja: '実地棚卸の照合' }],
  [
    'Estimated cover was below lead time · review deliveries',
    {
      'zh-CN': '当时预计库存覆盖天数短于交期，复核到货记录',
      ko: '당시 예상 재고 유지 기간이 조달 기간보다 짧았음 · 입고 기록 확인',
      ja: '当時の推定在庫日数が調達期間未満・入荷履歴を確認',
    },
  ],
  [
    'Zero on hand · review receipt records',
    {
      'zh-CN': '当时在手为零，复核收货记录',
      ko: '당시 보유 재고 0 · 입고 기록 검토',
      ja: '当時の手持在庫ゼロ・入荷記録を確認',
    },
  ],
  [
    'Print stock sheet',
    { 'zh-CN': '打印库存核对表', ko: '재고 확인표 인쇄', ja: '在庫確認表を印刷' },
  ],
  [
    'Download stock CSV',
    { 'zh-CN': '下载库存 CSV', ko: '재고 CSV 다운로드', ja: '在庫CSVをダウンロード' },
  ],
  ['Week-end count', { 'zh-CN': '周末盘点数', ko: '주 종료일 재고', ja: '週末在庫数' }],
  [
    'Dated count · cover comparison unavailable',
    {
      'zh-CN': '已有当日盘点，覆盖天数与交期无法比较',
      ko: '기준일 수량 있음 · 조달 기간과 비교 불가',
      ja: '当日の在庫数あり・調達期間との比較不可',
    },
  ],
  [
    'Estimated cover below lead time · check delivery',
    {
      'zh-CN': '预计库存覆盖天数短于交期，请核对到货',
      ko: '예상 재고 유지 기간이 조달 기간보다 짧음 · 입고 일정 확인',
      ja: '推定在庫日数が調達期間未満・入荷を確認',
    },
  ],
  [
    'Zero on hand · check inbound',
    {
      'zh-CN': '在手为零，请核对入库',
      ko: '보유 재고 0 · 입고 확인',
      ja: '手持在庫ゼロ・入荷を確認',
    },
  ],
  [
    'Count from another date',
    {
      'zh-CN': '非当周截止日盘点',
      ko: '주 종료일과 다른 날짜의 수량',
      ja: '週末日とは別の日の在庫数',
    },
  ],
  ['Verify count date', { 'zh-CN': '核对盘点日期', ko: '재고 조사일 확인', ja: '棚卸日を確認' }],
  [
    'Verify missing count',
    { 'zh-CN': '补核库存数量', ko: '누락된 수량 확인', ja: '未入力の在庫数を確認' },
  ],
  ['No row this week', { 'zh-CN': '本周缺行', ko: '이번 주 행 없음', ja: '今週の行なし' }],
  ['Sales before refunds', { 'zh-CN': '退款前销售额', ko: '환불 전 매출액', ja: '返金前売上高' }],
  ['On-hand count', { 'zh-CN': '在手库存', ko: '보유 재고', ja: '手持在庫数' }],
  ['Net units shipped', { 'zh-CN': '净发货量', ko: '순출고량', ja: '純出荷数' }],
  [
    'Reported SKUs only. Net units are shipments less returns. Net sales are sales less refunds (USD).',
    {
      'zh-CN': '仅计有记录的 SKU。净发货量为发货减退货，净销售额为销售减退款（美元）。',
      ko: '보고된 SKU만 집계합니다. 순출고량은 출고량에서 반품량을, 순매출액은 매출액에서 환불액을 뺀 값입니다(USD).',
      ja: '報告されたSKUのみ。純出荷数は出荷数から返品数を、純売上高は売上高から返金額を引いた値です（米ドル）。',
    },
  ],
  [
    'Weekly stock sheet',
    { 'zh-CN': '每周库存核对表', ko: '주간 재고 확인표', ja: '週間在庫確認表' },
  ],
  [
    'All requested quantities covered',
    {
      'zh-CN': '上报数量满足全部需求',
      ko: '요청 수량 모두 충족',
      ja: '全商品の希望数を満たします',
    },
  ],
  [
    'Review locations and shortfalls',
    { 'zh-CN': '核对地点与缺口', ko: '지점 및 부족 수량 확인', ja: '拠点と不足数を確認' },
  ],
  [
    'No location reports enough for all items.',
    {
      'zh-CN': '没有地点的上报库存能满足全部商品需求。',
      ko: '모든 상품의 수량을 충족하는 지점이 없습니다.',
      ja: 'すべての商品の希望数を満たす拠点はありません。',
    },
  ],
  [
    'Clear requested quantities',
    { 'zh-CN': '清空所需数量', ko: '요청 수량 지우기', ja: '希望数量をクリア' },
  ],
  ['Requested units', { 'zh-CN': '所需件数', ko: '요청 수량', ja: '希望数量' }],
  [
    'Enter quantities for at least two SKUs. Leave other items blank. Edits also update the individual checks.',
    {
      'zh-CN': '请为至少两个 SKU 输入数量，其他留空。修改会同步到单品核对。',
      ko: 'SKU 두 개 이상에 수량을 입력하고 나머지는 비워 두세요. 개별 확인에도 반영됩니다.',
      ja: '2つ以上のSKUの数量を入力し、他は空欄にしてください。個別の確認にも反映されます。',
    },
  ],
  [
    'Check items together',
    { 'zh-CN': '合并核对商品', ko: '여러 상품 함께 확인', ja: '商品をまとめて確認' },
  ],
  ['Check pickup quantity', { 'zh-CN': '核对自提数量', ko: '수령 수량 확인', ja: '受取数を確認' }],
  [
    'Smallest verified gap',
    { 'zh-CN': '已核实的最小缺口', ko: '확인된 최소 부족 수량', ja: '確認できた最小の不足数' },
  ],
  [
    'Locations with enough reported units',
    {
      'zh-CN': '上报数量足够的地点',
      ko: '보고된 수량이 충분한 지점',
      ja: '報告数が希望数を満たす拠点',
    },
  ],
  [
    'No confirmed match. Check incomplete or inconsistent counts.',
    {
      'zh-CN': '尚无可确认的地点。请核对缺失或不一致的数量。',
      ko: '확인된 지점이 없습니다. 누락되거나 불일치하는 수량을 확인하세요.',
      ja: '該当する拠点を確認できません。数量の欠落や不一致を確認してください。',
    },
  ],
  [
    'No single location in this file has enough available units.',
    {
      'zh-CN': '此文件中没有单个地点的可售数量足够。',
      ko: '이 파일에서 단독으로 수량을 충족하는 지점이 없습니다.',
      ja: 'このファイル内に単独で希望数を満たす拠点はありません。',
    },
  ],
  ['Verify counts first', { 'zh-CN': '请先核对数量', ko: '수량 먼저 확인', ja: '数量を先に確認' }],
  ['Short by {gap}', { 'zh-CN': '还差 {gap} 件', ko: '{gap}개 부족', ja: 'あと{gap}点不足' }],
  [
    'Enough reported available units',
    {
      'zh-CN': '上报可售数量足够',
      ko: '보고된 판매 가능 수량 충분',
      ja: '報告された販売可能数は十分です',
    },
  ],
  [
    'Confirm current stock and pickup eligibility with the location.',
    {
      'zh-CN': '请向门店确认最新库存及自提条件。',
      ko: '지점에 현재 재고와 수령 가능 여부를 확인하세요.',
      ja: '最新の在庫と受け取りの可否を拠点に確認してください。',
    },
  ],
  [
    'Enter a positive whole number up to 9007199254740991.',
    {
      'zh-CN': '请输入不超过 9007199254740991 的正整数。',
      ko: '9007199254740991 이하의 양의 정수를 입력하세요.',
      ja: '9007199254740991 以下の正の整数を入力してください。',
    },
  ],
  [
    'Pickup quantity at one location',
    { 'zh-CN': '单店自提数量', ko: '한 지점에서 수령할 수량', ja: '1拠点での受取希望数' },
  ],
  [
    'Negative count. Check this location’s recent movements before relying on the total.',
    {
      'zh-CN': '数量为负。使用合计前，请先核对此地点最近的库存变动。',
      ko: '수량이 음수입니다. 합계를 사용하기 전에 이 지점의 최근 재고 변동을 확인하세요.',
      ja: '数量がマイナスです。合計を使う前にこの拠点の直近の在庫変動を確認してください。',
    },
  ],
  [
    'No total. Check missing or invalid locations below.',
    {
      'zh-CN': '无法合计。请核对下方缺失或有误的地点。',
      ko: '합계가 없습니다. 아래 지점의 누락 또는 오류를 확인하세요.',
      ja: '合計は表示できません。以下の拠点の欠落やエラーを確認してください。',
    },
  ],
  [
    'Reported totals for {count} locations in this file',
    {
      'zh-CN': '文件中 {count} 个地点的上报合计',
      ko: '파일에 있는 지점 {count}곳의 보고 합계',
      ja: 'ファイル内の{count}拠点の報告合計',
    },
  ],
  [
    'Count date entered for this file',
    {
      'zh-CN': '此文件填写的盘点日期',
      ko: '이 파일에 입력한 실사일',
      ja: 'このファイルに入力した棚卸日',
    },
  ],
  ['Selected location', { 'zh-CN': '所选地点', ko: '선택한 지점', ja: '選択した拠点' }],
  [
    'No row for this SKU. Check the export scope.',
    {
      'zh-CN': '此 SKU 无记录。请核对导出范围。',
      ko: '이 SKU의 행이 없습니다. 내보내기 범위를 확인하세요.',
      ja: 'このSKUの行がありません。出力範囲を確認してください。',
    },
  ],
  ['Compare locations', { 'zh-CN': '对比各地点', ko: '지점별 비교', ja: '拠点別に比較' }],
  [
    'Missing inventory CSV headers on line',
    {
      'zh-CN': '库存 CSV 缺少表头，行号',
      ko: '재고 CSV 헤더 누락 · 행',
      ja: '在庫CSVのヘッダーなし · 行',
    },
  ],
  [
    'Check open orders before reordering. This count cannot confirm all orders.',
    {
      'zh-CN': '补货前请核对未结订单。此数量无法确认所有订单。',
      ko: '재주문 전에 미결 주문을 확인하세요. 이 수량으로 모든 주문을 확인할 수 없습니다.',
      ja: '再発注前に未完了の注文を確認してください。この数量だけでは全注文を確認できません。',
    },
  ],
  [
    'Confirm the arrival date and receipt before counting these as available.',
    {
      'zh-CN': '先核实到货日期及收货情况，再计入可售数量。',
      ko: '도착일과 입고 여부를 확인한 후 판매 가능 수량에 포함하세요.',
      ja: '到着日と入荷を確認してから販売可能数に含めてください。',
    },
  ],
  ['Incoming units', { 'zh-CN': '在途数量', ko: '입고 예정 수량', ja: '入荷予定数' }],
  [
    'Available + committed + unavailable',
    {
      'zh-CN': '可售 + 已分配 + 不可售',
      ko: '판매 가능 + 배정 + 판매 불가',
      ja: '販売可能 + 引当済み + 販売不可',
    },
  ],
  [
    'Include committed and unavailable counts to check the balance.',
    {
      'zh-CN': '请补充已分配及不可售数量以核对合计。',
      ko: '배정 수량과 판매 불가 수량을 추가해 합계를 확인하세요.',
      ja: '合計を確認するには引当済みと販売不可の数量が必要です。',
    },
  ],
  [
    'Check source counts. On hand minus the three states is {difference}.',
    {
      'zh-CN': '请核对来源数量。在手减去三项合计为 {difference}。',
      ko: '원본 수량을 확인하세요. 보유 수량에서 세 상태의 합을 빼면 {difference}입니다.',
      ja: '元の数量を確認してください。手持数から3項目の合計を引くと {difference} です。',
    },
  ],
  ['Counts match', { 'zh-CN': '数量相符', ko: '수량 일치', ja: '数量一致' }],
  [
    'Check {column} on CSV line {line}. Use a nonnegative whole number or leave blank.',
    {
      'zh-CN': '请核对 CSV 第 {line} 行的 {column}。请填非负整数或留空。',
      ko: 'CSV {line}행의 {column}을 확인하세요. 음이 아닌 정수를 입력하거나 비워 두세요.',
      ja: 'CSVの{line}行目の{column}を確認してください。0以上の整数を入力するか空欄にしてください。',
    },
  ],
  ['Unavailable units', { 'zh-CN': '不可售数量', ko: '판매 불가 수량', ja: '販売不可' }],
  ['Committed units', { 'zh-CN': '已分配数量', ko: '배정 수량', ja: '引当済み' }],
  [
    'On hand − available',
    { 'zh-CN': '在手 − 可售', ko: '보유 − 판매 가능', ja: '手持 − 販売可能' },
  ],
  [
    'Available exceeds on hand. Verify both counts.',
    {
      'zh-CN': '可售数量超过在手数量。请核对两项计数。',
      ko: '판매 가능 수량이 보유 수량보다 많습니다. 두 수량을 확인하세요.',
      ja: '販売可能数が手持数を超えています。両方の数量を確認してください。',
    },
  ],
  [
    'Stock on hand but none available. Check reservations before promising pickup.',
    {
      'zh-CN': '有在手库存但无可售数量。承诺自提前请核对预留情况。',
      ko: '보유 재고는 있지만 판매 가능 수량은 없습니다. 픽업을 약속하기 전에 예약을 확인하세요.',
      ja: '手持在庫はありますが販売可能数はゼロです。受け取りを約束する前に取り置きを確認してください。',
    },
  ],
  [
    'Negative availability. Check allocations and the latest count.',
    {
      'zh-CN': '可售为负。请核对分配情况及最新盘点。',
      ko: '판매 가능 수량이 음수입니다. 배정 내역과 최신 실사를 확인하세요.',
      ja: '販売可能数がマイナスです。引当と最新の棚卸を確認してください。',
    },
  ],
  ['Check before selling', { 'zh-CN': '销售前核对', ko: '판매 전 확인', ja: '販売前に確認' }],
  [
    'Invalid text encoding. Export the inventory CSV as UTF-8.',
    {
      'zh-CN': '文本编码无效。请以 UTF-8 导出库存 CSV。',
      ko: '텍스트 인코딩이 잘못되었습니다. 재고 CSV를 UTF-8로 내보내세요.',
      ja: '文字コードが無効です。在庫CSVをUTF-8で出力してください。',
    },
  ],
  [
    'Row errors ({count}). Showing the first issue on each of {shown} rows.',
    {
      'zh-CN': '共 {count} 行有误。以下列出前 {shown} 行各自的首个问题。',
      ko: '오류가 있는 행은 총 {count}개입니다. 앞의 {shown}개 행에서 각각 첫 번째 문제를 표시합니다.',
      ja: 'エラーのある行は計 {count} 行です。先頭の {shown} 行について、各行の最初の問題を表示します。',
    },
  ],
  [
    'Review returns and refunds',
    { 'zh-CN': '核对退货与退款', ko: '반품 및 환불 확인', ja: '返品と返金の確認' },
  ],
  [
    'Only one total is positive for each SKU below. Weekly totals cannot match orders or show why.',
    {
      'zh-CN': '以下 SKU 本周仅退货件数或退款金额大于零。周汇总无法匹配订单或确定原因。',
      ko: '아래 SKU는 이번 주 반품 수량과 환불액 중 하나만 0보다 큽니다. 주간 합계만으로는 주문을 연결하거나 원인을 알 수 없습니다.',
      ja: '以下のSKUは、この週の返品数と返金額の片方だけが正の値です。週別の集計だけでは注文の照合や原因の特定はできません。',
    },
  ],
  [
    'Check exchange records and refund dates.',
    {
      'zh-CN': '核对换货记录和退款日期。',
      ko: '교환 내역과 환불일을 확인하세요.',
      ja: '交換記録と返金日を確認してください。',
    },
  ],
  [
    'Check price adjustments and return dates.',
    {
      'zh-CN': '核对调价记录和退货日期。',
      ko: '가격 조정 내역과 반품일을 확인하세요.',
      ja: '価格調整の記録と返品日を確認してください。',
    },
  ],
  [
    'Reported SKU margins',
    { 'zh-CN': '已上报 SKU 的毛利', ko: '보고된 SKU별 매출총이익', ja: '報告済みSKU別の粗利益' },
  ],
  [
    'SKUs with gross losses',
    { 'zh-CN': '毛利为负的 SKU 数', ko: '매출총손실 발생 SKU 수', ja: '粗利益が赤字のSKU数' },
  ],
  [
    'Check refund dates and cost reversals before changing prices.',
    {
      'zh-CN': '调价前先核对退款日期和成本冲回记录。',
      ko: '가격을 변경하기 전에 환불 날짜와 원가 환입 내역을 확인하세요.',
      ja: '価格変更の前に返金日と原価の戻し入れを確認してください。',
    },
  ],
  [
    'Check discounts and recorded costs against selling prices.',
    {
      'zh-CN': '对照售价核查折扣和已记录的成本。',
      ko: '판매가와 할인액 및 기록된 원가를 대조하세요.',
      ja: '販売価格と割引額、記録された原価を照合してください。',
    },
  ],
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
    'This Shopify All states file contains stock counts for a point in time. Open this file in the inventory preview to replace the previous preview. For weekly metrics, use',
    {
      'zh-CN':
        '此 Shopify All states 文件是某一时点的库存盘点。在库存预览中打开此文件将替换原预览。每周指标请使用',
      ko: '이 Shopify All states 파일은 특정 시점의 재고입니다. 재고 미리보기에서 이 파일을 열면 이전 미리보기가 대체됩니다. 주간 지표용 파일',
      ja: 'このShopify All statesファイルは一時点の在庫数です。このファイルを在庫プレビューで開くと、以前のプレビューが置き換わります。週次指標用のファイル',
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
  ['week', { 'zh-CN': '周', ko: '주', ja: '週' }],
  ['vs', { 'zh-CN': '对比', ko: '대비', ja: '対' }],
  ['follow-up', { 'zh-CN': '跟进', ko: '후속 조치', ja: 'の確認事項' }],
  ['Revenue', { 'zh-CN': '营收', ko: '매출', ja: '売上高' }],
  ['Orders', { 'zh-CN': '订单', ko: '주문', ja: '注文' }],
  ['In store', { 'zh-CN': '门店', ko: '매장', ja: '店頭' }],
  ['Social', { 'zh-CN': '社交平台', ko: '소셜', ja: 'SNS' }],
  ['Best seller', { 'zh-CN': '畅销商品', ko: '인기 상품', ja: '売れ筋' }],
  ['High margin', { 'zh-CN': '高毛利率', ko: '높은 이익률', ja: '高粗利率' }],
  ['Low stock', { 'zh-CN': '库存偏低', ko: '재고 부족', ja: '在庫僅少' }],
  ['Open dashboard', { 'zh-CN': '打开看板', ko: '대시보드 열기', ja: 'ダッシュボードを開く' }],
  ['Try the live demo', { 'zh-CN': '试用演示', ko: '데모 체험', ja: 'デモを試す' }],
  ['Explore the preview', { 'zh-CN': '查看预览', ko: '미리보기', ja: 'プレビュー' }],
  ['Try demo login', { 'zh-CN': '试用演示登录', ko: '데모 로그인 체험', ja: 'デモログインを試す' }],
  [
    'Retail analytics for small businesses',
    { 'zh-CN': '小型商家零售分析', ko: '소규모 매장 분석', ja: '小規模店舗の分析' },
  ],
  [
    'Turn messy sales CSVs into clear decisions for revenue, margin, products, and inventory.',
    {
      'zh-CN': '从销售 CSV 掌握营收、毛利率、商品和库存情况。',
      ko: '판매 CSV로 매출, 이익률, 상품 및 재고를 파악하세요.',
      ja: '販売CSVから売上、粗利率、商品、在庫の状況を把握できます。',
    },
  ],
  [
    'View dashboard preview',
    { 'zh-CN': '看板预览', ko: '대시보드 미리보기', ja: 'ダッシュボードのプレビュー' },
  ],
  [
    'Retail analytics dashboard for CSV-first small retailers.',
    {
      'zh-CN': '面向小型商家的 CSV 零售分析看板。',
      ko: '소규모 매장을 위한 CSV 분석 대시보드.',
      ja: '小規模店舗向けCSV分析ダッシュボード。',
    },
  ],
  [
    'Help and legal',
    { 'zh-CN': '帮助与法律信息', ko: '도움말 및 법적 고지', ja: 'ヘルプと法的情報' },
  ],
  ['Help', { 'zh-CN': '帮助', ko: '도움말', ja: 'ヘルプ' }],
  ['Privacy', { 'zh-CN': '隐私', ko: '개인정보', ja: 'プライバシー' }],
  ['Terms', { 'zh-CN': '条款', ko: '약관', ja: '規約' }],
  ['TillTally home', { 'zh-CN': 'TillTally 首页', ko: 'TillTally 홈', ja: 'TillTally ホーム' }],
  ['Landing', { 'zh-CN': '首页', ko: '홈', ja: 'ホーム' }],
  ['Deployment', { 'zh-CN': '部署', ko: '배포', ja: 'デプロイ' }],
  ['View deployment guide', { 'zh-CN': '查看部署指南', ko: '배포 가이드 보기', ja: '導入ガイド' }],
  ['Go to login', { 'zh-CN': '前往登录', ko: '로그인하기', ja: 'ログインへ' }],
  ['Static preview', { 'zh-CN': '静态预览', ko: '정적 미리보기', ja: '静的プレビュー' }],
  ['Demo login', { 'zh-CN': '演示登录', ko: '데모 로그인', ja: 'デモログイン' }],
  ['Email', { 'zh-CN': '邮箱', ko: '이메일', ja: 'メールアドレス' }],
  ['Password', { 'zh-CN': '密码', ko: '비밀번호', ja: 'パスワード' }],
  ['Sample data', { 'zh-CN': '示例数据', ko: '샘플 데이터', ja: 'サンプルデータ' }],
  ['Sales trend', { 'zh-CN': '销售趋势', ko: '판매 추이', ja: '売上推移' }],
  ['30 days', { 'zh-CN': '30 天', ko: '30일', ja: '30日' }],
  ['Channel revenue', { 'zh-CN': '渠道营收', ko: '채널 매출', ja: 'チャネル別売上' }],
  ['Product signals', { 'zh-CN': '商品动态', ko: '상품 지표', ja: '商品動向' }],
  [
    'Unable to load inventory insights',
    { 'zh-CN': '无法载入库存分析', ko: '재고 분석 로드 실패', ja: '在庫分析の読込失敗' },
  ],
  ['Inventory', { 'zh-CN': '库存', ko: '재고', ja: '在庫' }],
  ['Risk overview', { 'zh-CN': '风险概览', ko: '위험 요약', ja: 'リスク概要' }],
  ['inventory health', { 'zh-CN': '库存状况', ko: '재고 현황', ja: '在庫状況' }],
  [
    'Select a business to view inventory risk',
    {
      'zh-CN': '选择商家查看库存风险',
      ko: '재고 위험을 확인할 사업장 선택',
      ja: '事業者を選択して在庫リスクを確認',
    },
  ],
  ['Generated', { 'zh-CN': '生成时间', ko: '생성일', ja: '作成日時' }],
  [
    'Create or select a business to view inventory insights.',
    {
      'zh-CN': '请创建或选择商家查看库存分析。',
      ko: '사업장을 만들거나 선택해 재고 분석을 확인하세요.',
      ja: '事業者を作成または選択して在庫分析を確認してください。',
    },
  ],
  ['Retry', { 'zh-CN': '重试', ko: '재시도', ja: '再試行' }],
  [
    'Loading inventory summary',
    { 'zh-CN': '正在载入库存摘要', ko: '재고 요약 로드 중', ja: '在庫概要を読込中' },
  ],
  ['Products', { 'zh-CN': '商品', ko: '상품', ja: '商品' }],
  ['Inventory actions', { 'zh-CN': '库存处理', ko: '재고 관리', ja: '在庫対応' }],
  [
    'Prioritise reorder, markdown, and stock-control work from the latest risk scan.',
    {
      'zh-CN': '按最新风险排查结果安排补货、降价和库存管理。',
      ko: '최근 위험 분석에 따라 재주문, 가격 인하, 재고 관리 순서를 정하세요.',
      ja: '最新のリスク評価から再発注、値下げ、在庫管理の優先順位を決めます。',
    },
  ],
  [
    'Sales pace uses the last',
    {
      'zh-CN': '销售速度统计最近',
      ko: '판매 속도 산정 기간 · 최근',
      ja: '販売ペースの集計期間 · 直近',
    },
  ],
  ['days.', { 'zh-CN': '天。', ko: '일.', ja: '日。' }],
  [
    'No inventory risk detected for the current business.',
    {
      'zh-CN': '当前商家未发现库存风险。',
      ko: '현재 사업장의 재고 위험이 없습니다.',
      ja: 'この事業者に在庫リスクはありません。',
    },
  ],
  [
    'No products in this group.',
    {
      'zh-CN': '本组无商品。',
      ko: '이 그룹에 상품이 없습니다.',
      ja: 'このグループに商品はありません。',
    },
  ],
  ['Uncategorised', { 'zh-CN': '未分类', ko: '미분류', ja: '未分類' }],
  ['Stock', { 'zh-CN': '库存', ko: '재고', ja: '在庫' }],
  ['30-day units', { 'zh-CN': '30 天销量', ko: '30일 판매량', ja: '30日販売数' }],
  ['Sales pace', { 'zh-CN': '销售速度', ko: '판매 속도', ja: '販売ペース' }],
  ['Runway', { 'zh-CN': '可售天数', ko: '재고 지속 일수', ja: '在庫日数' }],
  ['Recent sale', { 'zh-CN': '最近销售', ko: '최근 판매', ja: '直近の販売' }],
  ['Product', { 'zh-CN': '商品', ko: '상품', ja: '商品' }],
  ['Margin', { 'zh-CN': '毛利率', ko: '이익률', ja: '粗利率' }],
  ['Units', { 'zh-CN': '数量', ko: '수량', ja: '数量' }],
  ['Status', { 'zh-CN': '状态', ko: '상태', ja: '状態' }],
  ['Units sold', { 'zh-CN': '销量', ko: '판매량', ja: '販売数' }],
  [
    'Unable to load products',
    { 'zh-CN': '无法载入商品', ko: '상품 로드 실패', ja: '商品の読込失敗' },
  ],
  ['Performance', { 'zh-CN': '业绩', ko: '실적', ja: '実績' }],
  ['product ranking', { 'zh-CN': '商品排名', ko: '상품 순위', ja: '商品順位' }],
  [
    'Select a business to view products',
    { 'zh-CN': '选择商家查看商品', ko: '상품을 볼 사업장 선택', ja: '事業者を選択して商品を表示' },
  ],
  ['Search products', { 'zh-CN': '搜索商品', ko: '상품 검색', ja: '商品検索' }],
  [
    'Search SKU, product, vendor',
    {
      'zh-CN': '搜索 SKU、商品、供应商',
      ko: 'SKU, 상품, 공급사 검색',
      ja: 'SKU、商品、仕入先を検索',
    },
  ],
  [
    'Filter by category',
    { 'zh-CN': '按类别筛选', ko: '카테고리 필터', ja: 'カテゴリーで絞り込み' },
  ],
  ['Category', { 'zh-CN': '类别', ko: '카테고리', ja: 'カテゴリー' }],
  ['Filter by status', { 'zh-CN': '按状态筛选', ko: '상태 필터', ja: '状態で絞り込み' }],
  ['All status', { 'zh-CN': '全部状态', ko: '전체 상태', ja: '全状態' }],
  ['Sort products', { 'zh-CN': '商品排序', ko: '상품 정렬', ja: '商品の並べ替え' }],
  ['Desc', { 'zh-CN': '降序', ko: '내림차순', ja: '降順' }],
  ['Asc', { 'zh-CN': '升序', ko: '오름차순', ja: '昇順' }],
  [
    'Create or select a business to view product performance.',
    {
      'zh-CN': '创建或选择商家查看商品表现。',
      ko: '사업장을 만들거나 선택해 상품 실적을 확인하세요.',
      ja: '事業者を作成または選択して商品実績を確認してください。',
    },
  ],
  [
    'No products match the current filters.',
    {
      'zh-CN': '无符合筛选条件的商品。',
      ko: '필터에 맞는 상품이 없습니다.',
      ja: '条件に合う商品はありません。',
    },
  ],
  ['products - Page', { 'zh-CN': '种商品 · 页码', ko: '개 상품 · 페이지', ja: '商品 · ページ' }],
  ['Loading products', { 'zh-CN': '正在载入商品', ko: '상품 로드 중', ja: '商品を読込中' }],
  ['Previous', { 'zh-CN': '上一页', ko: '이전', ja: '前へ' }],
  ['Next', { 'zh-CN': '下一页', ko: '다음', ja: '次へ' }],
  ['No status', { 'zh-CN': '无状态', ko: '상태 없음', ja: '状態なし' }],
  ['ABC class', { 'zh-CN': 'ABC 分级', ko: 'ABC 등급', ja: 'ABC分類' }],
  [
    'Unable to load saved reports.',
    {
      'zh-CN': '无法载入已保存报表。',
      ko: '저장된 보고서 로드 실패.',
      ja: '保存済みレポートの読込失敗。',
    },
  ],
  [
    'Unable to interpret that question right now.',
    {
      'zh-CN': '暂时无法解析问题。',
      ko: '현재 질문을 해석할 수 없습니다.',
      ja: '現在質問を解釈できません。',
    },
  ],
  [
    'Unable to run this analysis right now.',
    { 'zh-CN': '暂时无法运行分析。', ko: '현재 분석할 수 없습니다.', ja: '現在分析できません。' },
  ],
  ['Untitled report', { 'zh-CN': '未命名报表', ko: '제목 없는 보고서', ja: '無題のレポート' }],
  [
    'Unable to save this report.',
    { 'zh-CN': '无法保存报表。', ko: '보고서 저장 실패.', ja: 'レポートの保存失敗。' },
  ],
  [
    'Unable to duplicate this report.',
    { 'zh-CN': '无法复制报表。', ko: '보고서 복제 실패.', ja: 'レポートの複製失敗。' },
  ],
  [
    'Unable to delete this report.',
    { 'zh-CN': '无法删除报表。', ko: '보고서 삭제 실패.', ja: 'レポートの削除失敗。' },
  ],
  [
    'Unable to save a new report version.',
    { 'zh-CN': '无法保存新版本。', ko: '새 버전 저장 실패.', ja: '新しい版を保存できません。' },
  ],
  [
    'Describe only what you want to change. The current plan stays in context.',
    {
      'zh-CN': '只需说明要修改的内容，保留当前方案。',
      ko: '현재 계획은 유지됩니다. 변경할 내용만 설명하세요.',
      ja: '現在の計画を保持します。変更点のみ記入してください。',
    },
  ],
  ['Enter', { 'zh-CN': '输入', ko: '입력', ja: '入力' }],
  ['Guided analytics', { 'zh-CN': '引导式分析', ko: '안내형 분석', ja: 'ガイド付き分析' }],
  ['Ask TillTally', { 'zh-CN': '智能问答', ko: '질문하기', ja: '質問する' }],
  [
    'Turn a question about',
    { 'zh-CN': '将问题转为分析，商家', ko: '질문 분석 대상', ja: '質問の分析対象' },
  ],
  [
    'into a reviewable, read-only analysis.',
    {
      'zh-CN': '，生成可复核的只读分析。',
      ko: '검토 가능한 읽기 전용 분석을 만듭니다.',
      ja: '確認可能な読取専用の分析を作成します。',
    },
  ],
  [
    'Select a business before asking a question.',
    {
      'zh-CN': '提问前请先选择商家。',
      ko: '먼저 사업장을 선택하세요.',
      ja: '先に事業者を選択してください。',
    },
  ],
  ['Saved reports', { 'zh-CN': '已保存报表', ko: '저장된 보고서', ja: '保存済みレポート' }],
  ['New question', { 'zh-CN': '新问题', ko: '새 질문', ja: '新しい質問' }],
  [
    'Select a business first',
    { 'zh-CN': '请先选择商家', ko: '사업장을 먼저 선택하세요', ja: '事業者を選択' },
  ],
  [
    'Ask TillTally keeps every question and result inside the active business.',
    {
      'zh-CN': '问题和结果仅限当前商家。',
      ko: '질문과 결과는 현재 사업장에만 저장됩니다.',
      ja: '質問と結果は現在の事業者内に限定されます。',
    },
  ],
  ['Refinement', { 'zh-CN': '调整', ko: '수정', ja: '調整' }],
  ['Question', { 'zh-CN': '问题', ko: '질문', ja: '質問' }],
  [
    'What should change?',
    { 'zh-CN': '如何调整？', ko: '무엇을 바꿀까요?', ja: '変更点は何ですか？' },
  ],
  [
    'What do you want to understand?',
    { 'zh-CN': '想了解什么？', ko: '무엇이 궁금하세요?', ja: '知りたいことは何ですか？' },
  ],
  [
    'The validated current plan remains in context. Describe only the adjustment.',
    {
      'zh-CN': '保留已验证方案，只需说明调整内容。',
      ko: '검증된 계획을 유지합니다. 수정 사항만 설명하세요.',
      ja: '検証済み計画を保持します。変更点のみ記入してください。',
    },
  ],
  [
    'Ask about revenue, margin, orders, products, channels, or inventory risk.',
    {
      'zh-CN': '可查询营收、毛利率、订单、商品、渠道或库存风险。',
      ko: '매출, 이익률, 주문, 상품, 채널 또는 재고 위험을 질문하세요.',
      ja: '売上、粗利率、注文、商品、チャネル、在庫リスクについて質問できます。',
    },
  ],
  [
    'Business analytics question',
    { 'zh-CN': '经营分析问题', ko: '경영 분석 질문', ja: '経営分析の質問' },
  ],
  [
    'For example: Compare revenue by channel this month',
    {
      'zh-CN': '例如：比较本月各渠道营收',
      ko: '예시 · 이번 달 채널별 매출 비교',
      ja: '例 · 今月のチャネル別売上を比較',
    },
  ],
  [
    'Ctrl or Command + Enter to submit',
    {
      'zh-CN': '按 Ctrl 或 Command + Enter 提交',
      ko: 'Ctrl 또는 Command + Enter로 제출',
      ja: 'Ctrl または Command + Enter で送信',
    },
  ],
  ['Interpreting...', { 'zh-CN': '正在解析…', ko: '해석 중…', ja: '解釈中…' }],
  ['Review refinement', { 'zh-CN': '检查调整', ko: '수정 검토', ja: '調整を確認' }],
  ['Review question', { 'zh-CN': '检查问题', ko: '질문 검토', ja: '質問を確認' }],
  ['Cancel', { 'zh-CN': '取消', ko: '취소', ja: 'キャンセル' }],
  ['Try an example', { 'zh-CN': '试用示例', ko: '예시 사용', ja: '例を試す' }],
  ['Analysis review', { 'zh-CN': '分析复核', ko: '분석 검토', ja: '分析の確認' }],
  [
    'Your plan will appear here',
    { 'zh-CN': '方案将在此显示', ko: '계획이 여기에 표시됩니다', ja: '計画はここに表示されます' },
  ],
  [
    'TillTally interprets the question into bounded metrics, groupings, dates, filters, and a chart choice for you to review.',
    {
      'zh-CN': 'TillTally 将问题解析为指标、分组、日期、筛选条件和图表供复核。',
      ko: '지표, 그룹, 날짜, 필터와 차트를 검토할 수 있도록 질문을 해석합니다.',
      ja: '質問から指標、グループ、期間、条件、グラフを抽出して確認できます。',
    },
  ],
  [
    'Try rephrasing the question.',
    { 'zh-CN': '请换种问法。', ko: '질문을 바꿔 보세요.', ja: '質問を言い換えてください。' },
  ],
  [
    'Ask TillTally could not complete the request',
    { 'zh-CN': '无法完成请求', ko: '요청 처리 실패', ja: 'リクエストを処理できません' },
  ],
  [
    'Please try again.',
    { 'zh-CN': '请重试。', ko: '다시 시도하세요.', ja: 'もう一度お試しください。' },
  ],
  [
    'Validating and running this read-only analysis...',
    {
      'zh-CN': '正在验证并运行只读分析…',
      ko: '읽기 전용 분석 검증 및 실행 중…',
      ja: '読取専用分析を検証・実行中…',
    },
  ],
  ['Refine report', { 'zh-CN': '调整报表', ko: '보고서 수정', ja: 'レポートを調整' }],
  ['Save new version', { 'zh-CN': '保存新版本', ko: '새 버전 저장', ja: '新しい版を保存' }],
  ['Save report', { 'zh-CN': '保存报表', ko: '보고서 저장', ja: 'レポートを保存' }],
  [
    'TillTally business',
    { 'zh-CN': 'TillTally 商家', ko: 'TillTally 사업장', ja: 'TillTally 事業者' },
  ],
  ['Export CSV', { 'zh-CN': '导出 CSV', ko: 'CSV 내보내기', ja: 'CSV出力' }],
  [
    'Export matches the exact table below.',
    {
      'zh-CN': '导出与下表完全一致。',
      ko: '아래 표와 동일하게 내보냅니다.',
      ja: '下表と同じ内容を出力します。',
    },
  ],
  ['Preparing visualizations', { 'zh-CN': '正在准备图表', ko: '차트 준비 중', ja: 'グラフ準備中' }],
  [
    'Building the interactive chart and exact-value table.',
    {
      'zh-CN': '正在生成交互图表和精确数据表。',
      ko: '대화형 차트와 상세 표를 만드는 중입니다.',
      ja: '対話型グラフと詳細表を作成中です。',
    },
  ],
  [
    'Rename saved report',
    { 'zh-CN': '重命名已保存报表', ko: '저장 보고서 이름 변경', ja: '保存レポート名を変更' },
  ],
  ['Save this report', { 'zh-CN': '保存此报表', ko: '이 보고서 저장', ja: 'このレポートを保存' }],
  [
    'The report identity and version history stay unchanged.',
    {
      'zh-CN': '保留报表标识和版本历史。',
      ko: '보고서 ID와 버전 기록은 유지됩니다.',
      ja: 'レポートIDと版履歴は保持されます。',
    },
  ],
  [
    'TillTally saves the validated plan, not executable code or an arbitrary prompt.',
    {
      'zh-CN': '保存已验证的方案，不保存可执行代码或任意提示。',
      ko: '검증된 계획만 저장하며 코드나 임의의 프롬프트는 저장하지 않습니다.',
      ja: '検証済み計画のみ保存し、コードや任意のプロンプトは保存しません。',
    },
  ],
  ['Rename report', { 'zh-CN': '重命名报表', ko: '보고서 이름 변경', ja: 'レポート名を変更' }],
  ['Interpreting question', { 'zh-CN': '正在解析问题', ko: '질문 해석 중', ja: '質問を解釈中' }],
  [
    'A little more detail needed',
    { 'zh-CN': '需要更多详情', ko: '세부 정보 필요', ja: '詳細が必要です' },
  ],
  [
    'Question outside current scope',
    { 'zh-CN': '问题超出当前范围', ko: '지원 범위 밖의 질문', ja: '対象外の質問' },
  ],
  [
    'Clarify the business question',
    { 'zh-CN': '请明确经营问题', ko: '질문을 구체화하세요', ja: '質問を具体化してください' },
  ],
  [
    'Try a supported analysis',
    { 'zh-CN': '尝试支持的分析', ko: '지원되는 분석 시도', ja: '対応する分析を試す' },
  ],
  [
    'Enter a question with at least 3 characters.',
    {
      'zh-CN': '问题至少 3 个字符。',
      ko: '3자 이상 입력하세요.',
      ja: '3文字以上入力してください。',
    },
  ],
  [
    'Keep the question to 500 characters or fewer.',
    {
      'zh-CN': '问题最多 500 个字符。',
      ko: '500자 이내로 입력하세요.',
      ja: '500文字以内で入力してください。',
    },
  ],
  [
    'Unable to load weekly report',
    { 'zh-CN': '无法载入周报', ko: '주간 보고서 로드 실패', ja: '週報の読込失敗' },
  ],
  [
    'Unable to generate weekly report',
    { 'zh-CN': '无法生成周报', ko: '주간 보고서 생성 실패', ja: '週報の作成失敗' },
  ],
  ['Reports', { 'zh-CN': '报表', ko: '보고서', ja: 'レポート' }],
  [
    'Weekly business report',
    { 'zh-CN': '经营周报', ko: '주간 경영 보고서', ja: '週間経営レポート' },
  ],
  [
    'weekly summary, product focus, risks, and next actions.',
    {
      'zh-CN': '每周摘要、重点商品、风险和后续行动。',
      ko: '주간 요약, 핵심 상품, 위험 및 다음 조치.',
      ja: '週間概要、注目商品、リスクと次の対応。',
    },
  ],
  [
    'Create or select a business to generate weekly reports.',
    {
      'zh-CN': '创建或选择商家以生成周报。',
      ko: '사업장을 만들거나 선택해 주간 보고서를 생성하세요.',
      ja: '週報を作成する事業者を作成または選択してください。',
    },
  ],
  ['Week start', { 'zh-CN': '周起始日', ko: '주 시작일', ja: '週の開始日' }],
  ['Loading...', { 'zh-CN': '正在载入…', ko: '로드 중…', ja: '読込中…' }],
  ['Load', { 'zh-CN': '载入', ko: '로드', ja: '読込' }],
  ['Generating...', { 'zh-CN': '正在生成…', ko: '생성 중…', ja: '作成中…' }],
  ['Generate', { 'zh-CN': '生成', ko: '생성', ja: '作成' }],
  [
    'Create or select a business to view weekly reports.',
    {
      'zh-CN': '创建或选择商家查看周报。',
      ko: '사업장을 만들거나 선택해 주간 보고서를 확인하세요.',
      ja: '週報を表示する事業者を作成または選択してください。',
    },
  ],
  [
    'No weekly report yet',
    { 'zh-CN': '尚无周报', ko: '주간 보고서 없음', ja: '週報はまだありません' },
  ],
  [
    'Generate a report to summarise sales movement, category focus, inventory risks, and suggested actions.',
    {
      'zh-CN': '生成报表，汇总销售变动、重点类别、库存风险和行动建议。',
      ko: '매출 추이, 핵심 카테고리, 재고 위험과 권장 조치를 요약합니다.',
      ja: '売上推移、注目カテゴリー、在庫リスク、推奨対応をまとめます。',
    },
  ],
  [
    'An analyst, admin or the owner of this workspace can generate the weekly report.',
    {
      'zh-CN': '分析师、管理员和所有者可生成周报。',
      ko: '분석가, 관리자 또는 소유자가 주간 보고서를 생성할 수 있습니다.',
      ja: '分析担当者、管理者、所有者が週報を作成できます。',
    },
  ],
  ['Generate report', { 'zh-CN': '生成报表', ko: '보고서 생성', ja: 'レポートを作成' }],
  ['Executive summary', { 'zh-CN': '经营摘要', ko: '경영 요약', ja: '経営概要' }],
  ['Top products', { 'zh-CN': '重点商品', ko: '주요 상품', ja: '主要商品' }],
  ['Revenue leaders', { 'zh-CN': '营收领先商品', ko: '매출 상위 상품', ja: '売上上位商品' }],
  [
    'No product revenue was found for this report week.',
    {
      'zh-CN': '本周无商品营收。',
      ko: '이번 주 상품 매출이 없습니다.',
      ja: '今週の商品売上はありません。',
    },
  ],
  [
    'No urgent warnings for this report week.',
    {
      'zh-CN': '本周无紧急预警。',
      ko: '이번 주 긴급 경고가 없습니다.',
      ja: '今週の緊急警告はありません。',
    },
  ],
  [
    'No suggested actions yet.',
    { 'zh-CN': '暂无行动建议。', ko: '권장 조치가 없습니다.', ja: '推奨対応はありません。' },
  ],
  ['Suggested actions', { 'zh-CN': '行动建议', ko: '권장 조치', ja: '推奨対応' }],
  [
    'Loading weekly report',
    { 'zh-CN': '正在载入周报', ko: '주간 보고서 로드 중', ja: '週報を読込中' },
  ],
  [
    'Unable to load channels',
    { 'zh-CN': '无法载入渠道', ko: '채널 로드 실패', ja: 'チャネルの読込失敗' },
  ],
  ['Channels', { 'zh-CN': '渠道', ko: '채널', ja: 'チャネル' }],
  ['Channel analysis', { 'zh-CN': '渠道分析', ko: '채널 분석', ja: 'チャネル分析' }],
  [
    'sales channel performance',
    { 'zh-CN': '销售渠道表现', ko: '판매 채널 실적', ja: '販売チャネル実績' },
  ],
  [
    'Select a business to compare sales channels',
    {
      'zh-CN': '选择商家比较销售渠道',
      ko: '판매 채널을 비교할 사업장 선택',
      ja: '事業者を選択して販売チャネルを比較',
    },
  ],
  ['Refreshing...', { 'zh-CN': '正在刷新…', ko: '새로고침 중…', ja: '更新中…' }],
  ['Refresh', { 'zh-CN': '刷新', ko: '새로고침', ja: '更新' }],
  [
    'Create or select a business to view channel analysis.',
    {
      'zh-CN': '创建或选择商家查看渠道分析。',
      ko: '사업장을 만들거나 선택해 채널 분석을 확인하세요.',
      ja: 'チャネル分析の事業者を作成または選択してください。',
    },
  ],
  ['Revenue mix', { 'zh-CN': '营收构成', ko: '매출 구성', ja: '売上構成' }],
  ['Revenue by channel', { 'zh-CN': '分渠道营收', ko: '채널별 매출', ja: 'チャネル別売上' }],
  ['Ranking', { 'zh-CN': '排名', ko: '순위', ja: '順位' }],
  ['Channel leaderboard', { 'zh-CN': '渠道排名', ko: '채널 순위', ja: 'チャネル順位' }],
  ['Details', { 'zh-CN': '详情', ko: '상세', ja: '詳細' }],
  ['Channel performance table', { 'zh-CN': '渠道业绩表', ko: '채널 실적표', ja: 'チャネル実績表' }],
  ['% revenue share', { 'zh-CN': '% 营收占比', ko: '% 매출 비중', ja: '% 売上構成比' }],
  ['Channel', { 'zh-CN': '渠道', ko: '채널', ja: 'チャネル' }],
  [
    'Unable to load channel chart',
    { 'zh-CN': '无法载入渠道图表', ko: '채널 차트 로드 실패', ja: 'チャネルグラフの読込失敗' },
  ],
  [
    'No channel revenue found for this business yet.',
    {
      'zh-CN': '当前商家暂无渠道营收。',
      ko: '채널 매출이 없습니다.',
      ja: 'チャネル売上はありません。',
    },
  ],
  [
    'No channel rows to compare yet.',
    {
      'zh-CN': '暂无可比较的渠道。',
      ko: '비교할 채널이 없습니다.',
      ja: '比較できるチャネルはありません。',
    },
  ],
  [
    'Unable to load channel table',
    { 'zh-CN': '无法载入渠道表', ko: '채널 표 로드 실패', ja: 'チャネル表の読込失敗' },
  ],
  [
    'No channel performance data available yet.',
    {
      'zh-CN': '暂无渠道业绩数据。',
      ko: '채널 실적 데이터가 없습니다.',
      ja: 'チャネル実績データはありません。',
    },
  ],
  ['Manual', { 'zh-CN': '手动', ko: '수동', ja: '手動' }],
  ['Other', { 'zh-CN': '其他', ko: '기타', ja: 'その他' }],
  ['Workspace', { 'zh-CN': '工作区', ko: '작업 공간', ja: 'ワークスペース' }],
  ['Business settings', { 'zh-CN': '商家设置', ko: '사업장 설정', ja: '事業者設定' }],
  [
    'Create businesses and choose which workspace supplies data across TillTally.',
    {
      'zh-CN': '创建商家并选择 TillTally 使用的工作区。',
      ko: '사업장을 만들고 TillTally에 사용할 작업 공간을 선택하세요.',
      ja: '事業者を作成し、TillTallyで使うワークスペースを選択します。',
    },
  ],
  ['Retail', { 'zh-CN': '零售', ko: '소매', ja: '小売' }],
  [
    'Missing authenticated session',
    { 'zh-CN': '缺少登录会话', ko: '로그인 세션 없음', ja: 'ログインセッションなし' },
  ],
  ['is ready', { 'zh-CN': '已就绪', ko: '준비 완료', ja: '準備完了' }],
  ['Something went wrong', { 'zh-CN': '出现错误', ko: '오류 발생', ja: 'エラーが発生しました' }],
  ['Workspace setup', { 'zh-CN': '工作区配置', ko: '작업 공간 설정', ja: 'ワークスペース設定' }],
  ['Create a business', { 'zh-CN': '创建商家', ko: '사업장 만들기', ja: '事業者を作成' }],
  ['Business name', { 'zh-CN': '商家名称', ko: '사업장명', ja: '事業者名' }],
  [
    'Business name is required',
    { 'zh-CN': '请填写商家名称', ko: '사업장명 필수', ja: '事業者名は必須です' },
  ],
  [
    'Business name must be 160 characters or less',
    { 'zh-CN': '商家名称最多 160 个字符', ko: '사업장명 160자 이내', ja: '事業者名は160文字以内' },
  ],
  ['Industry', { 'zh-CN': '行业', ko: '업종', ja: '業種' }],
  [
    'Industry must be 80 characters or less',
    { 'zh-CN': '行业最多 80 个字符', ko: '업종 80자 이내', ja: '業種は80文字以内' },
  ],
  ['City', { 'zh-CN': '城市', ko: '도시', ja: '都市' }],
  [
    'City must be 80 characters or less',
    { 'zh-CN': '城市最多 80 个字符', ko: '도시 80자 이내', ja: '都市は80文字以内' },
  ],
  ['Sales channels', { 'zh-CN': '销售渠道', ko: '판매 채널', ja: '販売チャネル' }],
  [
    'Select at least one sales channel',
    {
      'zh-CN': '请至少选择一个渠道',
      ko: '판매 채널 1개 이상 선택',
      ja: '販売チャネルを1つ以上選択',
    },
  ],
  [
    'Creating business...',
    { 'zh-CN': '正在创建商家…', ko: '사업장 생성 중…', ja: '事業者を作成中…' },
  ],
  ['Create business', { 'zh-CN': '创建商家', ko: '사업장 만들기', ja: '事業者を作成' }],
  ['Workspaces', { 'zh-CN': '工作区', ko: '작업 공간', ja: 'ワークスペース' }],
  ['Your businesses', { 'zh-CN': '我的商家', ko: '내 사업장', ja: '事業者一覧' }],
  [
    'Loading businesses...',
    { 'zh-CN': '正在载入商家…', ko: '사업장 로드 중…', ja: '事業者を読込中…' },
  ],
  [
    'No businesses yet.',
    { 'zh-CN': '尚无商家。', ko: '사업장이 없습니다.', ja: '事業者はまだありません。' },
  ],
  ['Set active', { 'zh-CN': '设为当前', ko: '활성화', ja: '使用する' }],
  ['Last 7 days', { 'zh-CN': '最近 7 天', ko: '최근 7일', ja: '直近7日' }],
  ['Last 30 days', { 'zh-CN': '最近 30 天', ko: '최근 30일', ja: '直近30日' }],
  ['Last 90 days', { 'zh-CN': '最近 90 天', ko: '최근 90일', ja: '直近90日' }],
  [
    'Unable to load dashboard',
    { 'zh-CN': '无法载入看板', ko: '대시보드 로드 실패', ja: 'ダッシュボードの読込失敗' },
  ],
  ['Last', { 'zh-CN': '最近', ko: '최근', ja: '直近' }],
  ['Dashboard', { 'zh-CN': '看板', ko: '대시보드', ja: '概要' }],
  ['Performance overview', { 'zh-CN': '业绩概览', ko: '실적 개요', ja: '実績概要' }],
  [
    'Select a business to review performance',
    { 'zh-CN': '选择商家查看业绩', ko: '실적을 볼 사업장 선택', ja: '事業者を選択して実績を確認' },
  ],
  [
    'Create or select a business to view dashboard performance.',
    {
      'zh-CN': '创建或选择商家查看业绩看板。',
      ko: '사업장을 만들거나 선택해 실적을 확인하세요.',
      ja: '事業者を作成または選択して実績を確認してください。',
    },
  ],
  [
    'Unable to load dashboard performance',
    { 'zh-CN': '无法载入业绩看板', ko: '실적 로드 실패', ja: '実績の読込失敗' },
  ],
  ['Headline performance', { 'zh-CN': '核心业绩', ko: '핵심 실적', ja: '主要実績' }],
  ['Sales movement', { 'zh-CN': '销售变化', ko: '매출 변동', ja: '売上変動' }],
  [
    'Revenue and gross profit',
    { 'zh-CN': '营收与毛利额', ko: '매출 및 매출총이익', ja: '売上高と粗利益' },
  ],
  [
    'Compared with the previous',
    { 'zh-CN': '对比此前', ko: '이전 기간 대비', ja: '直前期間との比較' },
  ],
  ['Channel detail', { 'zh-CN': '渠道明细', ko: '채널 상세', ja: 'チャネル詳細' }],
  [
    'Select a business to view sales movement.',
    {
      'zh-CN': '选择商家查看销售变化。',
      ko: '매출 변동을 볼 사업장을 선택하세요.',
      ja: '事業者を選択して売上変動を確認してください。',
    },
  ],
  ['Decision queue', { 'zh-CN': '待办事项', ko: '검토 목록', ja: '確認待ち' }],
  ['Focus next', { 'zh-CN': '下一步重点', ko: '다음 중점 사항', ja: '次の重点項目' }],
  [
    'Highest-value signals from current business data',
    { 'zh-CN': '当前商家的重点指标', ko: '현재 사업장의 핵심 지표', ja: '現在の事業者の主要指標' },
  ],
  ['Channel contribution', { 'zh-CN': '渠道贡献', ko: '채널 기여도', ja: 'チャネル寄与度' }],
  [
    'See where revenue concentration and order volume differ',
    {
      'zh-CN': '对比各渠道营收集中度与订单量',
      ko: '채널별 매출 집중도와 주문량 비교',
      ja: '売上集中度と注文数を比較',
    },
  ],
  [
    'Open channel analysis',
    { 'zh-CN': '打开渠道分析', ko: '채널 분석 열기', ja: 'チャネル分析を開く' },
  ],
  [
    'Select a business to view channel contribution.',
    {
      'zh-CN': '选择商家查看渠道贡献。',
      ko: '채널 기여도를 볼 사업장을 선택하세요.',
      ja: '事業者を選択してチャネル寄与度を確認してください。',
    },
  ],
  ['Dashboard period', { 'zh-CN': '看板周期', ko: '대시보드 기간', ja: '集計期間' }],
  ['Refreshing', { 'zh-CN': '刷新中', ko: '새로고침 중', ja: '更新中' }],
  ['Updated', { 'zh-CN': '更新于', ko: '업데이트', ja: '更新' }],
  [
    'Compared with previous period',
    { 'zh-CN': '对比上一周期', ko: '직전 기간 대비', ja: '前期比' },
  ],
  ['New', { 'zh-CN': '新增', ko: '신규', ja: '新規' }],
  ['Average order value', { 'zh-CN': '客单价', ko: '평균 주문액', ja: '平均注文単価' }],
  ['Slow movers', { 'zh-CN': '滞销商品', ko: '저회전 상품', ja: '低回転商品' }],
  [
    'Supporting performance metrics',
    { 'zh-CN': '辅助业绩指标', ko: '보조 실적 지표', ja: '補助実績指標' },
  ],
  [
    'Unable to load dashboard charts',
    { 'zh-CN': '无法载入图表', ko: '차트 로드 실패', ja: 'グラフの読込失敗' },
  ],
  [
    'Loading dashboard chart',
    { 'zh-CN': '正在载入图表', ko: '차트 로드 중', ja: 'グラフを読込中' },
  ],
  [
    'Loading decision signals',
    { 'zh-CN': '正在载入决策指标', ko: '핵심 지표 로드 중', ja: '主要指標を読込中' },
  ],
  [
    'Your name was updated.',
    { 'zh-CN': '姓名已更新。', ko: '이름이 변경되었습니다.', ja: '名前を更新しました。' },
  ],
  ['Profile', { 'zh-CN': '个人资料', ko: '프로필', ja: 'プロフィール' }],
  ['Your name', { 'zh-CN': '我的姓名', ko: '내 이름', ja: 'お名前' }],
  ['Name', { 'zh-CN': '姓名', ko: '이름', ja: '名前' }],
  ['Enter your name', { 'zh-CN': '请输入姓名', ko: '이름 입력', ja: '名前を入力' }],
  [
    'Use 120 characters or fewer',
    { 'zh-CN': '最多 120 个字符', ko: '120자 이내', ja: '120文字以内' },
  ],
  ['Saving...', { 'zh-CN': '正在保存…', ko: '저장 중…', ja: '保存中…' }],
  ['Save name', { 'zh-CN': '保存姓名', ko: '이름 저장', ja: '名前を保存' }],
  [
    'We sent a confirmation link to',
    { 'zh-CN': '确认链接已发送至', ko: '확인 링크 수신 주소', ja: '確認リンクの送信先' },
  ],
  [
    '. Your current email keeps working until you confirm.',
    {
      'zh-CN': '。确认前原邮箱仍可使用。',
      ko: '. 확인 전까지 기존 이메일을 사용하세요.',
      ja: '。確認するまで現在のメールを使用できます。',
    },
  ],
  ['Sign-in email', { 'zh-CN': '登录邮箱', ko: '로그인 이메일', ja: 'ログイン用メール' }],
  ['Verified', { 'zh-CN': '已验证', ko: '인증 완료', ja: '確認済み' }],
  ['Not verified yet', { 'zh-CN': '尚未验证', ko: '미인증', ja: '未確認' }],
  ['Waiting for you to confirm', { 'zh-CN': '等待确认', ko: '확인 대기 중', ja: '確認待ち' }],
  [
    'from the link we emailed.',
    {
      'zh-CN': '，请使用邮件中的链接。',
      ko: '이메일의 링크로 확인하세요.',
      ja: 'メール内のリンクで確認してください。',
    },
  ],
  ['New email', { 'zh-CN': '新邮箱', ko: '새 이메일', ja: '新しいメール' }],
  [
    'Enter the new email',
    { 'zh-CN': '请输入新邮箱', ko: '새 이메일 입력', ja: '新しいメールを入力' },
  ],
  [
    'Enter a valid email',
    { 'zh-CN': '请输入有效邮箱', ko: '올바른 이메일 입력', ja: '有効なメールを入力' },
  ],
  ['Current password', { 'zh-CN': '当前密码', ko: '현재 비밀번호', ja: '現在のパスワード' }],
  [
    'Enter your current password',
    { 'zh-CN': '请输入当前密码', ko: '현재 비밀번호 입력', ja: '現在のパスワードを入力' },
  ],
  ['Sending...', { 'zh-CN': '正在发送…', ko: '전송 중…', ja: '送信中…' }],
  [
    'Send confirmation link',
    { 'zh-CN': '发送确认链接', ko: '확인 링크 보내기', ja: '確認リンクを送信' },
  ],
  [
    'Password changed. Other devices were signed out and we emailed',
    {
      'zh-CN': '密码已更改，其他设备已退出。通知已发送至',
      ko: '비밀번호가 변경되어 다른 기기에서 로그아웃했습니다. 알림 수신 주소',
      ja: 'パスワードを変更し他の端末からログアウトしました。通知先',
    },
  ],
  ['This field is required', { 'zh-CN': '此项必填', ko: '필수 항목', ja: '必須項目' }],
  ['Use at least 10 characters', { 'zh-CN': '至少 10 个字符', ko: '10자 이상', ja: '10文字以上' }],
  [
    'Passwords do not match',
    { 'zh-CN': '两次密码不一致', ko: '비밀번호 불일치', ja: 'パスワードが一致しません' },
  ],
  ['Security', { 'zh-CN': '安全', ko: '보안', ja: 'セキュリティ' }],
  ['New password', { 'zh-CN': '新密码', ko: '새 비밀번호', ja: '新しいパスワード' }],
  [
    'At least 10 characters. A phrase of unrelated words works well.',
    {
      'zh-CN': '至少 10 个字符。建议组合无关联的词。',
      ko: '10자 이상으로 연관 없는 단어를 조합하세요.',
      ja: '10文字以上。関連のない単語の組み合わせがおすすめです。',
    },
  ],
  [
    'Confirm new password',
    { 'zh-CN': '确认新密码', ko: '새 비밀번호 확인', ja: '新しいパスワードを確認' },
  ],
  ['Change password', { 'zh-CN': '更改密码', ko: '비밀번호 변경', ja: 'パスワードを変更' }],
  [
    'You were signed out on every device.',
    {
      'zh-CN': '已在所有设备退出登录。',
      ko: '모든 기기에서 로그아웃했습니다.',
      ja: 'すべての端末でログアウトしました。',
    },
  ],
  ['Devices', { 'zh-CN': '设备', ko: '기기', ja: '端末' }],
  [
    'Sign out everywhere',
    { 'zh-CN': '全部退出登录', ko: '전체 로그아웃', ja: '全端末でログアウト' },
  ],
  [
    'Use this if you signed in on a shared computer or lost a device.',
    {
      'zh-CN': '如果使用了公用电脑或遗失设备，可使用此功能。',
      ko: '공용 컴퓨터에서 로그인했거나 기기를 잃어버린 경우 사용하세요.',
      ja: '共有パソコンを使った場合や端末を紛失した場合に利用できます。',
    },
  ],
  [
    'Sign out of all devices',
    { 'zh-CN': '退出所有设备', ko: '모든 기기에서 로그아웃', ja: '全端末からログアウト' },
  ],
  [
    'Confirm signing out everywhere',
    { 'zh-CN': '确认全部退出', ko: '전체 로그아웃 확인', ja: '全端末のログアウトを確認' },
  ],
  [
    'You will be signed out here too and need your password to sign back in.',
    {
      'zh-CN': '此设备也会退出，再次登录需要密码。',
      ko: '이 기기도 로그아웃됩니다. 다시 로그인하려면 비밀번호가 필요합니다.',
      ja: 'この端末もログアウトします。再ログインにはパスワードが必要です。',
    },
  ],
  ['Keep me signed in', { 'zh-CN': '保持登录', ko: '로그인 유지', ja: 'ログインを維持' }],
  ['Signing out...', { 'zh-CN': '正在退出…', ko: '로그아웃 중…', ja: 'ログアウト中…' }],
  ['Unable to load', { 'zh-CN': '无法载入', ko: '로드 실패', ja: '読込失敗' }],
  ['Account', { 'zh-CN': '账户', ko: '계정', ja: 'アカウント' }],
  ['Account settings', { 'zh-CN': '账户设置', ko: '계정 설정', ja: 'アカウント設定' }],
  [
    'Your profile, sign-in email, password and devices.',
    {
      'zh-CN': '个人资料、登录邮箱、密码和设备。',
      ko: '프로필, 로그인 이메일, 비밀번호 및 기기.',
      ja: 'プロフィール、ログイン用メール、パスワード、端末。',
    },
  ],
  [
    'Loading your account...',
    { 'zh-CN': '正在载入账户…', ko: '계정 로드 중…', ja: 'アカウントを読込中…' },
  ],
  ['Try again', { 'zh-CN': '重试', ko: '다시 시도', ja: '再試行' }],
  ['Download failed', { 'zh-CN': '下载失败', ko: '다운로드 실패', ja: 'ダウンロード失敗' }],
  [
    'Your account has been deleted.',
    { 'zh-CN': '账户已删除。', ko: '계정이 삭제되었습니다.', ja: 'アカウントを削除しました。' },
  ],
  [
    'Could not delete the account',
    { 'zh-CN': '无法删除账户', ko: '계정 삭제 실패', ja: 'アカウント削除失敗' },
  ],
  ['Your data', { 'zh-CN': '我的数据', ko: '내 데이터', ja: '自分のデータ' }],
  [
    'Download a copy of your personal data, or delete your account.',
    {
      'zh-CN': '下载个人数据副本或删除账户。',
      ko: '개인 데이터 사본을 받거나 계정을 삭제합니다.',
      ja: '個人データのコピーを取得するか、アカウントを削除します。',
    },
  ],
  [
    'Download my data',
    { 'zh-CN': '下载我的数据', ko: '내 데이터 다운로드', ja: 'データをダウンロード' },
  ],
  ['Delete my account', { 'zh-CN': '删除我的账户', ko: '내 계정 삭제', ja: 'アカウントを削除' }],
  [
    'Workspace data is exported separately from',
    {
      'zh-CN': '工作区数据须单独导出，请前往',
      ko: '작업 공간 데이터 별도 내보내기 위치',
      ja: 'ワークスペースデータの個別出力先',
    },
  ],
  ['Workspace settings', { 'zh-CN': '工作区设置', ko: '작업 공간 설정', ja: 'ワークスペース設定' }],
  [
    'Delete your account?',
    { 'zh-CN': '确认删除账户？', ko: '계정을 삭제할까요?', ja: 'アカウントを削除しますか？' },
  ],
  [
    'This permanently deletes your account, your saved reports and any workspace you own alone. Workspaces shared with others must be transferred or deleted first. This cannot be undone.',
    {
      'zh-CN':
        '将永久删除账户、已保存报表和独自拥有的工作区。共享工作区须先转让或删除。此操作无法撤销。',
      ko: '계정, 저장된 보고서와 단독 소유 작업 공간이 영구 삭제됩니다. 공유 작업 공간은 먼저 양도하거나 삭제하세요. 되돌릴 수 없습니다.',
      ja: 'アカウント、保存したレポート、単独所有のワークスペースを完全に削除します。共有中のものは先に譲渡または削除してください。元に戻せません。',
    },
  ],
  ['Deleting...', { 'zh-CN': '正在删除…', ko: '삭제 중…', ja: '削除中…' }],
  ['Your password', { 'zh-CN': '我的密码', ko: '비밀번호', ja: 'パスワード' }],
  ['AI-assisted draft', { 'zh-CN': 'AI 辅助草稿', ko: 'AI 지원 초안', ja: 'AI支援の下書き' }],
  ['Built-in interpretation', { 'zh-CN': '内置解析', ko: '내장 해석', ja: '組み込み解析' }],
  ['Review before running', { 'zh-CN': '运行前复核', ko: '실행 전 검토', ja: '実行前に確認' }],
  ['Read-only analysis', { 'zh-CN': '只读分析', ko: '읽기 전용 분석', ja: '読取専用分析' }],
  ['Metric', { 'zh-CN': '指标', ko: '지표', ja: '指標' }],
  ['None', { 'zh-CN': '无', ko: '없음', ja: 'なし' }],
  ['Group by', { 'zh-CN': '分组', ko: '그룹 기준', ja: 'グループ化' }],
  ['Then by', { 'zh-CN': '二级分组', ko: '보조 그룹', ja: '第2グループ' }],
  ['No grouping', { 'zh-CN': '不分组', ko: '그룹 없음', ja: 'グループなし' }],
  ['Start date', { 'zh-CN': '开始日期', ko: '시작일', ja: '開始日' }],
  ['End date', { 'zh-CN': '结束日期', ko: '종료일', ja: '終了日' }],
  ['Timezone', { 'zh-CN': '时区', ko: '시간대', ja: 'タイムゾーン' }],
  ['Visual', { 'zh-CN': '图表', ko: '시각화', ja: '可視化' }],
  ['Row limit', { 'zh-CN': '行数上限', ko: '최대 행 수', ja: '最大行数' }],
  ['Applied filters', { 'zh-CN': '已用筛选', ko: '적용 필터', ja: '適用中の条件' }],
  ['No extra filters', { 'zh-CN': '无额外筛选', ko: '추가 필터 없음', ja: '追加条件なし' }],
  ['Review these fields', { 'zh-CN': '复核以下字段', ko: '다음 필드 검토', ja: '次の項目を確認' }],
  ['Run analysis', { 'zh-CN': '运行分析', ko: '분석 실행', ja: '分析を実行' }],
  ['at least', { 'zh-CN': '至少', ko: '이상', ja: '以上' }],
  ['is one of', { 'zh-CN': '属于', ko: '다음 중 하나', ja: '次のいずれか' }],
  ['at most', { 'zh-CN': '至多', ko: '이하', ja: '以下' }],
  ['Bar', { 'zh-CN': '条形图', ko: '막대', ja: '棒グラフ' }],
  ['Donut', { 'zh-CN': '环形图', ko: '도넛', ja: 'ドーナツ' }],
  ['Table', { 'zh-CN': '表格', ko: '표', ja: '表' }],
  ['is unavailable:', { 'zh-CN': '暂不可用', ko: '사용 불가', ja: '利用不可' }],
  [
    'Showing the data table instead.',
    {
      'zh-CN': '改为显示数据表。',
      ko: '데이터 표로 표시합니다.',
      ja: '代わりにデータ表を表示します。',
    },
  ],
  ['Analysis complete', { 'zh-CN': '分析完成', ko: '분석 완료', ja: '分析完了' }],
  ['Showing', { 'zh-CN': '显示', ko: '표시', ja: '表示' }],
  ['Donut metric', { 'zh-CN': '环形图指标', ko: '도넛 지표', ja: 'ドーナツ図の指標' }],
  ['No matching data', { 'zh-CN': '无匹配数据', ko: '일치 데이터 없음', ja: '該当データなし' }],
  [
    'Try a wider date range or remove a filter from the reviewed plan.',
    {
      'zh-CN': '扩大日期范围或删除筛选条件。',
      ko: '기간을 늘리거나 필터를 제거하세요.',
      ja: '期間を広げるか条件を外してください。',
    },
  ],
  ['Period', { 'zh-CN': '周期', ko: '기간', ja: '期間' }],
  ['Grouped by', { 'zh-CN': '分组依据', ko: '그룹 기준', ja: 'グループ別' }],
  ['Filters', { 'zh-CN': '筛选', ko: '필터', ja: '絞り込み' }],
  ['Sort', { 'zh-CN': '排序', ko: '정렬', ja: '並べ替え' }],
  ['Report details', { 'zh-CN': '报表详情', ko: '보고서 상세', ja: 'レポート詳細' }],
  ['Report view', { 'zh-CN': '报表视图', ko: '보고서 보기', ja: 'レポート表示' }],
  ['Visible report series', { 'zh-CN': '可见数据系列', ko: '표시 계열', ja: '表示系列' }],
  [
    'Hide a series with a different unit before showing this one.',
    {
      'zh-CN': '请先隐藏单位不同的系列。',
      ko: '단위가 다른 계열을 먼저 숨기세요.',
      ja: '単位の異なる系列を先に非表示にしてください。',
    },
  ],
  ['chart for', { 'zh-CN': '图表', ko: '차트', ja: 'グラフ' }],
  [
    '. Use Data table for exact values.',
    {
      'zh-CN': '。精确值见数据表。',
      ko: '. 정확한 값은 데이터 표에서 확인하세요.',
      ja: '。正確な値はデータ表をご覧ください。',
    },
  ],
  ['Donut chart of', { 'zh-CN': '环形图', ko: '도넛 차트', ja: 'ドーナツグラフ' }],
  ['Result', { 'zh-CN': '结果', ko: '결과', ja: '結果' }],
  ['Exact values for', { 'zh-CN': '精确数值', ko: '정확한 값', ja: '正確な値' }],
  [
    'This result has no numeric values to chart. Open the data table to inspect missing values.',
    {
      'zh-CN': '无可绘制的数值，请打开数据表检查缺失值。',
      ko: '차트에 표시할 수치가 없습니다. 표에서 누락값을 확인하세요.',
      ja: 'グラフにできる数値がありません。表で欠損値を確認してください。',
    },
  ],
  ['Report library', { 'zh-CN': '报表库', ko: '보고서 목록', ja: 'レポート一覧' }],
  [
    'Close saved reports',
    { 'zh-CN': '关闭已保存报表', ko: '저장 보고서 닫기', ja: '保存レポートを閉じる' },
  ],
  [
    'Loading saved reports',
    { 'zh-CN': '正在载入已保存报表', ko: '저장 보고서 로드 중', ja: '保存済みレポートを読込中' },
  ],
  [
    'Retrieving your report plans for this business.',
    {
      'zh-CN': '正在获取当前商家的报表方案。',
      ko: '사업장의 보고서 계획을 가져오는 중입니다.',
      ja: '事業者のレポート計画を取得中です。',
    },
  ],
  [
    'No saved reports yet',
    { 'zh-CN': '尚无已保存报表', ko: '저장된 보고서 없음', ja: '保存済みレポートなし' },
  ],
  [
    'Run an analysis, then save its validated plan for repeat use.',
    {
      'zh-CN': '运行分析后保存方案以便复用。',
      ko: '분석 후 검증된 계획을 저장해 재사용하세요.',
      ja: '分析後、検証済み計画を保存して再利用できます。',
    },
  ],
  ['Current', { 'zh-CN': '当前', ko: '현재', ja: '現在' }],
  ['Update required', { 'zh-CN': '需要更新', ko: '업데이트 필요', ja: '更新が必要' }],
  ['Version', { 'zh-CN': '版本', ko: '버전', ja: 'バージョン' }],
  ['Rename', { 'zh-CN': '重命名', ko: '이름 변경', ja: '名前を変更' }],
  ['Delete', { 'zh-CN': '删除', ko: '삭제', ja: '削除' }],
  ['Report name', { 'zh-CN': '报表名称', ko: '보고서 이름', ja: 'レポート名' }],
  [
    'Delete saved report?',
    {
      'zh-CN': '删除已保存报表？',
      ko: '저장 보고서를 삭제할까요?',
      ja: '保存済みレポートを削除しますか？',
    },
  ],
  [
    'This permanently removes "',
    { 'zh-CN': '将永久删除“', ko: '영구 삭제 대상 “', ja: '完全に削除する対象「' },
  ],
  ['" and all', { 'zh-CN': '”及其全部', ko: '” 및 전체', ja: '」とすべての' }],
  ['Keep report', { 'zh-CN': '保留报表', ko: '보고서 유지', ja: 'レポートを残す' }],
  ['Delete report', { 'zh-CN': '删除报表', ko: '보고서 삭제', ja: 'レポートを削除' }],
  [
    'Could not send the email',
    { 'zh-CN': '邮件发送失败', ko: '이메일 전송 실패', ja: 'メール送信失敗' },
  ],
  [
    'We sent a new verification link to',
    { 'zh-CN': '新验证链接已发送至', ko: '새 인증 링크 수신 주소', ja: '新しい確認リンクの送信先' },
  ],
  ['Please verify', { 'zh-CN': '请验证', ko: '인증 필요', ja: '確認してください' }],
  [
    'using the link we emailed you. Some features, such as inviting teammates, need a verified email.',
    {
      'zh-CN': '，请使用邮件链接。邀请团队成员等功能需要验证邮箱。',
      ko: '이메일 링크를 사용하세요. 팀 초대 등은 이메일 인증이 필요합니다.',
      ja: 'メールのリンクを使用してください。メンバー招待などにはメール確認が必要です。',
    },
  ],
  ['Resend email', { 'zh-CN': '重发邮件', ko: '이메일 재전송', ja: 'メールを再送' }],
  ['Demo mode notice', { 'zh-CN': '演示模式提示', ko: '데모 안내', ja: 'デモのお知らせ' }],
  [
    'Interactive demo — real product, sample data. Saves stay in this browser.',
    {
      'zh-CN': '交互演示 · 使用示例数据，更改仅保存在此浏览器。',
      ko: '체험 데모 · 샘플 데이터로 작동하며 변경 사항은 이 브라우저에만 저장됩니다.',
      ja: '体験デモ · サンプルデータを使用し、変更はこのブラウザのみに保存します。',
    },
  ],
  ['View the source', { 'zh-CN': '查看源码', ko: '소스 보기', ja: 'ソースを表示' }],
  [
    'You are offline. Changes and new data will not load until your connection returns.',
    {
      'zh-CN': '当前离线。恢复连接后才能载入变动和新数据。',
      ko: '오프라인입니다. 다시 연결해야 변경 사항과 새 데이터를 불러올 수 있습니다.',
      ja: 'オフラインです。再接続後に変更と新しいデータを読み込めます。',
    },
  ],
  ['Skip to main content', { 'zh-CN': '跳至主要内容', ko: '본문으로 건너뛰기', ja: '本文へ移動' }],
  ['Retail intelligence', { 'zh-CN': '零售分析', ko: '소매 분석', ja: '小売分析' }],
  ['Primary', { 'zh-CN': '主导航', ko: '기본 탐색', ja: 'メインナビ' }],
  ['Signing out', { 'zh-CN': '正在退出', ko: '로그아웃 중', ja: 'ログアウト中' }],
  ['Sign out', { 'zh-CN': '退出登录', ko: '로그아웃', ja: 'ログアウト' }],
  [
    'Create a business to unlock workspace data.',
    {
      'zh-CN': '创建商家以查看工作区数据。',
      ko: '사업장을 만들어 작업 공간 데이터를 확인하세요.',
      ja: '事業者を作成してデータを表示します。',
    },
  ],
  ['More destinations', { 'zh-CN': '更多页面', ko: '추가 메뉴', ja: 'その他のページ' }],
  ['More', { 'zh-CN': '更多', ko: '더보기', ja: 'その他' }],
  [
    'Analysis, reports, and workspace',
    {
      'zh-CN': '分析、报表与工作区',
      ko: '분석, 보고서 및 작업 공간',
      ja: '分析、レポート、ワークスペース',
    },
  ],
  ['Active business', { 'zh-CN': '当前商家', ko: '현재 사업장', ja: '現在の事業者' }],
  ['No active business', { 'zh-CN': '未选商家', ko: '선택한 사업장 없음', ja: '事業者未選択' }],
  ['(done)', { 'zh-CN': '（完成）', ko: '(완료)', ja: '（完了）' }],
  ['(to do)', { 'zh-CN': '（待办）', ko: '(할 일)', ja: '（未完了）' }],
  [
    'Could not add sample data',
    { 'zh-CN': '无法添加示例数据', ko: '샘플 추가 실패', ja: 'サンプル追加失敗' },
  ],
  [
    'Get started with TillTally',
    { 'zh-CN': '开始使用 TillTally', ko: 'TillTally 시작하기', ja: 'TillTallyを始める' },
  ],
  [
    'A few steps to turn your sales exports into decisions.',
    {
      'zh-CN': '几步掌握销售数据。',
      ko: '판매 데이터 활용을 위한 단계입니다.',
      ja: '販売データ活用の手順です。',
    },
  ],
  [
    'Hide getting started checklist',
    { 'zh-CN': '隐藏入门清单', ko: '시작 목록 숨기기', ja: '開始リストを非表示' },
  ],
  ['Verify your email', { 'zh-CN': '验证邮箱', ko: '이메일 인증', ja: 'メールを確認' }],
  [
    'Open the link we emailed you. You can resend it from the banner above.',
    {
      'zh-CN': '打开邮件中的链接。可从上方横幅重新发送。',
      ko: '이메일 링크를 여세요. 위 배너에서 다시 보낼 수 있습니다.',
      ja: 'メールのリンクを開いてください。上のバナーから再送できます。',
    },
  ],
  [
    'Add your sales and products',
    { 'zh-CN': '添加销售和商品', ko: '매출 및 상품 추가', ja: '売上と商品を追加' },
  ],
  ['Import a CSV export', { 'zh-CN': '导入 CSV 文件', ko: 'CSV 가져오기', ja: 'CSVを取り込む' }],
  [
    'Adding sample data...',
    { 'zh-CN': '正在添加示例数据…', ko: '샘플 추가 중…', ja: 'サンプルを追加中…' },
  ],
  [
    'explore with sample data',
    { 'zh-CN': '使用示例数据探索', ko: '샘플로 둘러보기', ja: 'サンプルを試す' },
  ],
  [
    'Ask an admin or the owner to import data.',
    {
      'zh-CN': '请管理员或所有者导入数据。',
      ko: '관리자나 소유자에게 가져오기를 요청하세요.',
      ja: '管理者か所有者に取込を依頼してください。',
    },
  ],
  ['Invite your team', { 'zh-CN': '邀请团队', ko: '팀 초대', ja: 'チームを招待' }],
  ['Invite a teammate', { 'zh-CN': '邀请成员', ko: '팀원 초대', ja: 'メンバーを招待' }],
  [
    'to share the dashboards.',
    {
      'zh-CN': '以共享看板。',
      ko: '대시보드를 공유하세요.',
      ja: 'してダッシュボードを共有します。',
    },
  ],
  [
    'No sales found for this date range.',
    { 'zh-CN': '此期间无销售。', ko: '해당 기간 매출 없음.', ja: '期間中の売上なし。' },
  ],
  [
    'Visible trend series',
    { 'zh-CN': '可见趋势系列', ko: '표시 추이 계열', ja: '表示中の推移系列' },
  ],
  ['Sales trend view', { 'zh-CN': '销售趋势视图', ko: '판매 추이 보기', ja: '売上推移表示' }],
  ['points -', { 'zh-CN': '个点 ·', ko: '개 지점 ·', ja: '点 ·' }],
  [
    'Revenue and gross profit trend in New Zealand dollars from',
    {
      'zh-CN': '营收与毛利趋势（新西兰元），起始日',
      ko: '매출과 이익 추이(NZD) 시작일',
      ja: '売上・粗利益推移（NZD）開始日',
    },
  ],
  [
    'No positive channel revenue found for this date range.',
    {
      'zh-CN': '此期间没有正的渠道营收。',
      ko: '해당 기간 양수인 채널 매출 없음.',
      ja: '期間中に正のチャネル売上なし。',
    },
  ],
  ['Revenue share -', { 'zh-CN': '营收占比 ·', ko: '매출 비중 ·', ja: '売上構成比 ·' }],
  [
    'Select a channel to isolate its contribution.',
    {
      'zh-CN': '选择渠道单独查看贡献。',
      ko: '채널을 선택해 기여도를 확인하세요.',
      ja: 'チャネルを選択して寄与度を表示します。',
    },
  ],
  [
    'Channel revenue view',
    { 'zh-CN': '渠道营收视图', ko: '채널 매출 보기', ja: 'チャネル売上表示' },
  ],
  [
    'Channel revenue share in New Zealand dollars',
    {
      'zh-CN': '渠道营收占比（新西兰元）',
      ko: '채널 매출 비중(NZD)',
      ja: 'チャネル売上構成比（NZD）',
    },
  ],
  ['Chart', { 'zh-CN': '图表', ko: '차트', ja: 'グラフ' }],
  [
    'Sales trend values in New Zealand dollars',
    { 'zh-CN': '销售趋势数值（新西兰元）', ko: '판매 추이 수치(NZD)', ja: '売上推移値（NZD）' },
  ],
  ['Date', { 'zh-CN': '日期', ko: '날짜', ja: '日付' }],
  ['Select a channel', { 'zh-CN': '选择渠道', ko: '채널 선택', ja: 'チャネルを選択' }],
  [
    'Channel revenue values in New Zealand dollars',
    { 'zh-CN': '渠道营收数值（新西兰元）', ko: '채널 매출 수치(NZD)', ja: 'チャネル売上値（NZD）' },
  ],
  ['Share', { 'zh-CN': '占比', ko: '비중', ja: '構成比' }],
  [
    'Thanks! Your email address is verified.',
    { 'zh-CN': '邮箱已验证。', ko: '이메일 인증 완료.', ja: 'メールを確認しました。' },
  ],
  [
    'You can send a new link from the banner after signing in.',
    {
      'zh-CN': '登录后可通过横幅重发链接。',
      ko: '로그인 후 배너에서 링크를 다시 보낼 수 있습니다.',
      ja: 'ログイン後バナーからリンクを再送できます。',
    },
  ],
  [
    'Done! You now sign in with',
    { 'zh-CN': '现在请使用以下邮箱登录', ko: '새 로그인 이메일', ja: '新しいログイン先' },
  ],
  [
    'Confirm your new email',
    { 'zh-CN': '确认新邮箱', ko: '새 이메일 확인', ja: '新しいメールを確認' },
  ],
  [
    'You can request the change again from your account settings.',
    {
      'zh-CN': '可从账户设置重新申请。',
      ko: '계정 설정에서 다시 요청할 수 있습니다.',
      ja: 'アカウント設定から再申請できます。',
    },
  ],
  [
    'Sign in to your dashboard',
    { 'zh-CN': '登录看板', ko: '대시보드 로그인', ja: 'ダッシュボードにログイン' },
  ],
  ['Create your account', { 'zh-CN': '创建账户', ko: '계정 만들기', ja: 'アカウント作成' }],
  [
    'Demo workspace credentials are pre-filled — just press Sign in.',
    {
      'zh-CN': '演示登录信息已填写，点击登录即可。',
      ko: '데모 정보가 입력되어 있습니다. 로그인을 누르세요.',
      ja: 'デモ情報は入力済みです。ログインを押してください。',
    },
  ],
  ['Login', { 'zh-CN': '登录', ko: '로그인', ja: 'ログイン' }],
  ['Register', { 'zh-CN': '注册', ko: '가입', ja: '登録' }],
  ['Name is required', { 'zh-CN': '请填写姓名', ko: '이름 필수', ja: '名前は必須です' }],
  [
    'Name must be 120 characters or less',
    { 'zh-CN': '姓名最多 120 个字符', ko: '이름 120자 이내', ja: '名前は120文字以内' },
  ],
  ['Email is required', { 'zh-CN': '请填写邮箱', ko: '이메일 필수', ja: 'メールは必須です' }],
  [
    'Password is required',
    { 'zh-CN': '请填写密码', ko: '비밀번호 필수', ja: 'パスワードは必須です' },
  ],
  [
    'Use at least 10 characters. A short phrase works well.',
    {
      'zh-CN': '至少 10 个字符。建议使用短语。',
      ko: '10자 이상의 짧은 구절을 사용하세요.',
      ja: '10文字以上の短いフレーズがおすすめです。',
    },
  ],
  [
    'Forgot your password?',
    { 'zh-CN': '忘记密码？', ko: '비밀번호를 잊으셨나요?', ja: 'パスワードを忘れた場合' },
  ],
  ['Signing in...', { 'zh-CN': '正在登录…', ko: '로그인 중…', ja: 'ログイン中…' }],
  [
    'Creating account...',
    { 'zh-CN': '正在创建账户…', ko: '계정 만드는 중…', ja: 'アカウント作成中…' },
  ],
  ['Sign in', { 'zh-CN': '登录', ko: '로그인', ja: 'ログイン' }],
  ['Create account', { 'zh-CN': '创建账户', ko: '계정 만들기', ja: 'アカウント作成' }],
  [
    'By creating an account you agree to the',
    {
      'zh-CN': '创建账户即同意',
      ko: '계정 생성 시 동의하는 내용',
      ja: 'アカウント作成で同意する内容',
    },
  ],
  ['Terms of service', { 'zh-CN': '服务条款', ko: '서비스 약관', ja: '利用規約' }],
  ['Privacy policy', { 'zh-CN': '隐私政策', ko: '개인정보 처리방침', ja: 'プライバシーポリシー' }],
  ['Reset your password', { 'zh-CN': '重置密码', ko: '비밀번호 재설정', ja: 'パスワード再設定' }],
  [
    'Enter the email you use for TillTally and we will send you a link to choose a new password.',
    {
      'zh-CN': '输入 TillTally 邮箱以接收密码重置链接。',
      ko: 'TillTally 이메일을 입력하면 재설정 링크를 보내드립니다.',
      ja: 'TillTallyのメールを入力すると再設定リンクが届きます。',
    },
  ],
  ['Back to sign in', { 'zh-CN': '返回登录', ko: '로그인으로 돌아가기', ja: 'ログインに戻る' }],
  [
    'The link expires in 1 hour. Check your spam folder if it does not arrive.',
    {
      'zh-CN': '链接一小时后失效。如未收到，请查看垃圾邮件。',
      ko: '링크는 1시간 후 만료됩니다. 스팸함도 확인하세요.',
      ja: 'リンクは1時間有効です。届かない場合は迷惑メールを確認してください。',
    },
  ],
  ['Enter your email', { 'zh-CN': '输入邮箱', ko: '이메일 입력', ja: 'メールを入力' }],
  [
    'Send reset link',
    { 'zh-CN': '发送重置链接', ko: '재설정 링크 보내기', ja: '再設定リンクを送信' },
  ],
  [
    'Sign in with your new password',
    { 'zh-CN': '使用新密码登录', ko: '새 비밀번호로 로그인', ja: '新しいパスワードでログイン' },
  ],
  ['Request a new link', { 'zh-CN': '申请新链接', ko: '새 링크 요청', ja: '新しいリンクを申請' }],
  [
    'Choose a new password',
    { 'zh-CN': '设置新密码', ko: '새 비밀번호 설정', ja: '新しいパスワードを設定' },
  ],
  [
    'This reset link is incomplete or has expired. Request a new one below.',
    {
      'zh-CN': '链接不完整或已过期。请在下方重新申请。',
      ko: '링크가 불완전하거나 만료되었습니다. 아래에서 재요청하세요.',
      ja: 'リンクが不完全または期限切れです。下から再申請してください。',
    },
  ],
  [
    'Your password has been changed and you were signed out on every device.',
    {
      'zh-CN': '密码已更改，所有设备已退出。',
      ko: '비밀번호가 변경되어 모든 기기에서 로그아웃했습니다.',
      ja: 'パスワードを変更し全端末からログアウトしました。',
    },
  ],
  [
    'At least 10 characters. A short phrase of unrelated words works well.',
    {
      'zh-CN': '至少 10 个字符。建议组合无关联的词。',
      ko: '10자 이상으로 관련 없는 단어를 조합하세요.',
      ja: '10文字以上。関連のない単語の組み合わせがおすすめです。',
    },
  ],
  [
    'Save new password',
    { 'zh-CN': '保存新密码', ko: '새 비밀번호 저장', ja: '新しいパスワードを保存' },
  ],
  [
    'Loading session...',
    { 'zh-CN': '正在载入会话…', ko: '세션 로드 중…', ja: 'セッション読込中…' },
  ],
  [
    'Your session has ended. Please sign in again.',
    {
      'zh-CN': '会话已结束，请重新登录。',
      ko: '세션이 종료되었습니다. 다시 로그인하세요.',
      ja: 'セッションが終了しました。再ログインしてください。',
    },
  ],
  [
    'This link is incomplete. Open the latest email we sent you.',
    {
      'zh-CN': '链接不完整，请打开最新邮件。',
      ko: '링크가 불완전합니다. 최근 이메일을 여세요.',
      ja: 'リンクが不完全です。最新のメールを開いてください。',
    },
  ],
  ['Go to your dashboard', { 'zh-CN': '前往看板', ko: '대시보드로 이동', ja: 'ダッシュボードへ' }],
  ['Go to sign in', { 'zh-CN': '前往登录', ko: '로그인으로 이동', ja: 'ログインへ' }],
  ['Checking your link...', { 'zh-CN': '正在检查链接…', ko: '링크 확인 중…', ja: 'リンク確認中…' }],
  [
    'Could not connect to Shopify',
    { 'zh-CN': '无法连接 Shopify', ko: 'Shopify 연결 실패', ja: 'Shopify接続失敗' },
  ],
  ['Store address', { 'zh-CN': '店铺地址', ko: '스토어 주소', ja: 'ストアのアドレス' }],
  [
    'Enter your store address',
    { 'zh-CN': '输入店铺地址', ko: '스토어 주소 입력', ja: 'ストアのアドレスを入力' },
  ],
  [
    'Admin API access token',
    { 'zh-CN': 'Admin API 访问令牌', ko: 'Admin API 액세스 토큰', ja: 'Admin APIアクセストークン' },
  ],
  [
    'Paste the access token',
    { 'zh-CN': '粘贴访问令牌', ko: '액세스 토큰 붙여넣기', ja: 'アクセストークンを貼り付け' },
  ],
  [
    'Stored encrypted. It is never shown again, and disconnecting deletes it.',
    {
      'zh-CN': '加密保存，不再显示，断开连接即删除。',
      ko: '암호화해 저장하며 다시 표시하지 않습니다. 연결 해제 시 삭제됩니다.',
      ja: '暗号化して保存し再表示しません。切断時に削除します。',
    },
  ],
  [
    'Checking with Shopify...',
    { 'zh-CN': '正在向 Shopify 核验…', ko: 'Shopify 확인 중…', ja: 'Shopifyで確認中…' },
  ],
  ['Connect Shopify', { 'zh-CN': '连接 Shopify', ko: 'Shopify 연결', ja: 'Shopifyに接続' }],
  [
    'How to get an access token',
    { 'zh-CN': '如何获取访问令牌', ko: '액세스 토큰 받는 방법', ja: 'アクセストークンの取得方法' },
  ],
  [
    'In Shopify admin, open Settings → Apps and sales channels → Develop apps.',
    {
      'zh-CN': '在 Shopify 后台打开设置 → 应用和销售渠道 → 开发应用。',
      ko: 'Shopify 관리자에서 설정 → 앱 및 판매 채널 → 앱 개발을 여세요.',
      ja: 'Shopify管理画面で設定 → アプリと販売チャネル → アプリ開発を開きます。',
    },
  ],
  [
    'Create an app called TillTally and choose Configure Admin API scopes.',
    {
      'zh-CN': '创建名为 TillTally 的应用，选择配置 Admin API 范围。',
      ko: 'TillTally 앱을 만들고 Admin API 범위 구성을 선택하세요.',
      ja: 'TillTallyアプリを作成し、Admin APIスコープ設定を選択します。',
    },
  ],
  ['Tick', { 'zh-CN': '勾选', ko: '선택', ja: '選択' }],
  ['(add', { 'zh-CN': '（加选', ko: '(추가', ja: '（追加' }],
  [
    'for history older than 60 days), then save.',
    {
      'zh-CN': '以获取 60 天以前的记录），然后保存。',
      ko: '60일 이전 기록용) 후 저장하세요.',
      ja: 'で60日より前の履歴も取得）して保存します。',
    },
  ],
  [
    'Install the app and copy the Admin API access token. Shopify shows it only once.',
    {
      'zh-CN': '安装应用并复制 Admin API 访问令牌。仅显示一次。',
      ko: '앱을 설치하고 한 번만 표시되는 Admin API 액세스 토큰을 복사하세요.',
      ja: 'アプリをインストールし、一度だけ表示されるAdmin APIトークンをコピーします。',
    },
  ],
  ['Syncing now...', { 'zh-CN': '正在同步…', ko: '동기화 중…', ja: '同期中…' }],
  ['Failed', { 'zh-CN': '失败', ko: '실패', ja: '失敗' }],
  ['Never', { 'zh-CN': '从未', ko: '없음', ja: '未実行' }],
  [
    'Failed (last success',
    { 'zh-CN': '失败（上次成功', ko: '실패(최근 성공', ja: '失敗（前回成功' },
  ],
  ['Store', { 'zh-CN': '店铺', ko: '스토어', ja: 'ストア' }],
  ['Address', { 'zh-CN': '地址', ko: '주소', ja: 'アドレス' }],
  ['Store currency', { 'zh-CN': '店铺币种', ko: '스토어 통화', ja: 'ストア通貨' }],
  ['Connected', { 'zh-CN': '已连接', ko: '연결됨', ja: '接続済み' }],
  ['Last sync', { 'zh-CN': '上次同步', ko: '최근 동기화', ja: '前回の同期' }],
  ['This store sells in', { 'zh-CN': '店铺销售币种', ko: '스토어 판매 통화', ja: '販売通貨' }],
  [
    ', but the workspace reports in',
    { 'zh-CN': '，工作区报表币种', ko: '작업 공간 보고 통화', ja: 'レポート通貨' },
  ],
  [
    '. Change the workspace currency in Workspace settings so figures match.',
    {
      'zh-CN': '。请在工作区设置统一币种。',
      ko: '. 작업 공간 설정에서 통화를 맞추세요.',
      ja: '。ワークスペース設定で通貨を合わせてください。',
    },
  ],
  ['Syncing...', { 'zh-CN': '正在同步…', ko: '동기화 중…', ja: '同期中…' }],
  ['Sync now', { 'zh-CN': '立即同步', ko: '지금 동기화', ja: '今すぐ同期' }],
  [
    'Could not disconnect Shopify',
    { 'zh-CN': '无法断开 Shopify', ko: 'Shopify 연결 해제 실패', ja: 'Shopify切断失敗' },
  ],
  ['Disconnect Shopify', { 'zh-CN': '断开 Shopify', ko: 'Shopify 연결 해제', ja: 'Shopifyを切断' }],
  [
    'Disconnect Shopify?',
    { 'zh-CN': '断开 Shopify？', ko: 'Shopify 연결을 해제할까요?', ja: 'Shopifyを切断しますか？' },
  ],
  [
    'TillTally will delete the stored access token straight away and stop syncing. Products and orders already imported stay in this workspace.',
    {
      'zh-CN': '立即删除令牌并停止同步，保留已导入的商品和订单。',
      ko: '토큰을 즉시 삭제하고 동기화를 중지합니다. 가져온 상품과 주문은 유지됩니다.',
      ja: 'トークンをすぐ削除して同期を停止します。取込済みの商品と注文は残ります。',
    },
  ],
  ['Disconnect', { 'zh-CN': '断开连接', ko: '연결 해제', ja: '切断' }],
  ['Disconnecting...', { 'zh-CN': '正在断开…', ko: '연결 해제 중…', ja: '切断中…' }],
  [
    'Could not load the Shopify connection',
    { 'zh-CN': '无法载入 Shopify 连接', ko: 'Shopify 연결 로드 실패', ja: 'Shopify接続の読込失敗' },
  ],
  [
    'The Shopify sync failed.',
    { 'zh-CN': 'Shopify 同步失败。', ko: 'Shopify 동기화 실패.', ja: 'Shopify同期失敗。' },
  ],
  [
    'Shopify sync finished. See import history for details.',
    {
      'zh-CN': 'Shopify 同步完成，详情见导入历史。',
      ko: 'Shopify 동기화 완료. 가져오기 기록을 확인하세요.',
      ja: 'Shopify同期完了。取込履歴をご覧ください。',
    },
  ],
  [
    'Could not start the sync',
    { 'zh-CN': '无法开始同步', ko: '동기화 시작 실패', ja: '同期開始失敗' },
  ],
  ['Integrations', { 'zh-CN': '集成', ko: '연동', ja: '連携' }],
  [
    'Connect your Shopify store so products, stock and orders come in without CSV files.',
    {
      'zh-CN': '连接 Shopify 后无需 CSV 即可导入商品、库存和订单。',
      ko: 'Shopify를 연결해 CSV 없이 상품, 재고, 주문을 가져오세요.',
      ja: 'Shopify連携でCSVなしで商品、在庫、注文を取り込めます。',
    },
  ],
  [
    'Checking Shopify connection...',
    { 'zh-CN': '正在检查 Shopify 连接…', ko: 'Shopify 연결 확인 중…', ja: 'Shopify接続を確認中…' },
  ],
  [
    'Shopify was disconnected.',
    { 'zh-CN': '已断开 Shopify。', ko: 'Shopify 연결 해제 완료.', ja: 'Shopifyを切断しました。' },
  ],
  [
    'Shopify is not connected. Ask an admin or the owner to connect it.',
    {
      'zh-CN': 'Shopify 未连接。请联系管理员或所有者。',
      ko: 'Shopify 미연결. 관리자나 소유자에게 요청하세요.',
      ja: 'Shopify未接続。管理者か所有者に依頼してください。',
    },
  ],
  ['Connected to', { 'zh-CN': '已连接到', ko: '연결 대상', ja: '接続先' }],
  [
    '. The first sync has started.',
    {
      'zh-CN': '。首次同步已开始。',
      ko: '. 첫 동기화를 시작했습니다.',
      ja: '。初回同期を開始しました。',
    },
  ],
  ['Members', { 'zh-CN': '成员', ko: '구성원', ja: 'メンバー' }],
  ['(you)', { 'zh-CN': '（我）', ko: '(나)', ja: '（自分）' }],
  ['Role for', { 'zh-CN': '角色', ko: '역할', ja: '役割' }],
  ['Remove', { 'zh-CN': '移除', ko: '제거', ja: '削除' }],
  ['Invitation sent to', { 'zh-CN': '邀请已发送至', ko: '초대 수신 주소', ja: '招待先' }],
  ['Could not invite', { 'zh-CN': '无法邀请', ko: '초대 실패', ja: '招待失敗' }],
  ['Email address', { 'zh-CN': '邮箱地址', ko: '이메일 주소', ja: 'メールアドレス' }],
  ['Role', { 'zh-CN': '角色', ko: '역할', ja: '役割' }],
  ['Send invite', { 'zh-CN': '发送邀请', ko: '초대 보내기', ja: '招待を送る' }],
  [
    'Analysts can save analysis and generate reports. Viewers can look but not change anything. Admins can also import data and manage people.',
    {
      'zh-CN': '分析师可保存分析、生成报表。查看者只读。管理员还可导入数据和管理成员。',
      ko: '분석가는 분석 저장과 보고서 생성이 가능하며 열람자는 읽기만 가능합니다. 관리자는 가져오기와 구성원 관리도 가능합니다.',
      ja: '分析担当者は分析の保存とレポート作成、閲覧者は閲覧のみ、管理者は取込とメンバー管理もできます。',
    },
  ],
  ['Pending invitations', { 'zh-CN': '待处理邀请', ko: '대기 중인 초대', ja: '保留中の招待' }],
  ['invitation for', { 'zh-CN': '邀请对象', ko: '초대 대상', ja: '招待対象' }],
  [
    'This invitation has expired. Ask the person who invited you to send a new one.',
    {
      'zh-CN': '邀请已过期，请邀请人重新发送。',
      ko: '초대가 만료되었습니다. 재전송을 요청하세요.',
      ja: '招待期限切れです。再送を依頼してください。',
    },
  ],
  [
    'This invitation was cancelled. Ask for a new one if you still need access.',
    {
      'zh-CN': '邀请已取消，请重新申请。',
      ko: '초대가 취소되었습니다. 다시 요청하세요.',
      ja: '招待は取り消されました。再申請してください。',
    },
  ],
  [
    'This invitation has already been used.',
    { 'zh-CN': '邀请已使用。', ko: '사용된 초대입니다.', ja: '使用済みの招待です。' },
  ],
  [
    'This invitation link is incomplete.',
    {
      'zh-CN': '邀请链接不完整。',
      ko: '초대 링크가 불완전합니다.',
      ja: '招待リンクが不完全です。',
    },
  ],
  ['Invalid invitation', { 'zh-CN': '无效邀请', ko: '잘못된 초대', ja: '無効な招待' }],
  [
    'Could not accept the invitation',
    { 'zh-CN': '无法接受邀请', ko: '초대 수락 실패', ja: '招待の承諾失敗' },
  ],
  ['Join', { 'zh-CN': '加入', ko: '참여', ja: '参加' }],
  [
    'Workspace invitation',
    { 'zh-CN': '工作区邀请', ko: '작업 공간 초대', ja: 'ワークスペースへの招待' },
  ],
  [
    'Checking your invitation...',
    { 'zh-CN': '正在检查邀请…', ko: '초대 확인 중…', ja: '招待確認中…' },
  ],
  ['Go to TillTally', { 'zh-CN': '前往 TillTally', ko: 'TillTally로 이동', ja: 'TillTallyへ' }],
  ['to join', { 'zh-CN': '加入', ko: '참여', ja: '参加先' }],
  [
    'Create an account to join',
    { 'zh-CN': '创建账户并加入', ko: '계정 생성 후 참여', ja: 'アカウントを作成して参加' },
  ],
  [
    'I already have an account',
    { 'zh-CN': '已有账户', ko: '기존 계정 사용', ja: 'アカウントをお持ちの場合' },
  ],
  ['You are signed in as', { 'zh-CN': '当前登录身份', ko: '현재 계정', ja: 'ログイン中' }],
  [
    '. Sign out, then sign in or create an account with',
    {
      'zh-CN': '。请退出后使用以下邮箱登录或注册',
      ko: '. 로그아웃 후 다음 이메일로 로그인 또는 가입하세요',
      ja: '。ログアウトし次のメールでログインまたは登録してください',
    },
  ],
  ['to accept.', { 'zh-CN': '以接受邀请。', ko: '초대 수락용.', ja: '招待承諾用。' }],
  ['Joining...', { 'zh-CN': '正在加入…', ko: '참여 중…', ja: '参加中…' }],
  [
    'Invite someone before transferring ownership',
    { 'zh-CN': '转让前请先邀请成员', ko: '양도 전에 구성원 초대', ja: '譲渡前にメンバーを招待' },
  ],
  ['Transfer ownership', { 'zh-CN': '转让所有权', ko: '소유권 양도', ja: '所有権を譲渡' }],
  [
    'Leave this workspace',
    { 'zh-CN': '离开此工作区', ko: '이 작업 공간 나가기', ja: 'このワークスペースを退出' },
  ],
  ['Leave', { 'zh-CN': '离开', ko: '나가기', ja: '退出' }],
  [
    'You will lose access straight away. An admin or the owner can invite you again later.',
    {
      'zh-CN': '将立即失去访问权，管理员或所有者可再次邀请你。',
      ko: '즉시 접근 권한을 잃습니다. 관리자나 소유자가 다시 초대할 수 있습니다.',
      ja: 'すぐにアクセス権を失います。管理者か所有者が再招待できます。',
    },
  ],
  [
    'Leave workspace',
    { 'zh-CN': '离开工作区', ko: '작업 공간 나가기', ja: 'ワークスペースを退出' },
  ],
  ['Leaving...', { 'zh-CN': '正在离开…', ko: '나가는 중…', ja: '退出中…' }],
  [
    'Transfer ownership?',
    { 'zh-CN': '转让所有权？', ko: '소유권을 양도할까요?', ja: '所有権を譲渡しますか？' },
  ],
  [
    'The new owner gets full control, including deleting the workspace. You will become an admin.',
    {
      'zh-CN': '新所有者获得包括删除工作区在内的全部权限，你将成为管理员。',
      ko: '새 소유자에게 삭제를 포함한 모든 권한이 부여되고 본인은 관리자가 됩니다.',
      ja: '新しい所有者は削除を含む全権を得ます。あなたは管理者になります。',
    },
  ],
  ['Transferring...', { 'zh-CN': '正在转让…', ko: '양도 중…', ja: '譲渡中…' }],
  ['New owner', { 'zh-CN': '新所有者', ko: '새 소유자', ja: '新しい所有者' }],
  [
    'Your export has been downloaded.',
    {
      'zh-CN': '导出文件已下载。',
      ko: '내보낸 파일 다운로드 완료.',
      ja: '出力ファイルをダウンロードしました。',
    },
  ],
  ['Export failed', { 'zh-CN': '导出失败', ko: '내보내기 실패', ja: '出力失敗' }],
  ['" was deleted.', { 'zh-CN': '”已删除。', ko: '” 삭제 완료.', ja: '」を削除しました。' }],
  ['Delete failed', { 'zh-CN': '删除失败', ko: '삭제 실패', ja: '削除失敗' }],
  [
    'Download everything in this workspace as CSV files you can open in a spreadsheet or import elsewhere.',
    {
      'zh-CN': '将此工作区全部数据下载为 CSV，供电子表格或其他工具使用。',
      ko: '작업 공간 전체 데이터를 스프레드시트용 CSV로 받습니다.',
      ja: 'ワークスペース全体を表計算ソフトなどで使えるCSVで取得します。',
    },
  ],
  ['Preparing export...', { 'zh-CN': '正在准备导出…', ko: '내보내기 준비 중…', ja: '出力準備中…' }],
  [
    'Export workspace data',
    {
      'zh-CN': '导出工作区数据',
      ko: '작업 공간 데이터 내보내기',
      ja: 'ワークスペースのデータを出力',
    },
  ],
  ['Delete workspace', { 'zh-CN': '删除工作区', ko: '작업 공간 삭제', ja: 'ワークスペースを削除' }],
  [
    'Delete this workspace?',
    {
      'zh-CN': '删除此工作区？',
      ko: '작업 공간을 삭제할까요?',
      ja: 'このワークスペースを削除しますか？',
    },
  ],
  [
    'This permanently deletes',
    { 'zh-CN': '将永久删除', ko: '영구 삭제 대상', ja: '完全に削除する対象' },
  ],
  [
    'with all its products, orders, imports, reports and saved analysis, for every member. Export your data first if you might need it.',
    {
      'zh-CN': '及所有成员的商品、订单、导入、报表和已保存分析。需要时请先导出。',
      ko: '및 모든 구성원의 상품, 주문, 가져오기, 보고서, 저장 분석을 삭제합니다. 필요하면 먼저 내보내세요.',
      ja: 'および全員の商品、注文、取込、レポート、保存分析。必要なら先に出力してください。',
    },
  ],
  ['Team', { 'zh-CN': '团队', ko: '팀', ja: 'チーム' }],
  [
    'People in this workspace',
    { 'zh-CN': '工作区成员', ko: '작업 공간 구성원', ja: 'ワークスペースのメンバー' },
  ],
  [
    'Loading members...',
    { 'zh-CN': '正在载入成员…', ko: '구성원 로드 중…', ja: 'メンバー読込中…' },
  ],
  [
    'will lose access to',
    { 'zh-CN': '将失去访问权', ko: '접근 권한 상실', ja: 'アクセス権を失う対象' },
  ],
  [
    'immediately. Their private saved reports in this workspace are deleted.',
    {
      'zh-CN': '，立即生效。其个人报表会从工作区删除。',
      ko: '즉시 적용되며 개인 저장 보고서도 삭제됩니다.',
      ja: '即時適用され、個人の保存レポートも削除されます。',
    },
  ],
  ['Remove member', { 'zh-CN': '移除成员', ko: '구성원 제거', ja: 'メンバーを削除' }],
  ['Removing...', { 'zh-CN': '正在移除…', ko: '제거 중…', ja: '削除中…' }],
  [
    'Workspace settings saved.',
    {
      'zh-CN': '工作区设置已保存。',
      ko: '작업 공간 설정 저장 완료.',
      ja: 'ワークスペース設定を保存しました。',
    },
  ],
  ['Could not save', { 'zh-CN': '无法保存', ko: '저장 실패', ja: '保存失敗' }],
  ['Workspace details', { 'zh-CN': '工作区详情', ko: '작업 공간 상세', ja: 'ワークスペース詳細' }],
  [
    'Money is shown in this currency, and dates like “yesterday” follow this time zone.',
    {
      'zh-CN': '金额使用此币种，“昨天”等日期按此时区计算。',
      ko: '금액은 이 통화로 표시하며 어제 등의 날짜는 이 시간대를 따릅니다.',
      ja: '金額はこの通貨で表示し、昨日などの日付はこの時間帯に従います。',
    },
  ],
  ['Workspace name', { 'zh-CN': '工作区名称', ko: '작업 공간 이름', ja: 'ワークスペース名' }],
  ['Currency', { 'zh-CN': '币种', ko: '통화', ja: '通貨' }],
  ['Time zone', { 'zh-CN': '时区', ko: '시간대', ja: 'タイムゾーン' }],
  ['Save settings', { 'zh-CN': '保存设置', ko: '설정 저장', ja: '設定を保存' }],
  ['Template only.', { 'zh-CN': '仅为模板。', ko: '템플릿입니다.', ja: 'テンプレートです。' }],
  [
    'This text has not yet been reviewed by a lawyer for this service. It describes how TillTally handles data, but it is not a binding agreement until the operator has reviewed and published it.',
    {
      'zh-CN': '此文本尚未经律师审阅，介绍 TillTally 的数据处理方式，运营方审核发布前不具约束力。',
      ko: '법률 검토 전의 데이터 처리 안내이며 운영자 검토 및 게시 전에는 구속력이 없습니다.',
      ja: '法務確認前のデータ処理説明です。運営者の確認と公開までは拘束力がありません。',
    },
  ],
  ['Last updated', { 'zh-CN': '最后更新', ko: '최근 업데이트', ja: '最終更新' }],
  ['Legal and help', { 'zh-CN': '法律与帮助', ko: '법적 고지 및 도움말', ja: '法的情報とヘルプ' }],
  ['Contact support', { 'zh-CN': '联系支持', ko: '지원 문의', ja: 'サポートに連絡' }],
  [
    'What files can I import?',
    {
      'zh-CN': '可以导入哪些文件？',
      ko: '어떤 파일을 가져올 수 있나요?',
      ja: 'どのファイルを取り込めますか？',
    },
  ],
  [
    'Orders (optionally with line items) and products as CSV files up to 25 MB. Most POS and e-commerce exports work: TillTally recognises common column names and lets you map the rest. Download a template from the Imports page if you are starting from scratch.',
    {
      'zh-CN':
        '支持不超过 25 MB 的订单（可含明细）和商品 CSV。大部分收银及电商导出文件均可使用。常见列名自动识别，其余可手动映射。可从导入页下载模板。',
      ko: '25MB 이하 주문(품목 선택) 및 상품 CSV를 지원합니다. 대부분의 POS 및 전자상거래 파일에서 일반 열은 자동 인식하며 나머지는 직접 연결합니다. 가져오기에서 템플릿을 받으세요.',
      ja: '25MB以下の注文（明細は任意）と商品CSVに対応します。大半のPOS・EC出力で一般的な列名は自動認識し、残りは手動で対応付けます。取込画面からテンプレートを取得できます。',
    },
  ],
  [
    'How does the Shopify connection work?',
    {
      'zh-CN': 'Shopify 如何连接？',
      ko: 'Shopify는 어떻게 연결하나요?',
      ja: 'Shopify連携の仕組みは？',
    },
  ],
  [
    'An admin connects the store on the Imports page with an Admin API token from a Shopify custom app (read-only scopes). Each sync refreshes every product’s stock and cost and brings in new or changed orders; cancelled orders are removed and test orders ignored. Every sync appears in import history. Disconnecting deletes the token straight away.',
    {
      'zh-CN':
        '管理员在导入页用 Shopify 自定义应用的只读 Admin API 令牌连接店铺。同步会更新全部商品库存和成本，导入新增或变动订单，移除取消订单并忽略测试订单。每次同步都有记录，断开连接会立即删除令牌。',
      ko: '관리자가 가져오기에서 Shopify 맞춤 앱의 읽기 전용 Admin API 토큰으로 연결합니다. 동기화마다 전체 재고와 원가를 갱신하고 새 주문과 변경분을 반영하며 취소 주문은 제거하고 테스트 주문은 제외합니다. 기록이 남으며 연결 해제 시 토큰은 즉시 삭제됩니다.',
      ja: '管理者が取込画面でShopifyカスタムアプリの読取専用Admin APIトークンを使います。同期ごとに全商品の在庫と原価を更新し、新規・変更注文を取り込み、取消分を削除してテスト分を除外します。履歴が残り、切断時にトークンはすぐ削除されます。',
    },
  ],
  [
    'A row failed validation. What now?',
    {
      'zh-CN': '行验证失败怎么办？',
      ko: '행 검증 실패 시에는 어떻게 하나요?',
      ja: '行の検証に失敗したら？',
    },
  ],
  [
    'Open “Fix row” in the row review to correct the value in place, or skip the invalid rows. Nothing is imported until you confirm, and every import is listed in import history with its issues.',
    {
      'zh-CN': '在行复核中选择“修正行”，或跳过无效行。确认后才导入，历史记录会保留问题。',
      ko: '행 검토에서 행 수정을 선택하거나 잘못된 행을 건너뛰세요. 확인 후에만 가져오며 문제도 기록됩니다.',
      ja: '行確認で「行を修正」を選ぶか無効行をスキップします。確定後に取り込まれ、問題も履歴に残ります。',
    },
  ],
  [
    'How are inventory risks worked out?',
    {
      'zh-CN': '如何判定库存风险？',
      ko: '재고 위험은 어떻게 판단하나요?',
      ja: '在庫リスクの判定基準は？',
    },
  ],
  [
    'Low stock means 5 units or fewer. Stockout risk is low stock that sold more than 10 units in the last 30 days. Slow movers have not sold for 60 days and dead stock for 90 days. Overstock means more than 90 days of stock at the current sales pace.',
    {
      'zh-CN':
        '库存不超过 5 件为库存偏低，其中近 30 天销量超过 10 件为缺货风险。60 天无销售为滞销，90 天为呆滞。按当前销售速度库存超过 90 天为积压。',
      ko: '재고 5개 이하는 부족, 이 중 30일 판매량 10개 초과는 품절 위험입니다. 60일 미판매는 저회전, 90일은 장기 미판매입니다. 현재 속도로 90일분 초과는 과잉입니다.',
      ja: '5点以下は在庫僅少、そのうち30日間で10点超販売なら欠品リスクです。60日販売なしは低回転、90日は不動在庫です。現在のペースで90日分超なら過剰在庫です。',
    },
  ],
  [
    'Who can see and change my workspace?',
    {
      'zh-CN': '谁能查看和修改工作区？',
      ko: '누가 작업 공간을 보고 변경할 수 있나요?',
      ja: '誰が閲覧・変更できますか？',
    },
  ],
  [
    'Only people you invite. Viewers can look; analysts can also save analysis and generate reports; admins can also import data and manage people; only the owner can delete the workspace or hand it over.',
    {
      'zh-CN':
        '仅受邀者。查看者只读，分析师还可保存分析和生成报表，管理员还可导入和管理成员。仅所有者可删除或转让工作区。',
      ko: '초대된 사람만 가능합니다. 열람자는 조회, 분석가는 분석 저장과 보고서 생성, 관리자는 가져오기와 구성원 관리까지 가능합니다. 삭제와 양도는 소유자만 가능합니다.',
      ja: '招待者のみです。閲覧者は閲覧、分析担当者は分析保存とレポート作成、管理者は取込とメンバー管理も可能です。削除と譲渡は所有者のみです。',
    },
  ],
  [
    'Can I get my data out or delete it?',
    {
      'zh-CN': '能导出或删除数据吗？',
      ko: '데이터를 내보내거나 삭제할 수 있나요?',
      ja: 'データの出力や削除はできますか？',
    },
  ],
  [
    'Yes. Owners and admins can export a workspace as CSV files from Workspace settings. Anyone can download their personal data or delete their account from Account settings.',
    {
      'zh-CN': '所有者和管理员可在工作区设置导出 CSV。任何人都可在账户设置下载个人数据或删除账户。',
      ko: '소유자와 관리자는 작업 공간 설정에서 CSV를 내보낼 수 있습니다. 누구나 계정 설정에서 개인 데이터를 받거나 계정을 삭제할 수 있습니다.',
      ja: '所有者と管理者はワークスペース設定でCSVを出力できます。誰でもアカウント設定から個人データの取得やアカウント削除ができます。',
    },
  ],
  [
    'I forgot my password or my account is locked.',
    {
      'zh-CN': '忘记密码或账户被锁怎么办？',
      ko: '비밀번호를 잊었거나 계정이 잠겼어요.',
      ja: 'パスワード忘れやロックの場合は？',
    },
  ],
  [
    'Use “Forgot your password?” on the sign-in page. After five wrong passwords the account is locked for 15 minutes to protect you; resetting your password unlocks it straight away.',
    {
      'zh-CN': '使用登录页“忘记密码”。输错五次会锁定 15 分钟，重置密码立即解锁。',
      ko: '로그인에서 비밀번호 찾기를 사용하세요. 5회 오류 시 15분 잠기며 재설정하면 즉시 해제됩니다.',
      ja: 'ログイン画面のパスワード再設定を使います。5回誤ると15分ロックされ、再設定ですぐ解除されます。',
    },
  ],
  [
    'Does Ask TillTally send my data to an AI service?',
    {
      'zh-CN': '智能问答会把数据发送给 AI 服务吗？',
      ko: '질문 기능이 AI 서비스에 데이터를 보내나요?',
      ja: '質問機能はAIサービスにデータを送りますか？',
    },
  ],
  [
    'No. Questions are turned into a reviewable analysis plan by TillTally’s own rules and run only against your workspace. An optional self-hosted model can be enabled by the operator; it only sees your question, never your sales data.',
    {
      'zh-CN':
        '不会。内置规则将问题转成可复核的方案，仅在当前工作区运行。运营方可选用自托管模型，仅接收问题，不接收销售数据。',
      ko: '아니요. 자체 규칙으로 검토 가능한 계획을 만들어 현재 작업 공간에서만 실행합니다. 운영자가 선택한 자체 호스팅 모델도 질문만 보고 매출 데이터는 보지 않습니다.',
      ja: 'いいえ。独自ルールで確認可能な計画に変換し、現在のワークスペースでのみ実行します。任意の自社運用モデルにも質問だけが渡り、販売データは渡りません。',
    },
  ],
  [
    'Help and FAQ',
    { 'zh-CN': '帮助与常见问题', ko: '도움말 및 자주 묻는 질문', ja: 'ヘルプとよくある質問' },
  ],
  [
    'Can’t find what you need? Email',
    { 'zh-CN': '仍需帮助？请发邮件至', ko: '추가 문의 이메일', ja: 'お問い合わせ先' },
  ],
  [
    '. If something failed, include the reference code shown with the error so we can find it.',
    {
      'zh-CN': '。如遇错误，请附上错误参考码。',
      ko: '. 오류 발생 시 참조 코드를 포함하세요.',
      ja: '。エラーの場合は参照コードを添えてください。',
    },
  ],
  [
    'Loading analytics workspace...',
    {
      'zh-CN': '正在载入分析工作区…',
      ko: '분석 작업 공간 로드 중…',
      ja: '分析ワークスペースを読込中…',
    },
  ],
  ['Loading metrics', { 'zh-CN': '正在载入指标', ko: '지표 로드 중', ja: '指標読込中' }],
  ['Type', { 'zh-CN': '输入', ko: '입력', ja: '入力' }],
  ['to confirm', { 'zh-CN': '以确认', ko: '확인용', ja: 'して確認' }],
  [
    'Unable to preview CSV',
    { 'zh-CN': '无法预览 CSV', ko: 'CSV 미리보기 실패', ja: 'CSVプレビュー失敗' },
  ],
  [
    'Unable to load import history',
    { 'zh-CN': '无法载入导入历史', ko: '가져오기 기록 로드 실패', ja: '取込履歴の読込失敗' },
  ],
  [
    'Choose a .csv file',
    { 'zh-CN': '选择 .csv 文件', ko: '.csv 파일 선택', ja: '.csvファイルを選択' },
  ],
  [
    'CSV file must be 25 MB or smaller',
    { 'zh-CN': 'CSV 文件不得超过 25 MB', ko: 'CSV는 25MB 이하', ja: 'CSVは25MB以下' },
  ],
  [
    'Select a business before importing data',
    { 'zh-CN': '导入前请先选择商家', ko: '가져오기 전 사업장 선택', ja: '取込前に事業者を選択' },
  ],
  ['Choose a CSV file', { 'zh-CN': '选择 CSV 文件', ko: 'CSV 파일 선택', ja: 'CSVファイルを選択' }],
  [
    'CSV preview is still loading',
    { 'zh-CN': '正在载入 CSV 预览', ko: 'CSV 미리보기 로드 중', ja: 'CSVプレビュー読込中' },
  ],
  [
    'Preview the CSV before importing',
    { 'zh-CN': '请先预览 CSV', ko: '먼저 CSV 미리보기', ja: '先にCSVをプレビュー' },
  ],
  [
    'Inventory snapshot files can be previewed but not imported. Update stock levels with a products CSV that includes current_stock.',
    {
      'zh-CN': '库存快照只能预览。请用含 current_stock 的商品 CSV 更新库存。',
      ko: '재고 스냅샷은 미리보기만 가능합니다. current_stock이 포함된 상품 CSV로 재고를 갱신하세요.',
      ja: '在庫スナップショットはプレビュー専用です。current_stockを含む商品CSVで在庫を更新してください。',
    },
  ],
  [
    'Map required fields before importing:',
    { 'zh-CN': '请先映射必填字段', ko: '필수 필드 매핑 필요', ja: '必須項目の割り当てが必要' },
  ],
  [
    'Review failed rows before importing. Skip invalid rows or cancel the import.',
    {
      'zh-CN': '请检查失败行，跳过无效行或取消导入。',
      ko: '실패 행을 검토하고 건너뛰거나 가져오기를 취소하세요.',
      ja: 'エラー行を確認し、無効行をスキップするか取込を中止してください。',
    },
  ],
  ['Import failed', { 'zh-CN': '导入失败', ko: '가져오기 실패', ja: '取込失敗' }],
  [
    'Unable to load import report',
    { 'zh-CN': '无法载入导入报告', ko: '가져오기 보고서 로드 실패', ja: '取込レポートの読込失敗' },
  ],
  [
    'Map required fields before saving a template',
    {
      'zh-CN': '保存模板前请映射必填字段',
      ko: '저장 전 필수 필드 매핑',
      ja: '保存前に必須項目を割り当て',
    },
  ],
  [
    'Suggestions applied. Review mappings before importing.',
    {
      'zh-CN': '已应用建议。导入前请检查映射。',
      ko: '제안 적용 완료. 매핑을 확인하세요.',
      ja: '提案を適用しました。取込前に割り当てを確認してください。',
    },
  ],
  ['Data import', { 'zh-CN': '数据导入', ko: '데이터 가져오기', ja: 'データ取込' }],
  ['CSV imports', { 'zh-CN': 'CSV 导入', ko: 'CSV 가져오기', ja: 'CSV取込' }],
  [
    'Select a business to import data',
    { 'zh-CN': '选择商家导入数据', ko: '가져올 사업장 선택', ja: '取込先の事業者を選択' },
  ],
  [
    'Create or select a business before importing CSV data.',
    {
      'zh-CN': '导入前请创建或选择商家。',
      ko: '사업장을 만들거나 선택하세요.',
      ja: '事業者を作成または選択してください。',
    },
  ],
  [
    'Not sure about the columns?',
    { 'zh-CN': '不确定列格式？', ko: '열 형식이 궁금하세요?', ja: '列の形式が不明ですか？' },
  ],
  ['Download the', { 'zh-CN': '下载', ko: '다운로드', ja: 'ダウンロード' }],
  [
    'and fill it in, or upload your own export and map the columns.',
    {
      'zh-CN': '填写，或上传自己的文件并映射列。',
      ko: '작성하거나 파일을 올리고 열을 연결하세요.',
      ja: 'に記入するか、ファイルをアップロードして列を割り当てます。',
    },
  ],
  [
    'Only admins and the owner can import data into this workspace. You can still review import history below.',
    {
      'zh-CN': '仅管理员和所有者可导入。你仍可查看下方历史。',
      ko: '관리자와 소유자만 가져올 수 있습니다. 아래 기록은 볼 수 있습니다.',
      ja: '取込は管理者と所有者のみ可能です。履歴は下で確認できます。',
    },
  ],
  ['Tags', { 'zh-CN': '标签', ko: '태그', ja: 'タグ' }],
  [
    'Orders or products, up to 25 MB',
    {
      'zh-CN': '订单或商品，最多 25 MB',
      ko: '주문 또는 상품, 최대 25MB',
      ja: '注文または商品、最大25MB',
    },
  ],
  [
    'Reading CSV preview...',
    { 'zh-CN': '正在读取预览…', ko: '미리보기 읽는 중…', ja: 'プレビュー読込中…' },
  ],
  [
    'This Shopify file contains orders tagged trademe. A separate Trade Me export may include the same sales. Before confirming, compare the Trade Me order number in Shopify Notes with the marketplace receipt. Count each verified purchase once and set aside uncertain matches. Separate purchases can have the same price.',
    {
      'zh-CN':
        '此 Shopify 文件含 trademe 标签订单。Trade Me 导出可能重复，请将 Shopify 备注里的订单号与平台收据核对。每笔确认的交易只计一次，不确定的暂缓。不同交易可能同价。',
      ko: 'trademe 태그 주문이 Trade Me 내역과 겹칠 수 있습니다. Shopify 메모의 주문 번호와 영수증을 대조하고 확인된 구매는 한 번만 집계하세요. 불확실하면 보류하세요. 다른 거래도 가격이 같을 수 있습니다.',
      ja: 'trademeタグ付き注文はTrade Me出力と重複する可能性があります。Shopifyメモの注文番号を領収書と照合し、確認済みの購入のみ一度ずつ計上してください。不明分は保留し、同額の別取引に注意してください。',
    },
  ],
  ['Importing...', { 'zh-CN': '正在导入…', ko: '가져오는 중…', ja: '取込中…' }],
  ['Confirm import', { 'zh-CN': '确认导入', ko: '가져오기 확인', ja: '取込を確定' }],
  ['CSV preview', { 'zh-CN': 'CSV 预览', ko: 'CSV 미리보기', ja: 'CSVプレビュー' }],
  ['rows /', { 'zh-CN': '行 /', ko: '행 /', ja: '行 /' }],
  ['Headers', { 'zh-CN': '表头', ko: '헤더', ja: '見出し' }],
  ['Mapping template', { 'zh-CN': '映射模板', ko: '매핑 템플릿', ja: '割り当てテンプレート' }],
  [
    'Saved mapping ready',
    { 'zh-CN': '已保存的映射就绪', ko: '저장 매핑 준비 완료', ja: '保存済みの割り当てを使用可能' },
  ],
  ['Save this mapping', { 'zh-CN': '保存此映射', ko: '이 매핑 저장', ja: 'この割り当てを保存' }],
  ['Header match', { 'zh-CN': '表头匹配', ko: '헤더 일치', ja: '見出し一致' }],
  ['Using', { 'zh-CN': '使用中', ko: '사용 중', ja: '使用中' }],
  ['Found', { 'zh-CN': '已找到', ko: '찾음', ja: '検出' }],
  ['Use', { 'zh-CN': '使用', ko: '사용', ja: '使用' }],
  ['Ignore', { 'zh-CN': '忽略', ko: '무시', ja: '無視' }],
  ['Template name', { 'zh-CN': '模板名称', ko: '템플릿 이름', ja: 'テンプレート名' }],
  ['Update template', { 'zh-CN': '更新模板', ko: '템플릿 업데이트', ja: 'テンプレート更新' }],
  ['Save template', { 'zh-CN': '保存模板', ko: '템플릿 저장', ja: 'テンプレート保存' }],
  [
    'Complete required mappings before saving a template.',
    {
      'zh-CN': '保存前请完成必填映射。',
      ko: '저장 전 필수 매핑을 완료하세요.',
      ja: '保存前に必須項目を割り当ててください。',
    },
  ],
  ['Mapping suggestions', { 'zh-CN': '映射建议', ko: '매핑 제안', ja: '割り当て候補' }],
  [
    'Header and sample-value matches',
    { 'zh-CN': '表头与示例值匹配', ko: '헤더 및 샘플값 일치', ja: '見出しとサンプル値の一致' },
  ],
  ['Apply suggestions', { 'zh-CN': '应用建议', ko: '제안 적용', ja: '提案を適用' }],
  [
    'No confident suggestions found.',
    { 'zh-CN': '未找到可靠建议。', ko: '신뢰할 만한 제안 없음.', ja: '確度の高い候補なし。' },
  ],
  ['Column mapping', { 'zh-CN': '列映射', ko: '열 매핑', ja: '列の割り当て' }],
  [
    'Map CSV columns to TillTally fields',
    {
      'zh-CN': '将 CSV 列映射到 TillTally 字段',
      ko: 'CSV 열을 TillTally 필드에 연결',
      ja: 'CSV列をTillTallyの項目に割り当て',
    },
  ],
  [
    'Required mappings missing:',
    { 'zh-CN': '缺少必填映射', ko: '필수 매핑 누락', ja: '必須項目の割り当て不足' },
  ],
  ['Required', { 'zh-CN': '必填', ko: '필수', ja: '必須' }],
  ['Not mapped', { 'zh-CN': '未映射', ko: '미연결', ja: '未設定' }],
  ['Mapped preview', { 'zh-CN': '映射预览', ko: '매핑 미리보기', ja: '割り当てプレビュー' }],
  ['preview rows', { 'zh-CN': '行预览', ko: '행 미리보기', ja: '行のプレビュー' }],
  [
    'Map at least one field to preview transformed rows.',
    {
      'zh-CN': '至少映射一个字段以预览。',
      ko: '미리보려면 필드를 하나 이상 연결하세요.',
      ja: 'プレビューには1項目以上割り当ててください。',
    },
  ],
  [
    'No data rows found.',
    { 'zh-CN': '未找到数据行。', ko: '데이터 행 없음.', ja: 'データ行なし。' },
  ],
  ['Mapped preview rows', { 'zh-CN': '映射后预览行', ko: '매핑 결과 행', ja: '割り当て後の行' }],
  ['Row review', { 'zh-CN': '复核行', ko: '행 검토', ja: '行の確認' }],
  [
    'Validate mapped rows before import',
    {
      'zh-CN': '导入前验证映射行',
      ko: '가져오기 전 매핑 행 검증',
      ja: '取込前に割り当て済みの行を検証',
    },
  ],
  ['rows checked', { 'zh-CN': '行已检查', ko: '행 검사 완료', ja: '行確認済み' }],
  ['Valid', { 'zh-CN': '有效', ko: '유효', ja: '有効' }],
  [
    'All mapped rows passed preflight validation.',
    {
      'zh-CN': '所有映射行均通过预检。',
      ko: '모든 행이 사전 검증을 통과했습니다.',
      ja: '全行が事前検証に合格しました。',
    },
  ],
  [
    'Warning rows can still be imported. Server-side import history will keep final warning details.',
    {
      'zh-CN': '预警行仍可导入，最终预警见导入历史。',
      ko: '경고 행도 가져올 수 있습니다. 최종 경고는 기록을 확인하세요.',
      ja: '警告行も取込可能です。最終警告は履歴で確認できます。',
    },
  ],
  [
    'failed rows approved to be skipped during import.',
    {
      'zh-CN': '个失败行将在导入时跳过。',
      ko: '개 실패 행 건너뛰기 승인됨.',
      ja: '件のエラー行をスキップします。',
    },
  ],
  [
    'failed rows need a decision before import.',
    {
      'zh-CN': '个失败行待处理。',
      ko: '개 실패 행 검토 필요.',
      ja: '件のエラー行の処理が必要です。',
    },
  ],
  ['Row validation issues', { 'zh-CN': '行验证问题', ko: '행 검증 문제', ja: '行検証の問題' }],
  ['Field', { 'zh-CN': '字段', ko: '필드', ja: '項目' }],
  ['Issue', { 'zh-CN': '问题', ko: '문제', ja: '問題' }],
  [
    'Showing first 50 issues.',
    { 'zh-CN': '显示前 50 个问题。', ko: '첫 50개 문제 표시.', ja: '先頭50件を表示。' },
  ],
  [
    'more will be preserved in import history.',
    {
      'zh-CN': '个其他问题将保留在历史记录。',
      ko: '개 추가 문제는 기록에 보존됩니다.',
      ja: '件の残りは履歴に保存されます。',
    },
  ],
  [
    'Skip invalid rows',
    { 'zh-CN': '跳过无效行', ko: '잘못된 행 건너뛰기', ja: '無効行をスキップ' },
  ],
  ['Cancel import', { 'zh-CN': '取消导入', ko: '가져오기 취소', ja: '取込を中止' }],
  [
    'No valid rows will be written if you continue.',
    {
      'zh-CN': '继续操作将不会写入任何有效行。',
      ko: '계속해도 유효한 행이 저장되지 않습니다.',
      ja: '続けても有効行は保存されません。',
    },
  ],
  ['Import result', { 'zh-CN': '导入结果', ko: '가져오기 결과', ja: '取込結果' }],
  [
    'Loading import report...',
    { 'zh-CN': '正在载入导入报告…', ko: '가져오기 보고서 로드 중…', ja: '取込レポート読込中…' },
  ],
  ['No import selected', { 'zh-CN': '未选择导入', ko: '선택한 가져오기 없음', ja: '取込未選択' }],
  [
    'Results and row-level issues will appear here.',
    {
      'zh-CN': '结果和行问题将在此显示。',
      ko: '결과 및 행 문제가 표시됩니다.',
      ja: '結果と行の問題をここに表示します。',
    },
  ],
  ['Issues', { 'zh-CN': '问题', ko: '문제', ja: '問題' }],
  [
    'No row issues found.',
    { 'zh-CN': '未发现行问题。', ko: '행 문제 없음.', ja: '行の問題なし。' },
  ],
  ['Error', { 'zh-CN': '错误', ko: '오류', ja: 'エラー' }],
  ['Import history', { 'zh-CN': '导入历史', ko: '가져오기 기록', ja: '取込履歴' }],
  ['Recent jobs', { 'zh-CN': '最近任务', ko: '최근 작업', ja: '最近の処理' }],
  ['Loading history...', { 'zh-CN': '正在载入历史…', ko: '기록 로드 중…', ja: '履歴読込中…' }],
  ['No imports yet.', { 'zh-CN': '暂无导入。', ko: '가져오기 없음.', ja: '取込なし。' }],
  ['mapping -', { 'zh-CN': '映射 ·', ko: '매핑 ·', ja: '割り当て ·' }],
  ['Unknown', { 'zh-CN': '未知', ko: '알 수 없음', ja: '不明' }],
  ['Pending', { 'zh-CN': '待处理', ko: '대기 중', ja: '保留' }],
  ['Processing', { 'zh-CN': '处理中', ko: '처리 중', ja: '処理中' }],
  ['Completed', { 'zh-CN': '已完成', ko: '완료', ja: '完了' }],
  ['High', { 'zh-CN': '高', ko: '높음', ja: '高' }],
  ['Medium', { 'zh-CN': '中', ko: '중간', ja: '中' }],
  ['Low', { 'zh-CN': '低', ko: '낮음', ja: '低' }],
  [
    'No confident import type match. This will import as',
    {
      'zh-CN': '无法确定导入类型，将按以下类型导入',
      ko: '유형 불확실 · 가져올 유형',
      ja: '種別不明 · 取込種別',
    },
  ],
  [
    'Inventory CSV detected. Snapshot files can be previewed but not imported.',
    {
      'zh-CN': '检测到库存 CSV，快照只能预览。',
      ko: '재고 CSV 감지. 미리보기만 가능합니다.',
      ja: '在庫CSVを検出。プレビューのみ可能です。',
    },
  ],
  ['Detected', { 'zh-CN': '检测到', ko: '감지', ja: '検出' }],
  ['. This will import as', { 'zh-CN': '。将导入为', ko: '. 가져올 유형', ja: '。取込種別' }],
  ['Fix failed rows', { 'zh-CN': '修正失败行', ko: '실패 행 수정', ja: 'エラー行の修正' }],
  [
    'All failed rows have been corrected.',
    { 'zh-CN': '失败行已全部修正。', ko: '실패 행 수정 완료.', ja: '全エラー行を修正しました。' },
  ],
  ['Showing the first', { 'zh-CN': '显示前', ko: '처음 표시할 행 수', ja: '先頭' }],
  [
    'failed rows. Fix the source file for bulk errors, or skip the remaining rows.',
    {
      'zh-CN': '个失败行。批量错误请修正源文件，或跳过剩余行。',
      ko: '개 실패 행. 대량 오류는 원본을 수정하거나 나머지를 건너뛰세요.',
      ja: '件のエラー行。大量の場合は元ファイルを修正するか残りをスキップしてください。',
    },
  ],
  ['Fix row', { 'zh-CN': '修正行', ko: '행 수정', ja: '行を修正' }],
  ['Correct row', { 'zh-CN': '更正行', ko: '행 정정', ja: '行を訂正' }],
  ['Save correction', { 'zh-CN': '保存更正', ko: '수정 저장', ja: '修正を保存' }],
  ['Undo corrections (', { 'zh-CN': '撤销更正（', ko: '수정 취소(', ja: '修正取消（' }],
  ['Confirm undo', { 'zh-CN': '确认撤销', ko: '취소 확인', ja: '取消を確定' }],
  ['Undo', { 'zh-CN': '撤销', ko: '실행 취소', ja: '元に戻す' }],
  ['Keep', { 'zh-CN': '保留', ko: '유지', ja: '保持' }],
  [
    'No previous week comparison',
    { 'zh-CN': '无上周对比', ko: '전주 비교 없음', ja: '前週比較なし' },
  ],
  ['Compared with previous week', { 'zh-CN': '较上周', ko: '전주 대비', ja: '前週比' }],
  ['Sales Change', { 'zh-CN': '销售变化', ko: '매출 변동', ja: '売上変化' }],
  [
    'Highest revenue category',
    { 'zh-CN': '营收最高的类别', ko: '매출 1위 카테고리', ja: '売上首位カテゴリー' },
  ],
  [
    'No category sales this week',
    { 'zh-CN': '本周无类别销售', ko: '카테고리 매출 없음', ja: 'カテゴリー売上なし' },
  ],
  ['Top Category', { 'zh-CN': '领先类别', ko: '상위 카테고리', ja: '上位カテゴリー' }],
  ['No sales yet', { 'zh-CN': '暂无销售', ko: '매출 없음', ja: '売上なし' }],
  ['Needs replenishment', { 'zh-CN': '需补货', ko: '보충 필요', ja: '補充が必要' }],
  ['Stock levels stable', { 'zh-CN': '库存稳定', ko: '재고 안정', ja: '在庫安定' }],
  ['Low Stock', { 'zh-CN': '库存偏低', ko: '재고 부족', ja: '在庫僅少' }],
  ['Consider markdowns', { 'zh-CN': '考虑降价', ko: '가격 인하 검토', ja: '値下げを検討' }],
  ['No stale stock flagged', { 'zh-CN': '未发现积压', ko: '장기 재고 없음', ja: '滞留在庫なし' }],
  ['Slow Movers', { 'zh-CN': '滞销商品', ko: '저회전 상품', ja: '低回転商品' }],
  [
    'Review channel mix, stock availability, and recent campaigns before next week.',
    {
      'zh-CN': '下周前核查渠道构成、库存供应和近期活动。',
      ko: '다음 주 전에 채널 구성, 재고와 최근 행사를 검토하세요.',
      ja: '来週までにチャネル構成、在庫状況、最近の施策を確認してください。',
    },
  ],
  ['Sales decreased by', { 'zh-CN': '销售额下降', ko: '매출 감소', ja: '売上減少' }],
  [
    'Prioritise products that are still selling and are close to stocking out.',
    {
      'zh-CN': '优先处理仍在销售且即将缺货的商品。',
      ko: '계속 팔리면서 품절이 임박한 상품을 우선하세요.',
      ja: '販売が続き欠品が近い商品を優先してください。',
    },
  ],
  ['low in stock', { 'zh-CN': '库存偏低', ko: '재고 부족', ja: '在庫僅少' }],
  [
    'Use discounts, bundles, or merchandising changes to release cash from slow stock.',
    {
      'zh-CN': '考虑折扣、组合销售或调整陈列，盘活滞销库存资金。',
      ko: '할인, 묶음 판매 또는 진열 변경으로 저회전 재고의 자금을 회수하세요.',
      ja: '値引き、セット販売、陳列変更で低回転在庫の資金化を図ります。',
    },
  ],
  ['is a slow mover', { 'zh-CN': '滞销', ko: '저회전', ja: '低回転' }],
  ['are slow movers', { 'zh-CN': '滞销', ko: '저회전', ja: '低回転' }],
  [
    'Compare the losing channels and products against the previous week before changing spend.',
    {
      'zh-CN': '调整支出前，请将下滑渠道和商品与上周对比。',
      ko: '지출 조정 전 하락한 채널과 상품을 전주와 비교하세요.',
      ja: '支出変更前に落ち込んだチャネルと商品を前週と比較してください。',
    },
  ],
  [
    'Investigate the sales drop',
    { 'zh-CN': '调查销售下降', ko: '매출 하락 조사', ja: '売上減少を調査' },
  ],
  [
    'Check supplier lead times and reorder items that also appear in top-product rankings.',
    {
      'zh-CN': '核查交货期，为同时位列畅销榜的商品补货。',
      ko: '납기를 확인하고 상위 판매 상품을 재주문하세요.',
      ja: '納期を確認し、売上上位にも入る商品を再発注してください。',
    },
  ],
  [
    'Restock low inventory',
    { 'zh-CN': '补充低库存商品', ko: '부족 재고 보충', ja: '少ない在庫を補充' },
  ],
  [
    'Create a markdown or bundle plan for products that have not moved in 60 days.',
    {
      'zh-CN': '为 60 天未售出的商品制定降价或组合销售方案。',
      ko: '60일 미판매 상품의 할인이나 묶음 판매를 계획하세요.',
      ja: '60日間売れていない商品の値下げやセット販売を計画します。',
    },
  ],
  [
    'Review slow movers',
    { 'zh-CN': '核查滞销商品', ko: '저회전 상품 검토', ja: '低回転商品を確認' },
  ],
  [
    'Feature the winning category in merchandising, ads, and replenishment decisions.',
    {
      'zh-CN': '在陈列、广告和补货时优先考虑领先类别。',
      ko: '진열, 광고, 보충 시 상위 카테고리를 우선하세요.',
      ja: '陳列、広告、補充で上位カテゴリーを優先します。',
    },
  ],
  ['Lean into', { 'zh-CN': '重点关注', ko: '집중 대상', ja: '重点対象' }],
  [
    'No urgent inventory or sales risks were detected for this week.',
    {
      'zh-CN': '本周未发现紧急库存或销售风险。',
      ko: '이번 주 긴급 재고 및 매출 위험 없음.',
      ja: '今週は緊急の在庫・売上リスクなし。',
    },
  ],
  [
    'Keep monitoring the weekly trend',
    { 'zh-CN': '持续关注每周趋势', ko: '주간 추이 계속 관찰', ja: '週次推移を継続確認' },
  ],
  ['Generated recently', { 'zh-CN': '最近生成', ko: '최근 생성', ja: '最近作成' }],
  ['No comparison', { 'zh-CN': '无对比', ko: '비교 없음', ja: '比較なし' }],
  ['Average Order Value', { 'zh-CN': '客单价', ko: '평균 주문액', ja: '平均注文単価' }],
  ['Gross Margin', { 'zh-CN': '毛利率', ko: '매출총이익률', ja: '粗利率' }],
  ['Units Sold', { 'zh-CN': '销量', ko: '판매량', ja: '販売数' }],
  [
    'No channel data yet',
    { 'zh-CN': '暂无渠道数据', ko: '채널 데이터 없음', ja: 'チャネルデータなし' },
  ],
  ['leads with', { 'zh-CN': '领先，占比', ko: '선두 비중', ja: '首位の構成比' }],
  ['Features', { 'zh-CN': '功能', ko: '기능', ja: '機能' }],
  ['Preview', { 'zh-CN': '预览', ko: '미리보기', ja: 'プレビュー' }],
  ['Methods', { 'zh-CN': '方法', ko: '방법', ja: '手法' }],
  ['Stack', { 'zh-CN': '技术栈', ko: '기술 스택', ja: '技術構成' }],
  [
    'Import sales data',
    { 'zh-CN': '导入销售数据', ko: '매출 데이터 가져오기', ja: '販売データを取込' },
  ],
  [
    'Upload order and product CSVs, map headers, validate rows, and keep import history.',
    {
      'zh-CN': '上传订单和商品 CSV，映射表头、验证行并保留历史。',
      ko: '주문과 상품 CSV의 열을 연결하고 행을 검증하며 기록을 남깁니다.',
      ja: '注文・商品CSVの列を割り当て、行を検証し履歴を保存します。',
    },
  ],
  ['Read retail KPIs', { 'zh-CN': '查看零售指标', ko: '소매 지표 확인', ja: '小売指標を確認' }],
  [
    'Track revenue, gross profit, margin, order volume, AOV, and units sold.',
    {
      'zh-CN': '跟踪营收、毛利、毛利率、订单量、客单价及销量。',
      ko: '매출, 이익, 이익률, 주문량, 평균 주문액과 판매량을 확인합니다.',
      ja: '売上、粗利益、粗利率、注文数、平均注文単価、販売数を確認します。',
    },
  ],
  [
    'Rank product performance',
    { 'zh-CN': '商品业绩排名', ko: '상품 실적 순위', ja: '商品実績順位' },
  ],
  [
    'Spot best sellers, high margin products, low stock items, and slow movers.',
    {
      'zh-CN': '识别畅销、高毛利、库存偏低和滞销商品。',
      ko: '인기, 고마진, 재고 부족 및 저회전 상품을 찾습니다.',
      ja: '売れ筋、高粗利、在庫僅少、低回転商品を見つけます。',
    },
  ],
  [
    'Protect every workspace',
    { 'zh-CN': '保护工作区', ko: '작업 공간 보호', ja: 'ワークスペースを保護' },
  ],
  [
    'Business membership checks keep each retailer separated from other business data.',
    {
      'zh-CN': '通过成员验证隔离商家数据。',
      ko: '구성원 확인으로 사업장 데이터를 분리합니다.',
      ja: 'メンバー確認で事業者データを分離します。',
    },
  ],
  ['KPI summary', { 'zh-CN': '指标摘要', ko: '지표 요약', ja: '指標概要' }],
  [
    'Rolls orders and product cost data into revenue, margin, AOV, and unit metrics.',
    {
      'zh-CN': '根据订单和成本计算营收、毛利率、客单价及销量。',
      ko: '주문과 원가로 매출, 이익률, 평균 주문액과 판매량을 계산합니다.',
      ja: '注文と原価から売上、粗利率、平均注文単価、販売数を算出します。',
    },
  ],
  [
    'Groups order data by day or week so retailers can see demand movement over time.',
    {
      'zh-CN': '按日或周汇总订单，观察需求变化。',
      ko: '일별 또는 주별 주문으로 수요 변화를 봅니다.',
      ja: '日別・週別の注文で需要の動きを確認します。',
    },
  ],
  ['Product performance', { 'zh-CN': '商品表现', ko: '상품 실적', ja: '商品実績' }],
  [
    'Ranks products by revenue contribution, margin quality, velocity, and stock status.',
    {
      'zh-CN': '按营收贡献、毛利率、销售速度和库存状态排名。',
      ko: '매출 기여도, 이익률, 판매 속도와 재고로 순위를 정합니다.',
      ja: '売上寄与度、粗利率、販売ペース、在庫状況で順位付けします。',
    },
  ],
  ['Inventory risk', { 'zh-CN': '库存风险', ko: '재고 위험', ja: '在庫リスク' }],
  [
    'Flags low stock, stockout risk, slow movers, dead stock, and overstock candidates.',
    {
      'zh-CN': '标记低库存、缺货风险、滞销、呆滞和积压商品。',
      ko: '재고 부족, 품절 위험, 저회전, 장기 미판매 및 과잉 재고를 표시합니다.',
      ja: '在庫僅少、欠品リスク、低回転、不動、過剰在庫を表示します。',
    },
  ],
  ['Stockout Risk', { 'zh-CN': '缺货风险', ko: '품절 위험', ja: '欠品リスク' }],
  ['Reorder Soon', { 'zh-CN': '尽快补货', ko: '재주문 임박', ja: '要再発注' }],
  ['Slow Mover', { 'zh-CN': '滞销', ko: '저회전', ja: '低回転' }],
  ['Dead Stock', { 'zh-CN': '呆滞库存', ko: '장기 미판매', ja: '不動在庫' }],
  ['Discount Candidate', { 'zh-CN': '建议考虑折扣', ko: '할인 검토', ja: '値引き候補' }],
  ['Overstocked', { 'zh-CN': '库存积压', ko: '과잉 재고', ja: '過剰在庫' }],
  [
    'Products that are selling fast and need replenishment.',
    {
      'zh-CN': '销售较快且需补货的商品。',
      ko: '빠르게 팔려 보충이 필요한 상품.',
      ja: '販売が速く補充が必要な商品。',
    },
  ],
  [
    'Products at or below the low-stock threshold.',
    {
      'zh-CN': '库存达到或低于下限的商品。',
      ko: '재고 부족 기준 이하인 상품.',
      ja: '在庫が基準以下の商品。',
    },
  ],
  [
    'Low-stock products with meaningful recent demand.',
    {
      'zh-CN': '近期需求较高的低库存商品。',
      ko: '최근 수요가 있는 재고 부족 상품.',
      ja: '最近の需要がある在庫僅少商品。',
    },
  ],
  [
    'Products with stock but weak recent movement.',
    {
      'zh-CN': '仍有库存但近期销售缓慢的商品。',
      ko: '재고가 있으나 최근 판매가 느린 상품.',
      ja: '在庫があり最近の販売が低調な商品。',
    },
  ],
  [
    'Products with stock and no recent sales activity.',
    {
      'zh-CN': '有库存但近期无销售的商品。',
      ko: '재고가 있으나 최근 판매가 없는 상품.',
      ja: '在庫があり最近売れていない商品。',
    },
  ],
  ['Discount Candidates', { 'zh-CN': '折扣候选', ko: '할인 후보', ja: '値引き候補' }],
  [
    'Products that may need markdowns or merchandising changes.',
    {
      'zh-CN': '可考虑降价或调整陈列的商品。',
      ko: '가격 인하나 진열 변경을 검토할 상품.',
      ja: '値下げや陳列変更を検討する商品。',
    },
  ],
  [
    'Products with too much stock relative to current sales pace.',
    {
      'zh-CN': '相较当前销售速度库存过多的商品。',
      ko: '판매 속도에 비해 재고가 많은 상품.',
      ja: '現在の販売ペースに比べて在庫の多い商品。',
    },
  ],
  ['on hand', { 'zh-CN': '件现货', ko: '개 보유', ja: '点保有' }],
  [
    'No recent sales pace',
    { 'zh-CN': '暂无近期销售速度', ko: '최근 판매 속도 없음', ja: '最近の販売ペースなし' },
  ],
  ['days left', { 'zh-CN': '天可售', ko: '일분 남음', ja: '日分残り' }],
  ['No recent sale', { 'zh-CN': '近期未售', ko: '최근 판매 없음', ja: '直近販売なし' }],
  ['Last sold', { 'zh-CN': '最近售出', ko: '최근 판매', ja: '最終販売' }],
  ['Best Seller', { 'zh-CN': '畅销', ko: '인기 상품', ja: '売れ筋' }],
  ['High Margin', { 'zh-CN': '高毛利率', ko: '높은 이익률', ja: '高粗利率' }],
  ['in stock', { 'zh-CN': '件在库', ko: '개 재고', ja: '点在庫' }],
  ['No recent sales', { 'zh-CN': '近期无销售', ko: '최근 매출 없음', ja: '最近の販売なし' }],
  [
    'Last sold date unavailable',
    { 'zh-CN': '暂无最近销售日期', ko: '최종 판매일 없음', ja: '最終販売日なし' },
  ],
  ['Business overview', { 'zh-CN': '经营概览', ko: '경영 개요', ja: '経営概要' }],
  [
    'Guided business questions',
    { 'zh-CN': '引导式经营问答', ko: '경영 질문 안내', ja: '経営に関する質問' },
  ],
  [
    'Revenue and margin mix',
    { 'zh-CN': '营收与毛利率构成', ko: '매출 및 이익률 구성', ja: '売上と粗利率の構成' },
  ],
  ['Imports', { 'zh-CN': '导入', ko: '가져오기', ja: '取込' }],
  [
    'CSV uploads and history',
    { 'zh-CN': 'CSV 上传与历史', ko: 'CSV 업로드 및 기록', ja: 'CSVアップロードと履歴' },
  ],
  [
    'Performance and stock status',
    { 'zh-CN': '业绩与库存状态', ko: '실적 및 재고 상태', ja: '実績と在庫状況' },
  ],
  ['Risk and replenishment', { 'zh-CN': '风险与补货', ko: '위험 및 보충', ja: 'リスクと補充' }],
  [
    'Weekly summary and actions',
    { 'zh-CN': '周摘要与行动', ko: '주간 요약 및 조치', ja: '週間概要と対応' },
  ],
  ['Businesses and settings', { 'zh-CN': '商家与设置', ko: '사업장 및 설정', ja: '事業者と設定' }],
  [
    'Profile, email, password and sign-in',
    {
      'zh-CN': '资料、邮箱、密码与登录',
      ko: '프로필, 이메일, 비밀번호 및 로그인',
      ja: 'プロフィール、メール、パスワード、ログイン',
    },
  ],
  [
    'Unable to complete the analytics request',
    { 'zh-CN': '无法完成分析请求', ko: '분석 요청 실패', ja: '分析リクエスト失敗' },
  ],
  ['Current stock', { 'zh-CN': '当前库存', ko: '현재 재고', ja: '現在庫' }],
  ['Low-stock products', { 'zh-CN': '低库存商品', ko: '재고 부족 상품', ja: '在庫僅少商品' }],
  [
    'Stockout-risk products',
    { 'zh-CN': '缺货风险商品', ko: '품절 위험 상품', ja: '欠品リスク商品' },
  ],
  ['Reorder-soon products', { 'zh-CN': '待补货商品', ko: '재주문 예정 상품', ja: '要再発注商品' }],
  ['Slow-moving products', { 'zh-CN': '滞销商品', ko: '저회전 상품', ja: '低回転商品' }],
  ['Dead-stock products', { 'zh-CN': '呆滞商品', ko: '장기 미판매 상품', ja: '不動在庫商品' }],
  ['Discount candidates', { 'zh-CN': '折扣候选', ko: '할인 후보', ja: '値引き候補' }],
  ['Overstocked products', { 'zh-CN': '库存积压商品', ko: '과잉 재고 상품', ja: '過剰在庫商品' }],
  ['Day', { 'zh-CN': '日', ko: '일', ja: '日' }],
  ['Week', { 'zh-CN': '周', ko: '주', ja: '週' }],
  ['Month', { 'zh-CN': '月', ko: '월', ja: '月' }],
  ['Line chart', { 'zh-CN': '折线图', ko: '선 그래프', ja: '折れ線グラフ' }],
  ['Bar chart', { 'zh-CN': '条形图', ko: '막대그래프', ja: '棒グラフ' }],
  ['Donut chart', { 'zh-CN': '环形图', ko: '도넛 차트', ja: 'ドーナツグラフ' }],
  [
    'Select at least one metric.',
    {
      'zh-CN': '至少选择一个指标。',
      ko: '지표를 하나 이상 선택하세요.',
      ja: '指標を1つ以上選択してください。',
    },
  ],
  [
    'Select up to three metrics.',
    { 'zh-CN': '最多三个指标。', ko: '지표는 최대 3개입니다.', ja: '指標は3つまでです。' },
  ],
  [
    'Selected metrics must be unique.',
    { 'zh-CN': '指标不能重复。', ko: '지표 중복 불가.', ja: '指標は重複できません。' },
  ],
  [
    'Select up to two groupings.',
    { 'zh-CN': '最多两项分组。', ko: '그룹은 최대 2개입니다.', ja: 'グループは2つまでです。' },
  ],
  [
    'Selected groupings must be unique.',
    { 'zh-CN': '分组不能重复。', ko: '그룹 중복 불가.', ja: 'グループは重複できません。' },
  ],
  ['cannot group', { 'zh-CN': '无法分组', ko: '그룹화 불가', ja: 'グループ化不可' }],
  [
    'Row limit must be a whole number between 1 and 100.',
    {
      'zh-CN': '行数须为 1 至 100 的整数。',
      ko: '행 수는 1~100 정수입니다.',
      ja: '行数は1～100の整数です。',
    },
  ],
  [
    'Sort field must remain in the selected result.',
    {
      'zh-CN': '排序字段必须保留在结果中。',
      ko: '정렬 필드는 결과에 포함되어야 합니다.',
      ja: '並べ替え項目は結果に含めてください。',
    },
  ],
  [
    'Channel filters cannot be used with inventory metrics.',
    {
      'zh-CN': '库存指标不能使用渠道筛选。',
      ko: '재고 지표에 채널 필터를 쓸 수 없습니다.',
      ja: '在庫指標ではチャネル条件を使えません。',
    },
  ],
  [
    'Choose a valid start date.',
    {
      'zh-CN': '请选择有效开始日期。',
      ko: '유효한 시작일을 선택하세요.',
      ja: '有効な開始日を選択してください。',
    },
  ],
  [
    'Choose a valid end date.',
    {
      'zh-CN': '请选择有效结束日期。',
      ko: '유효한 종료일을 선택하세요.',
      ja: '有効な終了日を選択してください。',
    },
  ],
  [
    'The end date must be on or after the start date.',
    {
      'zh-CN': '结束日期不得早于开始日期。',
      ko: '종료일은 시작일보다 빠를 수 없습니다.',
      ja: '終了日は開始日以降にしてください。',
    },
  ],
  [
    'Date range cannot exceed 366 days.',
    {
      'zh-CN': '日期范围不得超过 366 天。',
      ko: '기간은 최대 366일입니다.',
      ja: '期間は366日以内です。',
    },
  ],
  [
    'Line charts require one time grouping.',
    {
      'zh-CN': '折线图需要一项时间分组。',
      ko: '선 그래프는 시간 그룹 1개가 필요합니다.',
      ja: '折れ線グラフには時間グループ1つが必要です。',
    },
  ],
  [
    'Bar charts require one grouping.',
    {
      'zh-CN': '条形图需要一项分组。',
      ko: '막대그래프는 그룹 1개가 필요합니다.',
      ja: '棒グラフにはグループ1つが必要です。',
    },
  ],
  [
    'Donut charts require one category grouping.',
    {
      'zh-CN': '环形图需要一项类别分组。',
      ko: '도넛 차트는 카테고리 그룹 1개가 필요합니다.',
      ja: 'ドーナツグラフにはカテゴリーグループ1つが必要です。',
    },
  ],
  ['Vendor', { 'zh-CN': '供应商', ko: '공급사', ja: '仕入先' }],
  ['Data table', { 'zh-CN': '数据表', ko: '데이터 표', ja: 'データ表' }],
  ['Overall total', { 'zh-CN': '总计', ko: '총합', ja: '総計' }],
  ['No filters', { 'zh-CN': '无筛选', ko: '필터 없음', ja: '条件なし' }],
  ['Default order', { 'zh-CN': '默认顺序', ko: '기본 순서', ja: '既定順' }],
  ['newest first', { 'zh-CN': '最新优先', ko: '최신순', ja: '新しい順' }],
  ['earliest first', { 'zh-CN': '最早优先', ko: '오래된순', ja: '古い順' }],
  ['Z to A', { 'zh-CN': '降序', ko: '내림차순', ja: '降順' }],
  ['A to Z', { 'zh-CN': '升序', ko: '오름차순', ja: '昇順' }],
  ['highest first', { 'zh-CN': '从高到低', ko: '높은순', ja: '高い順' }],
  ['lowest first', { 'zh-CN': '从低到高', ko: '낮은순', ja: '低い順' }],
  ['Total', { 'zh-CN': '合计', ko: '합계', ja: '合計' }],
  ['Unspecified', { 'zh-CN': '未指定', ko: '미지정', ja: '未指定' }],
  [
    'at immediate stockout risk.',
    { 'zh-CN': '有紧急缺货风险。', ko: '즉시 품절 위험.', ja: '欠品の危険が迫っています。' },
  ],
  [
    'No products are currently below the low-stock threshold.',
    {
      'zh-CN': '当前无商品低于库存下限。',
      ko: '재고 하한 미만 상품이 없습니다.',
      ja: '在庫下限未満の商品はありません。',
    },
  ],
  ['Restock attention', { 'zh-CN': '补货提醒', ko: '보충 알림', ja: '補充注意' }],
  ['Stock levels healthy', { 'zh-CN': '库存良好', ko: '재고 양호', ja: '在庫良好' }],
  ['revenue ·', { 'zh-CN': '营收 ·', ko: '매출 ·', ja: '売上 ·' }],
  ['units sold', { 'zh-CN': '件售出', ko: '개 판매', ja: '点販売' }],
  [
    'Import product and order data to identify a leading product.',
    {
      'zh-CN': '导入商品与订单以识别领先商品。',
      ko: '상품과 주문을 가져와 상위 상품을 확인하세요.',
      ja: '商品と注文を取り込んで上位商品を確認してください。',
    },
  ],
  ['Top product', { 'zh-CN': '领先商品', ko: '상위 상품', ja: '上位商品' }],
  ['No product sales yet', { 'zh-CN': '暂无商品销售', ko: '상품 판매 없음', ja: '商品販売なし' }],
  [
    'orders at',
    { 'zh-CN': '笔订单，客单价', ko: '건 주문 · 평균 주문액', ja: '件の注文 · 平均注文単価' },
  ],
  ['AOV.', { 'zh-CN': '客单价。', ko: '평균 주문액.', ja: '平均注文単価。' }],
  [
    'Import sales data to compare channel performance.',
    {
      'zh-CN': '导入销售数据比较渠道表现。',
      ko: '매출을 가져와 채널 실적을 비교하세요.',
      ja: '販売データを取り込んでチャネル実績を比較してください。',
    },
  ],
  ['Leading channel', { 'zh-CN': '领先渠道', ko: '상위 채널', ja: '上位チャネル' }],
  ['of revenue', { 'zh-CN': '营收占比', ko: '매출 비중', ja: '売上構成比' }],
  [
    'No channel sales yet',
    { 'zh-CN': '暂无渠道销售', ko: '채널 매출 없음', ja: 'チャネル売上なし' },
  ],
  ['1 product is', { 'zh-CN': '1 种商品', ko: '상품 1개', ja: '商品1点' }],
  ['products are', { 'zh-CN': '种商品', ko: '개 상품', ja: '商品' }],
  ['Total Sales', { 'zh-CN': '销售总额', ko: '총매출', ja: '売上合計' }],
  ['Revenue in range', { 'zh-CN': '期间营收', ko: '기간 매출', ja: '期間売上' }],
  ['Gross Profit', { 'zh-CN': '毛利额', ko: '매출총이익', ja: '粗利益' }],
  [
    'Sales minus cost',
    { 'zh-CN': '销售额减成本', ko: '매출에서 원가 차감', ja: '売上から原価を控除' },
  ],
  [
    'Profit as sales %',
    { 'zh-CN': '毛利占销售额比例', ko: '매출 대비 이익률', ja: '売上に占める利益' },
  ],
  ['Completed orders', { 'zh-CN': '已完成订单', ko: '완료 주문', ja: '完了注文' }],
  ['Sales per order', { 'zh-CN': '每单销售额', ko: '주문당 매출', ja: '注文当たり売上' }],
  ['Low Stock Items', { 'zh-CN': '低库存商品', ko: '재고 부족 상품', ja: '在庫僅少商品' }],
  ['Needs restock', { 'zh-CN': '需补货', ko: '보충 필요', ja: '補充が必要' }],
  ['Inventory attention', { 'zh-CN': '库存提醒', ko: '재고 알림', ja: '在庫注意' }],
  [
    'This endpoint is not part of the interactive demo.',
    {
      'zh-CN': '演示不支持此功能。',
      ko: '데모에서 지원하지 않는 기능입니다.',
      ja: 'デモでは利用できません。',
    },
  ],
  [
    'This interactive demo works with a fixed sample workspace, so account and data changes are disabled.',
    {
      'zh-CN': '交互演示使用固定示例工作区，不能修改账户和数据。',
      ko: '고정 샘플을 사용하므로 계정 및 데이터 변경이 제한됩니다.',
      ja: '固定サンプルのデモのためアカウントとデータは変更できません。',
    },
  ],
  [
    'Invalid email or password',
    {
      'zh-CN': '邮箱或密码错误',
      ko: '이메일 또는 비밀번호 오류',
      ja: 'メールまたはパスワードが違います',
    },
  ],
  [
    'Something went wrong. Please try again.',
    {
      'zh-CN': '出错了，请重试。',
      ko: '오류가 발생했습니다. 다시 시도하세요.',
      ja: 'エラーが発生しました。再試行してください。',
    },
  ],
  ['Owner', { 'zh-CN': '所有者', ko: '소유자', ja: '所有者' }],
  ['Admin', { 'zh-CN': '管理员', ko: '관리자', ja: '管理者' }],
  ['Analyst', { 'zh-CN': '分析师', ko: '분석가', ja: '分析担当者' }],
  ['Viewer', { 'zh-CN': '查看者', ko: '열람자', ja: '閲覧者' }],
  [
    'Invalid import response',
    { 'zh-CN': '导入响应无效', ko: '가져오기 응답 오류', ja: '取込応答が無効' },
  ],
  ['Order number', { 'zh-CN': '订单号', ko: '주문 번호', ja: '注文番号' }],
  ['Order date', { 'zh-CN': '订单日期', ko: '주문일', ja: '注文日' }],
  ['Total amount', { 'zh-CN': '总金额', ko: '총액', ja: '合計金額' }],
  ['Discount amount', { 'zh-CN': '折扣金额', ko: '할인액', ja: '値引額' }],
  ['Customer region', { 'zh-CN': '客户地区', ko: '고객 지역', ja: '顧客地域' }],
  ['Item SKU', { 'zh-CN': '商品 SKU', ko: '상품 SKU', ja: '商品SKU' }],
  ['Item quantity', { 'zh-CN': '商品数量', ko: '상품 수량', ja: '商品数量' }],
  ['Unit price', { 'zh-CN': '单价', ko: '단가', ja: '単価' }],
  ['Line total', { 'zh-CN': '行合计', ko: '행 합계', ja: '行合計' }],
  ['Cost price', { 'zh-CN': '成本价', ko: '원가', ja: '原価' }],
  ['Product name', { 'zh-CN': '商品名称', ko: '상품명', ja: '商品名' }],
  ['Last sold date', { 'zh-CN': '最近销售日期', ko: '최종 판매일', ja: '最終販売日' }],
  [
    'CSV must include a header row',
    { 'zh-CN': 'CSV 必须包含表头', ko: 'CSV 헤더 필요', ja: 'CSV見出しが必要' },
  ],
  [
    'Column count differs from header on row',
    {
      'zh-CN': '列数与表头不符，行号',
      ko: '헤더와 열 수 불일치 · 행',
      ja: '見出しと列数が不一致 · 行',
    },
  ],
  ['Invalid CSV format', { 'zh-CN': 'CSV 格式无效', ko: 'CSV 형식 오류', ja: 'CSV形式エラー' }],
  [
    'Shopify export header',
    { 'zh-CN': 'Shopify 导出表头', ko: 'Shopify 내보내기 헤더', ja: 'Shopify出力見出し' },
  ],
  ['Header alias match', { 'zh-CN': '表头别名匹配', ko: '헤더 별칭 일치', ja: '見出し別名一致' }],
  ['Header resembles', { 'zh-CN': '表头类似', ko: '유사 헤더', ja: '類似見出し' }],
  ['Sample values look like', { 'zh-CN': '示例值类似', ko: '유사 샘플', ja: '類似サンプル値' }],
  ['Duplicate order number', { 'zh-CN': '重复订单号', ko: '주문 번호 중복', ja: '注文番号重複' }],
  [
    'Duplicate SKU in CSV; row will be skipped by the importer',
    {
      'zh-CN': 'CSV 中 SKU 重复，导入时将跳过此行',
      ko: 'CSV 내 SKU 중복으로 행을 건너뜁니다',
      ja: 'SKU重複のため行をスキップします',
    },
  ],
  [
    'total_price does not match quantity * unit_price (',
    {
      'zh-CN': 'total_price 不等于 quantity * unit_price (',
      ko: 'total_price 불일치 · quantity * unit_price (',
      ja: 'total_price が quantity * unit_price と不一致 (',
    },
  ],
  ['Required value is missing', { 'zh-CN': '缺少必填值', ko: '필수값 누락', ja: '必須値なし' }],
  [
    'Date must use YYYY-MM-DD format',
    {
      'zh-CN': '日期格式须为 YYYY-MM-DD',
      ko: '날짜 형식은 YYYY-MM-DD',
      ja: '日付形式はYYYY-MM-DD',
    },
  ],
  ['Date is invalid', { 'zh-CN': '无效日期', ko: '날짜 오류', ja: '無効な日付' }],
  ['Unknown channel "', { 'zh-CN': '未知渠道“', ko: '알 수 없는 채널 “', ja: '不明なチャネル「' }],
  [
    '" will be mapped to OTHER',
    { 'zh-CN': '”将映射为 OTHER', ko: '” → OTHER', ja: '」をOTHERに割り当て' },
  ],
  ['Value must be a number', { 'zh-CN': '必须是数字', ko: '숫자 필요', ja: '数値を入力' }],
  [
    'Value must be greater than or equal to 0',
    { 'zh-CN': '必须大于或等于 0', ko: '0 이상 필요', ja: '0以上を入力' },
  ],
  ['Value must be a whole number', { 'zh-CN': '必须是整数', ko: '정수 필요', ja: '整数を入力' }],
  [
    'Value must be greater than 0',
    { 'zh-CN': '必须大于 0', ko: '0 초과 필요', ja: '0より大きい値を入力' },
  ],
  ['low-stock items', { 'zh-CN': '种低库存商品', ko: '개 재고 부족 상품', ja: '点の在庫僅少商品' }],
  ['/day', { 'zh-CN': '/天', ko: '/일', ja: '/日' }],
  ['of', { 'zh-CN': '共', ko: '전체', ja: '全' }],
  ['change', { 'zh-CN': '变化', ko: '변동', ja: '変化' }],
  ['pts', { 'zh-CN': '个百分点', ko: '%p', ja: 'ポイント' }],
  ['series', { 'zh-CN': '系列', ko: '계열', ja: '系列' }],
  ['legend', { 'zh-CN': '图例', ko: '범례', ja: '凡例' }],
  ['to', { 'zh-CN': '至', ko: '~', ja: '～' }],
  ['columns', { 'zh-CN': '列', ko: '열', ja: '列' }],
  ['errors', { 'zh-CN': '错误', ko: '오류', ja: 'エラー' }],
  ['warnings', { 'zh-CN': '预警', ko: '경고', ja: '警告' }],
  ['failed', { 'zh-CN': '失败', ko: '실패', ja: '失敗' }],
  ['valid', { 'zh-CN': '有效', ko: '유효', ja: '有効' }],
  ['skipped', { 'zh-CN': '已跳过', ko: '건너뜀', ja: 'スキップ' }],
  ['imported', { 'zh-CN': '已导入', ko: '가져옴', ja: '取込済み' }],
  [
    'From CSV upload to retail decisions.',
    {
      'zh-CN': '从 CSV 上传到零售决策。',
      ko: 'CSV에서 매장 의사결정까지.',
      ja: 'CSVから小売の意思決定へ。',
    },
  ],
  [
    'TillTally focuses on the store owner workflow: upload data, validate it, understand the numbers, and act on inventory risk.',
    {
      'zh-CN': '上传数据、验证、了解数字并应对库存风险。',
      ko: '데이터를 올리고 검증해 수치를 파악하고 재고 위험에 대응하세요.',
      ja: 'データをアップロード・検証し、数値を把握して在庫リスクに対応します。',
    },
  ],
  [
    'A dashboard built for retail operators.',
    { 'zh-CN': '零售经营看板。', ko: '매장 운영 대시보드.', ja: '店舗運営ダッシュボード。' },
  ],
  [
    'The product view keeps the core operating questions visible: what sold, what made margin, and what needs action next.',
    {
      'zh-CN': '查看哪些商品卖得好、哪些有毛利、接下来需要做什么。',
      ko: '잘 팔리고 이익을 내는 상품과 다음 조치를 확인하세요.',
      ja: '売れ筋、利益が出た商品、次の対応を確認します。',
    },
  ],
  [
    'Analytics that map to real store decisions.',
    {
      'zh-CN': '面向门店决策的分析。',
      ko: '매장 의사결정을 위한 분석.',
      ja: '店舗の判断に役立つ分析。',
    },
  ],
  [
    'The backend services turn orders, products, costs, and stock levels into explainable retail signals.',
    {
      'zh-CN': '根据订单、商品、成本和库存生成可解释的指标。',
      ko: '주문, 상품, 원가, 재고로 설명 가능한 지표를 만듭니다.',
      ja: '注文、商品、原価、在庫から説明可能な指標を作成します。',
    },
  ],
  [
    'Built like a real full-stack product.',
    { 'zh-CN': '全栈应用架构。', ko: '풀스택 앱 구조.', ja: 'フルスタック構成。' },
  ],
  [
    'The stack shows practical engineering choices for auth, data isolation, imports, analytics services, and local deployment.',
    {
      'zh-CN': '包含认证、数据隔离、导入、分析和本地部署。',
      ko: '인증, 데이터 격리, 가져오기, 분석, 로컬 배포를 지원합니다.',
      ja: '認証、データ分離、取込、分析、ローカル導入に対応します。',
    },
  ],
  [
    'Demo data is ready to inspect.',
    { 'zh-CN': '演示数据已就绪。', ko: '데모 데이터 준비 완료.', ja: 'デモデータの準備完了。' },
  ],
  [
    'This GitHub Pages build is a frontend preview. Authentication, imports, and live analytics are available in the full Docker deployment.',
    {
      'zh-CN': '此 GitHub Pages 版本为前端预览。完整 Docker 部署支持认证、导入和实时分析。',
      ko: 'GitHub Pages는 화면 미리보기이며 Docker 배포에서 인증, 가져오기, 실시간 분석을 지원합니다.',
      ja: 'GitHub Pagesは画面プレビューです。Docker版は認証、取込、リアルタイム分析に対応します。',
    },
  ],
  [
    'Seed data creates a demo owner and retail workspace so the dashboard can be reviewed without manual setup.',
    {
      'zh-CN': '示例数据包含演示所有者和零售工作区，可直接查看看板。',
      ko: '데모 소유자와 작업 공간이 준비되어 바로 볼 수 있습니다.',
      ja: 'デモ所有者と小売ワークスペースが用意されています。',
    },
  ],
  [
    'No backend or customer data is connected to this public Pages build.',
    {
      'zh-CN': '此公开预览未连接后端或客户数据。',
      ko: '공개 미리보기에는 서버나 고객 데이터가 연결되지 않습니다.',
      ja: '公開プレビューはバックエンドや顧客データに接続していません。',
    },
  ],
  ['summary', { 'zh-CN': '摘要', ko: '요약', ja: '概要' }],
  ['or', { 'zh-CN': '或', ko: '또는', ja: 'または' }],
  ['2 December 2026', { 'zh-CN': '2026年12月2日', ko: '2026년 12월 2일', ja: '2026年12月2日' }],
  [
    'TillTally is operated by',
    { 'zh-CN': 'TillTally 运营方为', ko: 'TillTally 운영자', ja: 'TillTallyの運営者' },
  ],
  [
    '. This policy explains what we collect, why, and the choices you have. It is written with the New Zealand Privacy Act 2020 in mind.',
    {
      'zh-CN': '。本政策参考新西兰《2020 年隐私法》，说明收集的信息、用途及你的选择。',
      ko: '. 뉴질랜드 개인정보 보호법(2020)을 고려해 수집 정보와 목적, 선택권을 설명합니다.',
      ja: '。ニュージーランドの2020年プライバシー法を考慮し、収集内容、目的、選択肢を説明します。',
    },
  ],
  ['What we collect', { 'zh-CN': '收集的信息', ko: '수집 정보', ja: '収集する情報' }],
  [
    'Account details: your name, email address and a one-way hash of your password.',
    {
      'zh-CN': '账户资料包括姓名、邮箱和密码的单向哈希值。',
      ko: '계정 정보는 이름, 이메일, 비밀번호의 단방향 해시입니다.',
      ja: 'アカウント情報は名前、メール、パスワードの一方向ハッシュです。',
    },
  ],
  [
    'Business data you import or sync: products, orders, order lines, stock levels, import history and the reports and saved analysis you create. Import templates avoid customer names, emails, addresses and payment details; please do not upload them.',
    {
      'zh-CN':
        '导入或同步的经营数据包括商品、订单和明细、库存、导入历史、报表和保存的分析。模板不含顾客姓名、邮箱、地址及付款详情，请勿上传这些信息。',
      ko: '가져오거나 동기화한 상품, 주문 및 품목, 재고, 가져오기 이력, 보고서와 저장 분석을 수집합니다. 템플릿에서 제외한 고객 이름, 이메일, 주소와 결제 정보는 올리지 마세요.',
      ja: '取込・同期した商品、注文と明細、在庫、取込履歴、作成したレポートと保存分析を収集します。テンプレートにない顧客の名前、メール、住所、支払情報はアップロードしないでください。',
    },
  ],
  [
    'Security records: sign-ins, password changes and similar events with the IP address and browser name, kept to protect your account.',
    {
      'zh-CN': '为保护账户，记录登录、密码更改等事件及 IP 地址和浏览器名称。',
      ko: '계정 보호를 위해 로그인, 비밀번호 변경 등의 기록과 IP 주소, 브라우저 이름을 보관합니다.',
      ja: 'アカウント保護のため、ログイン、パスワード変更などの記録とIPアドレス、ブラウザ名を保存します。',
    },
  ],
  ['How we use it', { 'zh-CN': '使用方式', ko: '이용 목적', ja: '利用目的' }],
  [
    'Only to run the service for you: show dashboards and reports, send account emails (verification, password reset, invitations, security notices), keep your account secure, and fix problems. We do not sell your data or use it for advertising.',
    {
      'zh-CN':
        '仅用于提供服务，包括显示看板与报表、发送账户邮件（验证、重置密码、邀请、安全通知）、保护账户及排查问题。不会出售数据或用于广告。',
      ko: '대시보드와 보고서 표시, 인증·비밀번호 재설정·초대·보안 메일 발송, 계정 보호와 문제 해결에만 사용합니다. 데이터를 판매하거나 광고에 쓰지 않습니다.',
      ja: 'ダッシュボードやレポートの表示、確認・再設定・招待・セキュリティ通知のメール、アカウント保護と問題解決にのみ利用します。販売や広告利用はしません。',
    },
  ],
  [
    'Cookies and browser storage',
    { 'zh-CN': 'Cookie 与浏览器存储', ko: '쿠키 및 브라우저 저장소', ja: 'Cookieとブラウザ保存' },
  ],
  [
    'One essential cookie keeps you signed in (httpOnly, sent only to this service). Your browser also remembers small preferences such as the active workspace and dismissed tips. We do not use tracking or advertising cookies.',
    {
      'zh-CN':
        '一个必要 Cookie（httpOnly，仅发给本服务）维持登录。浏览器也记住当前工作区和已关闭提示等偏好。无跟踪或广告 Cookie。',
      ko: '로그인은 필수 쿠키 하나로 유지합니다(httpOnly, 이 서비스에만 전송). 브라우저는 활성 작업 공간, 닫은 도움말 등의 설정을 기억합니다. 추적·광고 쿠키는 쓰지 않습니다.',
      ja: 'ログイン維持に必須のCookieを1つ使用します（httpOnly、本サービスのみに送信）。ブラウザは選択中のワークスペースや閉じたヒントなども記憶します。追跡・広告Cookieは使いません。',
    },
  ],
  [
    'Who else processes data',
    { 'zh-CN': '其他数据处理方', ko: '기타 처리자', ja: 'その他の処理者' },
  ],
  [
    'Our hosting provider stores the data, our email provider delivers account emails, and, if enabled, an error-tracking service receives technical error details (never passwords, cookies or request contents). Payment details, if you subscribe, are handled by the payment provider and never stored by TillTally.',
    {
      'zh-CN':
        '托管商存储数据，邮件服务商发送账户邮件。若启用错误跟踪，仅发送技术错误详情，不含密码、Cookie 或请求内容。订阅付款信息由支付商处理，TillTally 不存储。',
      ko: '호스팅 업체가 데이터를 보관하고 메일 업체가 계정 메일을 전송합니다. 오류 추적을 켜면 기술 오류만 전달하며 비밀번호, 쿠키, 요청 내용은 제외합니다. 구독 결제 정보는 결제 업체가 처리하고 TillTally는 저장하지 않습니다.',
      ja: 'ホスティング業者がデータを保管し、メール業者がアカウントメールを配信します。エラー追跡を有効にすると技術情報のみ送信し、パスワード、Cookie、リクエスト内容は除きます。購読の決済情報は決済業者が処理し、TillTallyは保存しません。',
    },
  ],
  [
    'Connections are encrypted, passwords are hashed with bcrypt, one-time links store only a hash, stored integration credentials are encrypted, and every workspace is isolated so its members alone can see its data.',
    {
      'zh-CN':
        '连接加密，密码用 bcrypt 哈希，一次性链接仅存哈希，集成凭据加密存储。工作区隔离，数据仅成员可见。',
      ko: '연결과 연동 자격 증명은 암호화하고 비밀번호는 bcrypt 해시로, 일회용 링크는 해시만 저장합니다. 작업 공간은 격리되어 구성원만 볼 수 있습니다.',
      ja: '通信と連携認証情報を暗号化し、パスワードはbcryptでハッシュ化、使い捨てリンクはハッシュのみ保存します。各ワークスペースを分離しメンバーだけが閲覧できます。',
    },
  ],
  ['Your choices', { 'zh-CN': '你的选择', ko: '선택권', ja: '選択肢' }],
  [
    'Download your personal data from Account settings.',
    {
      'zh-CN': '在账户设置下载个人数据。',
      ko: '계정 설정에서 개인 데이터를 받으세요.',
      ja: 'アカウント設定で個人データを取得できます。',
    },
  ],
  [
    'Owners and admins can export all workspace data from Workspace settings.',
    {
      'zh-CN': '所有者和管理员可在工作区设置导出全部工作区数据。',
      ko: '소유자와 관리자는 설정에서 작업 공간 전체를 내보낼 수 있습니다.',
      ja: '所有者と管理者は設定から全データを出力できます。',
    },
  ],
  [
    'Delete your account or a workspace at any time; deletion is immediate.',
    {
      'zh-CN': '随时删除账户或工作区，立即生效。',
      ko: '계정과 작업 공간은 언제든 즉시 삭제할 수 있습니다.',
      ja: 'アカウントやワークスペースはいつでも即時削除できます。',
    },
  ],
  [
    'Ask us to correct or explain anything we hold:',
    { 'zh-CN': '如需更正或说明，请联系', ko: '정정 또는 설명 요청', ja: '訂正や説明の依頼先' },
  ],
  [
    'You can also complain to the New Zealand Office of the Privacy Commissioner (privacy.org.nz).',
    {
      'zh-CN': '也可向新西兰隐私专员办公室投诉（privacy.org.nz）。',
      ko: '뉴질랜드 개인정보 보호위원회(privacy.org.nz)에 민원을 제기할 수도 있습니다.',
      ja: 'ニュージーランドのプライバシーコミッショナー事務局（privacy.org.nz）にも申し立てできます。',
    },
  ],
  ['Retention', { 'zh-CN': '保留期限', ko: '보존 기간', ja: '保管期間' }],
  [
    'Data is kept while your account or workspace exists and removed when you delete it. Backups containing deleted data are overwritten on the operator’s backup schedule.',
    {
      'zh-CN': '账户或工作区存在期间保留数据，删除时移除。含已删除数据的备份按运营方计划覆盖。',
      ko: '계정이나 작업 공간이 있는 동안 보관하며 삭제 시 제거합니다. 백업은 운영자 일정에 따라 덮어씁니다.',
      ja: 'アカウントやワークスペースが存在する間保存し、削除時に消去します。バックアップは運営者の予定に従い上書きします。',
    },
  ],
  [
    'These terms apply when you use TillTally, provided by',
    {
      'zh-CN': '本条款适用于 TillTally，服务提供方为',
      ko: 'TillTally 이용 약관입니다. 제공자',
      ja: 'TillTallyの利用に適用される規約です。提供者',
    },
  ],
  [
    '. By creating an account you agree to them.',
    {
      'zh-CN': '。创建账户即表示同意。',
      ko: '. 계정을 만들면 동의한 것으로 봅니다.',
      ja: '。アカウント作成により同意したものとします。',
    },
  ],
  ['Your account', { 'zh-CN': '你的账户', ko: '내 계정', ja: 'アカウント' }],
  [
    'Keep your password private and tell us at',
    {
      'zh-CN': '请保密密码。如怀疑他人访问，请联系',
      ko: '비밀번호를 비밀로 유지하고 타인 접근이 의심되면 연락하세요',
      ja: 'パスワードを厳重に管理し、不正アクセスが疑われる場合はご連絡ください',
    },
  ],
  [
    'if you think someone else has access. You are responsible for the people you invite and the roles you give them.',
    {
      'zh-CN': '。你须对受邀人员及所授角色负责。',
      ko: '. 초대한 사람과 부여한 역할은 본인 책임입니다.',
      ja: '。招待した人と付与した役割には利用者が責任を負います。',
    },
  ],
  [
    'You own the data you import. You give us permission to store and process it only to provide the service. You confirm you are allowed to upload it and that it does not contain other people’s personal information beyond what the service needs.',
    {
      'zh-CN':
        '导入的数据归你所有。你仅授权我们为提供服务存储及处理数据，并确认有权上传，不含超出服务所需的他人个人信息。',
      ko: '가져온 데이터는 본인 소유입니다. 서비스 제공에 한해 저장과 처리를 허용하며 업로드 권한이 있고 불필요한 타인 개인정보가 없음을 확인합니다.',
      ja: '取込データは利用者のものです。サービス提供に限り保管・処理を許可し、アップロード権限があり不要な他人の個人情報を含まないことを確認します。',
    },
  ],
  [
    'Insights are guidance',
    { 'zh-CN': '分析仅供参考', ko: '분석은 참고용입니다', ja: '分析は参考情報です' },
  ],
  [
    'TillTally calculates figures from the files and connections you provide. Results depend on that data being complete and correct, and suggestions such as reorder or discount advice should be checked before you act on them. TillTally is not accounting or tax software.',
    {
      'zh-CN':
        '结果取决于你提供的文件和连接数据是否完整准确。补货或折扣建议须先核实。TillTally 不提供会计或税务软件功能。',
      ko: '파일과 연동 데이터의 완전성과 정확성에 따라 결과가 달라집니다. 재주문·할인 권장 사항은 실행 전 확인하세요. TillTally는 회계·세무 소프트웨어가 아닙니다.',
      ja: '結果はファイルや連携データの完全性と正確性に依存します。再発注や値引きの提案は実行前に確認してください。TillTallyは会計・税務ソフトではありません。',
    },
  ],
  ['Acceptable use', { 'zh-CN': '合理使用', ko: '허용되는 이용', ja: '適正利用' }],
  [
    'Do not try to access other workspaces, probe or overload the service, upload malicious files, or use it for anything unlawful.',
    {
      'zh-CN': '禁止尝试访问其他工作区、探测或使服务过载、上传恶意文件或违法使用。',
      ko: '다른 작업 공간 접근 시도, 서비스 탐색·과부하, 악성 파일 업로드와 불법 이용을 금지합니다.',
      ja: '他のワークスペースへのアクセス試行、サービスの探査や過負荷、悪意あるファイルの送信、違法利用を禁止します。',
    },
  ],
  ['Plans and payment', { 'zh-CN': '方案与付款', ko: '요금제 및 결제', ja: 'プランと支払い' }],
  [
    'Paid plans, when offered, renew automatically until cancelled. You can cancel at any time from Billing; you keep access until the end of the paid period. Nothing in these terms limits your rights under the Consumer Guarantees Act 1993 where it applies.',
    {
      'zh-CN':
        '若提供付费方案，取消前会自动续费。可随时在账单页取消，使用至已付费期末。本条款不限制适用的《1993 年消费者保障法》权利。',
      ko: '유료 요금제는 취소 전까지 자동 갱신됩니다. 결제에서 언제든 취소하고 결제 기간 말까지 이용할 수 있습니다. 적용되는 1993년 소비자 보장법상 권리를 제한하지 않습니다.',
      ja: '有料プランは解約まで自動更新します。請求画面で随時解約でき、支払期間終了まで利用できます。適用される1993年消費者保証法上の権利を制限しません。',
    },
  ],
  [
    'Changes and ending the service',
    { 'zh-CN': '变更与终止', ko: '변경 및 종료', ja: '変更と終了' },
  ],
  [
    'We may update these terms and will tell you about material changes in advance. You can stop using TillTally and delete your data at any time. If we ever close the service we will give reasonable notice so you can export your data.',
    {
      'zh-CN':
        '重大条款变更会提前通知。可随时停止使用并删除数据。如关闭服务，将提前合理通知以便导出。',
      ko: '중요한 약관 변경은 미리 알립니다. 언제든 이용을 중단하고 데이터를 삭제할 수 있습니다. 서비스 종료 시 내보낼 수 있도록 합리적인 기한을 두고 알립니다.',
      ja: '重要な規約変更は事前通知します。いつでも利用をやめデータを削除できます。終了時は出力できるよう合理的な予告期間を設けます。',
    },
  ],
  ['Contact', { 'zh-CN': '联系', ko: '연락처', ja: '連絡先' }],
  [
    'Questions about these terms:',
    { 'zh-CN': '条款咨询', ko: '약관 문의', ja: '規約のお問い合わせ' },
  ],
  [
    'the operator of this TillTally service',
    {
      'zh-CN': '此 TillTally 服务运营方',
      ko: '이 TillTally 서비스 운영자',
      ja: 'このTillTallyサービスの運営者',
    },
  ],
  [
    'Line charts need a dimension column, series metadata, and numeric values.',
    {
      'zh-CN': '折线图需要维度列、系列信息及数值。',
      ko: '선 그래프에 차원 열, 계열 정보와 수치가 필요합니다.',
      ja: '折れ線には次元列、系列情報、数値が必要です。',
    },
  ],
  [
    'Line charts need one day, week, or month grouping.',
    {
      'zh-CN': '折线图需要按日、周或月分组。',
      ko: '일, 주 또는 월 그룹 1개가 필요합니다.',
      ja: '日・週・月のいずれかでグループ化してください。',
    },
  ],
  [
    'Bar charts need exactly one grouping.',
    {
      'zh-CN': '条形图需要一项分组。',
      ko: '막대그래프는 그룹 1개가 필요합니다.',
      ja: '棒グラフにはグループ1つが必要です。',
    },
  ],
  [
    'Bar charts need a dimension column, series metadata, and numeric values.',
    {
      'zh-CN': '条形图需要维度列、系列信息及数值。',
      ko: '막대그래프에 차원 열, 계열 정보와 수치가 필요합니다.',
      ja: '棒グラフには次元列、系列情報、数値が必要です。',
    },
  ],
  [
    'Bar charts are limited to 20 rows or fewer. Use the data table for dense results.',
    {
      'zh-CN': '条形图最多 20 行，更多数据请用表格。',
      ko: '막대그래프는 최대 20행입니다. 표를 사용하세요.',
      ja: '棒グラフは20行までです。表を使用してください。',
    },
  ],
  [
    'Donut charts need one category grouping.',
    {
      'zh-CN': '环形图需要一项类别分组。',
      ko: '도넛 차트는 카테고리 그룹 1개가 필요합니다.',
      ja: 'ドーナツグラフにはカテゴリーグループ1つが必要です。',
    },
  ],
  [
    'Donut charts are limited to 12 rows or fewer. Use a bar chart or table for this result.',
    {
      'zh-CN': '环形图最多 12 行，请改用条形图或表格。',
      ko: '도넛 차트는 최대 12행입니다. 막대그래프나 표를 사용하세요.',
      ja: 'ドーナツグラフは12行までです。棒グラフか表を使用してください。',
    },
  ],
  [
    'Donut charts need a summable metric with complete, non-negative values and a positive total.',
    {
      'zh-CN': '环形图需要可求和、无缺失、非负且总和为正的指标。',
      ko: '누락 없는 음이 아닌 수치와 양수 합계가 필요합니다.',
      ja: '欠損のない非負の合算可能な指標で、合計が正の場合に使用できます。',
    },
  ],
  ['daily', { 'zh-CN': '每日', ko: '일별', ja: '日別' }],
  ['weekly', { 'zh-CN': '每周', ko: '주별', ja: '週別' }],
  ['by', { 'zh-CN': '按', ko: '기준', ja: '単位' }],
  ['orders', { 'zh-CN': '笔订单', ko: '건 주문', ja: '件の注文' }],
  ['contribution', { 'zh-CN': '贡献', ko: '기여도', ja: '寄与度' }],
  ['profit', { 'zh-CN': '毛利', ko: '이익', ja: '粗利益' }],
  ['shown', { 'zh-CN': '项已显示', ko: '개 표시', ja: '件表示' }],
  ['fields', { 'zh-CN': '个字段', ko: '개 필드', ja: '項目' }],
  ['corrected', { 'zh-CN': '项已更正', ko: '개 수정', ja: '件修正' }],
  ['template', { 'zh-CN': '模板', ko: '템플릿', ja: 'テンプレート' }],
  ['invited', { 'zh-CN': '邀请', ko: '초대 대상', ja: '招待先' }],
  ['as', { 'zh-CN': '角色为', ko: '역할', ja: '役割' }],
  ['then', { 'zh-CN': '然后', ko: '다음', ja: '次に' }],
  ['is', { 'zh-CN': '等于', ko: '같음', ja: '一致' }],
  ['is not', { 'zh-CN': '不等于', ko: '다름', ja: '不一致' }],
  ['contains', { 'zh-CN': '包含', ko: '포함', ja: '含む' }],
  ['is at least', { 'zh-CN': '至少', ko: '이상', ja: '以上' }],
  ['is at most', { 'zh-CN': '至多', ko: '이하', ja: '以下' }],
  ['version', { 'zh-CN': '版本', ko: '버전', ja: '版' }],
  ['versions', { 'zh-CN': '版本', ko: '버전', ja: '版' }],
  ['saved', { 'zh-CN': '个已保存', ko: '개 저장', ja: '件の保存済み' }],
  [
    'Show daily revenue this month',
    { 'zh-CN': '显示本月每日营收', ko: '이번 달 일별 매출', ja: '今月の日別売上を表示' },
  ],
  [
    'Top 10 products by revenue',
    { 'zh-CN': '营收前十商品', ko: '매출 상위 10개 상품', ja: '売上上位10商品' },
  ],
  [
    'Compare gross margin by category',
    {
      'zh-CN': '按类别比较毛利率',
      ko: '카테고리별 매출총이익률 비교',
      ja: 'カテゴリー別粗利率を比較',
    },
  ],
  [
    'Show low-stock products by status',
    { 'zh-CN': '按状态显示低库存商品', ko: '상태별 재고 부족 상품', ja: '状態別の在庫僅少商品' },
  ],
  [
    'Top products by revenue this month',
    { 'zh-CN': '本月营收领先商品', ko: '이번 달 매출 상위 상품', ja: '今月の売上上位商品' },
  ],
  [
    'Gross margin by channel this month',
    {
      'zh-CN': '本月分渠道毛利率',
      ko: '이번 달 채널별 매출총이익률',
      ja: '今月のチャネル別粗利率',
    },
  ],
  [
    'Compare revenue and orders by channel this month',
    {
      'zh-CN': '比较本月各渠道营收和订单',
      ko: '이번 달 채널별 매출과 주문 비교',
      ja: '今月のチャネル別売上と注文を比較',
    },
  ],
  ['Saved "', { 'zh-CN': '已保存 "', ko: '저장 완료 "', ja: '保存済み "' }],
  ['" as version 1.', { 'zh-CN': '" 为版本 1。', ko: '" 버전 1.', ja: '" バージョン1。' }],
  [
    'Renamed the report to "',
    { 'zh-CN': '报表已重命名为 "', ko: '보고서 이름 변경 "', ja: '変更後のレポート名 "' },
  ],
  ['Loaded', { 'zh-CN': '已载入', ko: '로드 완료', ja: '読込済み' }],
  [', version', { 'zh-CN': '，版本', ko: ', 버전', ja: '、版' }],
  ['Loaded "', { 'zh-CN': '已载入 "', ko: '로드 완료 "', ja: '読込済み "' }],
  [
    '". Review the plan before running it.',
    {
      'zh-CN': '"。运行前请检查方案。',
      ko: '". 실행 전 계획을 검토하세요.',
      ja: '"。実行前に計画を確認してください。',
    },
  ],
  ['Created "', { 'zh-CN': '已创建 "', ko: '생성 완료 "', ja: '作成済み "' }],
  ['Deleted "', { 'zh-CN': '已删除 "', ko: '삭제 완료 "', ja: '削除済み "' }],
  ['Saved version', { 'zh-CN': '已保存版本', ko: '저장된 버전', ja: '保存版' }],
  ['of "', { 'zh-CN': '，报表 "', ko: '보고서 "', ja: 'レポート "' }],
  [
    'Using saved template "',
    { 'zh-CN': '使用已保存模板 "', ko: '저장 템플릿 사용 "', ja: '保存済みテンプレートを使用 "' },
  ],
  [
    'Updated template "',
    { 'zh-CN': '已更新模板 "', ko: '템플릿 수정 "', ja: 'テンプレート更新 "' },
  ],
  ['Saved template "', { 'zh-CN': '已保存模板 "', ko: '템플릿 저장 "', ja: 'テンプレート保存 "' }],
  ['" / Updated', { 'zh-CN': '" / 更新于', ko: '" / 업데이트', ja: '" / 更新' }],
  [
    'Frontend views, routing, form states, and responsive product surfaces.',
    {
      'zh-CN': '前端视图、路由、表单和响应式页面。',
      ko: '화면, 라우팅, 양식과 반응형 UI.',
      ja: '画面、ルーティング、フォーム、レスポンシブUI。',
    },
  ],
  [
    'Shared type safety across client UI, server services, and test coverage.',
    {
      'zh-CN': '客户端、服务器和测试共享类型安全。',
      ko: '클라이언트, 서버와 테스트에서 타입 안전성 공유.',
      ja: 'クライアント、サーバー、テストの型安全性。',
    },
  ],
  [
    'Express API routes for auth, workspaces, imports, products, and analytics.',
    {
      'zh-CN': '认证、工作区、导入、商品及分析的 Express API 路由。',
      ko: '인증, 작업 공간, 가져오기, 상품 및 분석용 Express API.',
      ja: '認証、ワークスペース、取込、商品、分析用Express API。',
    },
  ],
  [
    'Relational storage for users, businesses, products, orders, and import jobs.',
    {
      'zh-CN': '关系数据库保存用户、商家、商品、订单和导入任务。',
      ko: '사용자, 사업장, 상품, 주문과 가져오기 작업을 관계형 DB에 저장.',
      ja: '利用者、事業者、商品、注文、取込処理の関係データベース。',
    },
  ],
  [
    'Schema models, migrations, generated client access, and demo seed data.',
    {
      'zh-CN': '数据模型、迁移、客户端生成和演示数据。',
      ko: '모델, 마이그레이션, 클라이언트 생성 및 데모 데이터.',
      ja: 'モデル、移行、クライアント生成、デモデータ。',
    },
  ],
  [
    'Local service orchestration for the app, server, and database.',
    {
      'zh-CN': '在本地编排应用、服务器与数据库。',
      ko: '앱, 서버, 데이터베이스의 로컬 운영.',
      ja: 'アプリ、サーバー、データベースのローカル運用。',
    },
  ],
  ['In Store', { 'zh-CN': '门店', ko: '매장', ja: '店頭' }],
  [
    'Your current password is not correct',
    {
      'zh-CN': '当前密码不正确',
      ko: '현재 비밀번호가 틀렸습니다',
      ja: '現在のパスワードが違います',
    },
  ],
  [
    'This week, total sales were {sales}. No previous-week sales were available for comparison.',
    {
      'zh-CN': '本周销售总额为 {sales}，无上周销售额可供比较。',
      ko: '이번 주 총매출은 {sales}입니다. 비교할 전주 매출이 없습니다.',
      ja: '今週の売上合計は{sales}です。比較できる前週の売上がありません。',
    },
  ],
  [
    'This week, total sales increased by {rate} compared with last week.',
    {
      'zh-CN': '本周销售总额较上周上升 {rate}。',
      ko: '이번 주 총매출은 전주보다 {rate} 증가했습니다.',
      ja: '今週の売上合計は前週比{rate}増です。',
    },
  ],
  [
    'This week, total sales decreased by {rate} compared with last week.',
    {
      'zh-CN': '本周销售总额较上周下降 {rate}。',
      ko: '이번 주 총매출은 전주보다 {rate} 감소했습니다.',
      ja: '今週の売上合計は前週比{rate}減です。',
    },
  ],
  [
    'This week, total sales were unchanged compared with last week.',
    {
      'zh-CN': '本周销售总额与上周持平。',
      ko: '이번 주 총매출은 전주와 같습니다.',
      ja: '今週の売上合計は前週と同じです。',
    },
  ],
  [
    'The best-performing category was {category}.',
    {
      'zh-CN': '表现最佳的类别是 {category}。',
      ko: '실적이 가장 좋은 카테고리는 {category}입니다.',
      ja: '最も実績のよいカテゴリーは{category}です。',
    },
  ],
  [
    'No category generated sales this week.',
    {
      'zh-CN': '本周没有类别产生销售。',
      ko: '이번 주 카테고리 매출이 없습니다.',
      ja: '今週はどのカテゴリーにも売上がありません。',
    },
  ],
  [
    '{low} products are currently low in stock. {slow} products have not sold in the last 60 days and may need discounting.',
    {
      'zh-CN': '目前有 {low} 种商品库存偏低。{slow} 种商品近 60 天未售出，可考虑打折。',
      ko: '현재 상품 {low}개의 재고가 부족합니다. 최근 60일간 판매되지 않은 상품 {slow}개는 할인을 검토하세요.',
      ja: '現在{low}商品の在庫が僅少です。過去60日間販売のない{slow}商品は値引きを検討してください。',
    },
  ],
  [
    'New Zealand (Auckland)',
    {
      'zh-CN': '新西兰（奥克兰）',
      ko: '뉴질랜드(오클랜드)',
      ja: 'ニュージーランド（オークランド）',
    },
  ],
  [
    'New Zealand (Chatham Islands)',
    {
      'zh-CN': '新西兰（查塔姆群岛）',
      ko: '뉴질랜드(채텀 제도)',
      ja: 'ニュージーランド（チャタム諸島）',
    },
  ],
  [
    'Australia (Sydney)',
    { 'zh-CN': '澳大利亚（悉尼）', ko: '호주(시드니)', ja: 'オーストラリア（シドニー）' },
  ],
  [
    'Australia (Melbourne)',
    { 'zh-CN': '澳大利亚（墨尔本）', ko: '호주(멜버른)', ja: 'オーストラリア（メルボルン）' },
  ],
  [
    'Australia (Brisbane)',
    { 'zh-CN': '澳大利亚（布里斯班）', ko: '호주(브리즈번)', ja: 'オーストラリア（ブリスベン）' },
  ],
  [
    'Australia (Adelaide)',
    { 'zh-CN': '澳大利亚（阿德莱德）', ko: '호주(애들레이드)', ja: 'オーストラリア（アデレード）' },
  ],
  [
    'Australia (Perth)',
    { 'zh-CN': '澳大利亚（珀斯）', ko: '호주(퍼스)', ja: 'オーストラリア（パース）' },
  ],
  ['Singapore', { 'zh-CN': '新加坡', ko: '싱가포르', ja: 'シンガポール' }],
  ['Hong Kong', { 'zh-CN': '香港', ko: '홍콩', ja: '香港' }],
  ['China (Shanghai)', { 'zh-CN': '中国（上海）', ko: '중국(상하이)', ja: '中国（上海）' }],
  ['Japan (Tokyo)', { 'zh-CN': '日本（东京）', ko: '일본(도쿄)', ja: '日本（東京）' }],
  [
    'United Kingdom (London)',
    { 'zh-CN': '英国（伦敦）', ko: '영국(런던)', ja: '英国（ロンドン）' },
  ],
  [
    'US Eastern (New York)',
    { 'zh-CN': '美国东部（纽约）', ko: '미국 동부(뉴욕)', ja: '米国東部（ニューヨーク）' },
  ],
  [
    'US Central (Chicago)',
    { 'zh-CN': '美国中部（芝加哥）', ko: '미국 중부(시카고)', ja: '米国中部（シカゴ）' },
  ],
  [
    'US Mountain (Denver)',
    { 'zh-CN': '美国山地（丹佛）', ko: '미국 산악(덴버)', ja: '米国山岳部（デンバー）' },
  ],
  [
    'US Pacific (Los Angeles)',
    {
      'zh-CN': '美国太平洋（洛杉矶）',
      ko: '미국 태평양(로스앤젤레스)',
      ja: '米国太平洋（ロサンゼルス）',
    },
  ],
  [
    'NZD - New Zealand dollar',
    { 'zh-CN': 'NZD - 新西兰元', ko: 'NZD - 뉴질랜드 달러', ja: 'NZD - ニュージーランドドル' },
  ],
  ['AUD - Australian dollar', { 'zh-CN': 'AUD - 澳元', ko: 'AUD - 호주 달러', ja: 'AUD - 豪ドル' }],
  ['USD - US dollar', { 'zh-CN': 'USD - 美元', ko: 'USD - 미국 달러', ja: 'USD - 米ドル' }],
  ['GBP - British pound', { 'zh-CN': 'GBP - 英镑', ko: 'GBP - 영국 파운드', ja: 'GBP - 英ポンド' }],
  ['EUR - Euro', { 'zh-CN': 'EUR - 欧元', ko: 'EUR - 유로', ja: 'EUR - ユーロ' }],
  [
    'CAD - Canadian dollar',
    { 'zh-CN': 'CAD - 加元', ko: 'CAD - 캐나다 달러', ja: 'CAD - カナダドル' },
  ],
  [
    'SGD - Singapore dollar',
    { 'zh-CN': 'SGD - 新加坡元', ko: 'SGD - 싱가포르 달러', ja: 'SGD - シンガポールドル' },
  ],
  [
    'HKD - Hong Kong dollar',
    { 'zh-CN': 'HKD - 港元', ko: 'HKD - 홍콩 달러', ja: 'HKD - 香港ドル' },
  ],
  ['CNY - Chinese yuan', { 'zh-CN': 'CNY - 人民币', ko: 'CNY - 중국 위안', ja: 'CNY - 人民元' }],
  ['JPY - Japanese yen', { 'zh-CN': 'JPY - 日元', ko: 'JPY - 일본 엔', ja: 'JPY - 日本円' }],
  [
    'FJD - Fijian dollar',
    { 'zh-CN': 'FJD - 斐济元', ko: 'FJD - 피지 달러', ja: 'FJD - フィジードル' },
  ],
  [
    'At this shipping rate, stock cover falls {duration} short of the supplier lead time.',
    {
      'zh-CN': '按此发货速度，库存可用天数比供应商交货期少{duration}。',
      ko: '현재 출고 속도라면 공급사 납기까지 재고가 {duration} 부족합니다.',
      ja: '現在の出荷ペースでは仕入先の納品までに在庫が{duration}不足します。',
    },
  ],
  [
    '{stock} units ÷ ({shipped} shipped / 7 days) = {cover} estimated days of cover. Supplier lead time is {lead} days. Alert when cover is below lead time.',
    {
      'zh-CN':
        '库存 {stock} 件 ÷（发货 {shipped} 件 / 7 天）= 预计可用 {cover} 天。供应商交货期为 {lead} 天。可用天数低于交货期时预警。',
      ko: '재고 {stock}개 ÷ (출고 {shipped}개 / 7일) = 예상 소진 기간 {cover}일. 공급사 납기는 {lead}일입니다. 소진 기간이 납기보다 짧으면 경고합니다.',
      ja: '手持在庫{stock}点 ÷（出荷{shipped}点 / 7日）= 推定在庫日数{cover}日。仕入先の納期は{lead}日です。在庫日数が納期を下回ると警告します。',
    },
  ],
  [
    '{orders} orders at {amount} AOV.',
    {
      'zh-CN': '{orders} 笔订单，客单价 {amount}。',
      ko: '주문 {orders}건, 평균 주문액 {amount}.',
      ja: '注文{orders}件、平均注文単価{amount}。',
    },
  ],
  [
    '{channel} leads with {amount}',
    {
      'zh-CN': '{channel} 领先，达到 {amount}',
      ko: '{channel} 1위 · {amount}',
      ja: '{channel}が首位 · {amount}',
    },
  ],
  [
    'TillTally - Retail Business Analytics',
    {
      'zh-CN': 'TillTally - 零售经营分析',
      ko: 'TillTally - 소매 경영 분석',
      ja: 'TillTally - 小売経営分析',
    },
  ],
  ['Limit', { 'zh-CN': '上限', ko: '최대', ja: '上限' }],
  ['equals', { 'zh-CN': '等于', ko: '같음', ja: '等しい' }],
  ['excludes', { 'zh-CN': '不包括', ko: '제외', ja: '除外' }],
  ['OWNER', { 'zh-CN': '所有者', ko: '소유자', ja: '所有者' }],
  ['ADMIN', { 'zh-CN': '管理员', ko: '관리자', ja: '管理者' }],
  ['ANALYST', { 'zh-CN': '分析师', ko: '분석가', ja: '分析担当者' }],
  ['VIEWER', { 'zh-CN': '查看者', ko: '열람자', ja: '閲覧者' }],
  ['Supplier lead time', { 'zh-CN': '供应商交货期', ko: '공급사 납기', ja: '仕入先の納期' }],
  ['Snapshot date', { 'zh-CN': '快照日期', ko: '재고 기준일', ja: '在庫基準日' }],
  ['SKU identifier', { 'zh-CN': '商品编码', ko: '상품 코드', ja: '商品コード' }],
]);
