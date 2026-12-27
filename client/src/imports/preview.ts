import { t, LocalizedError } from '../i18n';
import Papa from 'papaparse';
import { type ImportMode, type ImportType } from './types';

export type CsvPreviewConfidence = 'high' | 'medium' | 'low';

export type CsvPreviewDetectedType = ImportType | 'UNKNOWN';

export type CsvPreview = {
  fileName: string;
  fileSize: number;
  headers: string[];
  rowsTotal: number;
  dataRows: string[][];
  previewRows: string[][];
  detectedType: CsvPreviewDetectedType;
  confidence: CsvPreviewConfidence;
};

export type ColumnMapping = Record<string, string>;

export type ImportFieldDefinition = {
  key: string;
  label: string;
  required: boolean;
};

export type MappedCsvRow = {
  rowIndex: number;
  sourceRowNumber: number;
  values: string[];
  valuesByField: Record<string, string>;
};

export type MappedCsvData = {
  fields: ImportFieldDefinition[];
  rows: MappedCsvRow[];
};

export type MappedCsvFileOptions = {
  includedRowIndexes?: ReadonlySet<number>;
};

type ImportDetectionScore = {
  importType: ImportType;
  requiredMatches: number;
  optionalMatches: number;
  requiredTotal: number;
};

const PREVIEW_ROW_LIMIT = 10;

const IMPORT_TYPES = ['ORDERS', 'PRODUCTS', 'INVENTORY'] as const satisfies readonly ImportType[];

const REQUIRED_COLUMNS: Record<ImportType, readonly string[]> = {
  ORDERS: ['order_number', 'order_date', 'channel', 'total_amount'],
  PRODUCTS: ['sku', 'name', 'cost_price'],
  INVENTORY: ['sku', 'stock_quantity', 'snapshot_date'],
};

const IMPORT_FIELD_DEFINITIONS: Record<ImportMode, readonly ImportFieldDefinition[]> = {
  ORDERS: [
    { key: 'order_number', label: 'Order number', required: true },
    { key: 'order_date', label: 'Order date', required: true },
    { key: 'channel', label: 'Channel', required: true },
    { key: 'total_amount', label: 'Total amount', required: true },
    { key: 'discount_amount', label: 'Discount amount', required: false },
    { key: 'customer_region', label: 'Customer region', required: false },
    { key: 'sku', label: 'Item SKU', required: false },
    { key: 'quantity', label: 'Item quantity', required: false },
    { key: 'unit_price', label: 'Unit price', required: false },
    { key: 'total_price', label: 'Line total', required: false },
    { key: 'cost_price', label: 'Cost price', required: false },
  ],
  PRODUCTS: [
    { key: 'sku', label: 'SKU', required: true },
    { key: 'name', label: 'Product name', required: true },
    { key: 'cost_price', label: 'Cost price', required: true },
    { key: 'category', label: 'Category', required: false },
    { key: 'vendor', label: 'Vendor', required: false },
    { key: 'current_stock', label: 'Current stock', required: false },
    { key: 'last_sold_at', label: 'Last sold date', required: false },
  ],
};

const HEADER_ALIASES: Record<ImportType, Map<string, string>> = {
  ORDERS: buildHeaderAliases({
    order_number: ['order_id', 'order_no', 'order', 'receipt_number', 'transaction_id'],
    order_date: ['date', 'sale_date', 'sales_date', 'created_at', 'paid_at'],
    channel: ['platform', 'source', 'sales_channel', 'order_source'],
    total_amount: ['total', 'amount', 'revenue', 'sales', 'gross_sales', 'order_total'],
    discount_amount: ['discount', 'discounts', 'discount_total'],
    customer_region: ['region', 'shipping_region', 'customer_city'],
    sku: ['item_sku', 'product_sku', 'variant_sku'],
    quantity: ['qty', 'quantity_sold', 'item_quantity'],
    unit_price: ['price', 'item_price', 'unit_amount'],
    total_price: ['line_total', 'item_total', 'line_amount'],
    cost_price: ['cost', 'unit_cost', 'item_cost', 'cogs'],
  }),
  PRODUCTS: buildHeaderAliases({
    sku: ['item_sku', 'product_sku', 'variant_sku'],
    name: ['product_name', 'item_name', 'title'],
    category: ['product_category', 'type'],
    vendor: ['supplier', 'brand'],
    cost_price: ['cost', 'unit_cost', 'item_cost', 'cogs'],
    current_stock: ['stock', 'stock_on_hand', 'on_hand', 'quantity_on_hand', 'inventory_quantity'],
    last_sold_at: ['last_sold', 'last_sold_date', 'last_sale_date'],
  }),
  INVENTORY: buildHeaderAliases({
    sku: ['item_sku', 'product_sku', 'variant_sku'],
    stock_quantity: ['stock', 'stock_on_hand', 'on_hand', 'quantity_on_hand', 'inventory_quantity'],
    snapshot_date: ['date', 'stock_date', 'inventory_date', 'count_date'],
  }),
};

export async function createCsvPreview(
  file: File,
  options: { strictWidth?: boolean } = {},
): Promise<CsvPreview> {
  const rows = parseCsvRows(await file.text());
  const rawHeaders = rows[0] ?? [];
  const headers = rawHeaders.map((header, index) => header.trim() || `Column ${index + 1}`);

  if (headers.length === 0 || headers.every((header) => header.startsWith('Column '))) {
    throw new LocalizedError(() => t('CSV must include a header row'));
  }

  if (options.strictWidth) {
    const invalid = rows.findIndex((row) => row.length !== headers.length);
    if (invalid >= 0)
      throw new LocalizedError(() => t('Column count differs from header on row ') + (invalid + 1));
  }

  const dataRows = rows.slice(1).map((row) => padRow(row, headers.length));
  const detection = detectImportType(headers);

  return {
    fileName: file.name,
    fileSize: file.size,
    headers,
    rowsTotal: dataRows.length,
    dataRows,
    previewRows: dataRows.slice(0, PREVIEW_ROW_LIMIT),
    detectedType: detection.detectedType,
    confidence: detection.confidence,
  };
}

export function isImportablePreviewType(
  detectedType: CsvPreviewDetectedType,
): detectedType is ImportMode {
  return detectedType === 'ORDERS' || detectedType === 'PRODUCTS';
}

export function getImportFieldDefinitions(mode: ImportMode): readonly ImportFieldDefinition[] {
  return IMPORT_FIELD_DEFINITIONS[mode];
}

const SHOPIFY_ORDER_HEADERS: Record<string, string> = {
  order_number: 'Name',
  order_date: 'Created at',
  total_amount: 'Total',
  channel: 'Source',
  discount_amount: 'Discount Amount',
  sku: 'Lineitem SKU',
  quantity: 'Lineitem quantity',
  unit_price: 'Lineitem price',
};

// A single Shopify file can contain sale prices, refund amounts and inventory
// counts. Never infer costs, dates or locations from those values.
export function getShopifyExportMapping(headers: string[], mode: ImportMode): ColumnMapping | null {
  const orders = ['Name', 'Lineitem SKU', 'Lineitem quantity'].every((h) => headers.includes(h));
  const inventory =
    (headers.includes('Location') && headers.includes('On hand (current)')) ||
    (headers.includes('Handle') &&
      headers.some((h) => /^Option ?1 Value$/i.test(h)) &&
      !headers.includes('Variant SKU'));
  if (!orders && !inventory) return null;
  const fields =
    orders && mode === 'ORDERS'
      ? SHOPIFY_ORDER_HEADERS
      : inventory && mode === 'PRODUCTS'
        ? { sku: 'SKU', name: 'Title' }
        : {};
  return Object.fromEntries(
    Object.entries(fields).filter(([, header]) => headers.includes(header)),
  );
}

export function createDefaultColumnMapping(preview: CsvPreview, mode: ImportMode): ColumnMapping {
  const exportMapping = getShopifyExportMapping(preview.headers, mode);
  if (exportMapping) return exportMapping;

  const selectedHeaders = new Set<string>();
  const mappedHeaders = preview.headers.map((header) => ({
    header,
    canonicalColumn: normalizeHeader(header, HEADER_ALIASES[mode]),
  }));

  return Object.fromEntries(
    getImportFieldDefinitions(mode).flatMap((field) => {
      const matchedHeader = mappedHeaders.find(
        ({ canonicalColumn, header }) =>
          canonicalColumn === field.key && !selectedHeaders.has(header),
      );

      if (!matchedHeader) {
        return [];
      }

      selectedHeaders.add(matchedHeader.header);
      return [[field.key, matchedHeader.header]];
    }),
  );
}

export function getMissingRequiredMappedFields(
  mapping: ColumnMapping,
  mode: ImportMode,
): ImportFieldDefinition[] {
  return getImportFieldDefinitions(mode).filter((field) => field.required && !mapping[field.key]);
}

export function createMappedCsvFile(
  preview: CsvPreview,
  mode: ImportMode,
  mapping: ColumnMapping,
  options: MappedCsvFileOptions = {},
): File {
  const mappedCsv = createMappedCsvData(preview, mode, mapping);
  const rows = options.includedRowIndexes
    ? mappedCsv.rows.filter((row) => options.includedRowIndexes?.has(row.rowIndex))
    : mappedCsv.rows;
  const csvRows = [mappedCsv.fields.map((field) => field.key), ...rows.map((row) => row.values)];

  return new File([Papa.unparse(csvRows)], preview.fileName, {
    type: 'text/csv',
  });
}

export function createMappedCsvData(
  preview: CsvPreview,
  mode: ImportMode,
  mapping: ColumnMapping,
): MappedCsvData {
  const fields = getImportFieldDefinitions(mode).filter((field) => mapping[field.key]);
  const sourceIndexes = fields.map((field) => preview.headers.indexOf(mapping[field.key] ?? ''));
  const rows = preview.dataRows.map((row, rowIndex) => {
    const values = sourceIndexes.map((sourceIndex) =>
      sourceIndex >= 0 ? (row[sourceIndex] ?? '') : '',
    );

    return {
      rowIndex,
      sourceRowNumber: rowIndex + 2,
      values,
      valuesByField: Object.fromEntries(
        fields.map((field, fieldIndex) => [field.key, values[fieldIndex] ?? '']),
      ),
    };
  });

  return {
    fields,
    rows,
  };
}

function parseCsvRows(csvText: string): string[][] {
  const trimmedCsv = csvText.trim();

  if (!trimmedCsv) {
    throw new LocalizedError(() => t('CSV file is empty'));
  }

  // Papa Parse runs in the browser (no Node Buffer dependency). It strips the
  // BOM and tolerates ragged rows; we trim each field to match prior behaviour.
  const result = Papa.parse<string[]>(trimmedCsv, { skipEmptyLines: 'greedy' });

  if (result.errors.length > 0) {
    throw new LocalizedError(() => result.errors[0]?.message ?? t('Invalid CSV format'));
  }

  const rows = result.data.map((row) => row.map((value) => value.trim()));

  if (rows.length === 0) {
    throw new LocalizedError(() => t('CSV file is empty'));
  }

  return rows;
}

function detectImportType(headers: string[]): {
  detectedType: CsvPreviewDetectedType;
  confidence: CsvPreviewConfidence;
} {
  const scores = IMPORT_TYPES.map((importType) => scoreImportType(headers, importType)).sort(
    (left, right) =>
      right.requiredMatches - left.requiredMatches || right.optionalMatches - left.optionalMatches,
  );
  const [bestScore, nextScore] = scores;

  if (!bestScore || bestScore.requiredMatches === 0) {
    return { detectedType: 'UNKNOWN', confidence: 'low' };
  }

  if (
    nextScore &&
    bestScore.requiredMatches === nextScore.requiredMatches &&
    bestScore.optionalMatches === nextScore.optionalMatches
  ) {
    return { detectedType: 'UNKNOWN', confidence: 'low' };
  }

  if (bestScore.requiredMatches === bestScore.requiredTotal) {
    return { detectedType: bestScore.importType, confidence: 'high' };
  }

  if (bestScore.requiredMatches >= Math.ceil(bestScore.requiredTotal / 2)) {
    return { detectedType: bestScore.importType, confidence: 'medium' };
  }

  return { detectedType: 'UNKNOWN', confidence: 'low' };
}

function scoreImportType(headers: string[], importType: ImportType): ImportDetectionScore {
  const canonicalHeaders = new Set(
    headers.map((header) => normalizeHeader(header, HEADER_ALIASES[importType])),
  );
  const requiredColumns = REQUIRED_COLUMNS[importType];
  const requiredColumnSet = new Set(requiredColumns);
  const requiredMatches = requiredColumns.filter((column) => canonicalHeaders.has(column)).length;
  const optionalMatches = [...canonicalHeaders].filter(
    (column) => !requiredColumnSet.has(column) && HEADER_ALIASES[importType].has(column),
  ).length;

  return {
    importType,
    requiredMatches,
    optionalMatches,
    requiredTotal: requiredColumns.length,
  };
}

function padRow(row: string[], length: number): string[] {
  if (row.length >= length) {
    return row.slice(0, length);
  }

  return [...row, ...Array.from({ length: length - row.length }, () => '')];
}

function buildHeaderAliases(
  aliasesByColumn: Record<string, readonly string[]>,
): Map<string, string> {
  const aliases = new Map<string, string>();

  for (const [canonicalColumn, aliasColumns] of Object.entries(aliasesByColumn)) {
    for (const aliasColumn of [canonicalColumn, ...aliasColumns]) {
      aliases.set(normalizeHeaderKey(aliasColumn), canonicalColumn);
    }
  }

  return aliases;
}

function normalizeHeader(header: string, headerAliases: Map<string, string>): string {
  const normalizedHeader = normalizeHeaderKey(header);

  return headerAliases.get(normalizedHeader) ?? normalizedHeader;
}

function normalizeHeaderKey(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
