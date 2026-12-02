import { CsvImportPanel } from '../imports/CsvImportPanel';
import { ShopifyConnectionPanel } from '../integrations/ShopifyConnectionPanel';

export function ImportsPage() {
  return (
    <div className="space-y-6">
      <CsvImportPanel />
      <ShopifyConnectionPanel />
    </div>
  );
}
