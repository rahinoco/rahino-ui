export type InventoryStatus =
  | 'extracted'
  | 'existing'
  | 'missing'
  | 'needs-review'
  | 'proposed'
  | 'approved'
  | 'deprecated';

export type InventoryCategory =
  | 'foundation'
  | 'primitive'
  | 'feedback'
  | 'overlay'
  | 'navigation'
  | 'data-display'
  | 'layout'
  | 'specialized'
  | 'utility';


export interface ComponentApproval {
  revision: string;
  reviewer: string;
  evidence: string;
  states: string[];
  accessibility: true;
}

export interface InventoryItem {
  exportName?: string;
  approval?: ComponentApproval;
  id: string;
  name: string;
  category: InventoryCategory;
  status: InventoryStatus;
  qipperSource?: string;
  extractedPath?: string;
  variants?: string[];
  states?: string[];
  dependencies?: string[];
  productSpecific?: boolean;
  knownIssues?: string[];
  designDecisionsNeeded?: string[];
  notes?: string;
}
