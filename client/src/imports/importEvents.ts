// Lets other features (such as Shopify sync) tell the import history to refresh.
export const IMPORTS_CHANGED_EVENT = 'tilltally:imports-changed';

export function announceImportsChanged(): void {
  window.dispatchEvent(new Event(IMPORTS_CHANGED_EVENT));
}
