export type ComponentType =
  | "Header"
  | "Footer"
  | "SidebarLeft"
  | "SidebarRight"
  | "Navbar"
  | "SearchBox"
  | "SearchResultsList"
  | "Card"
  | "CardGroup"
  | "Table"
  | "TableRow"
  | "Form"
  | "FormField"
  | "ButtonPrimary"
  | "ButtonSecondary"
  | "ButtonIcon"
  | "Modal"
  | "Toast"
  | "Avatar"
  | "Dropdown"
  | "TabGroup"
  | "Breadcrumb"
  | "Pagination"
  | "Tooltip"
  | "Badge"
  | "ImageBlock"
  | "VideoEmbed"
  | "Advertisement"
  | "ChatBubble"
  | "ListItem";

export type TransformOpType =
  | "hide"
  | "show"
  | "move"
  | "resize"
  | "restyle"
  | "injectCSS"
  | "wrapAs"
  | "reorder"
  | "themeShift"
  | "duplicateLayoutPattern";

export interface BoundingBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface ScannedComponent {
  id: string;
  type: ComponentType;
  selector: string;
  contentSummary?: string;
  boundingBox: BoundingBox;
  htmlExcerpt?: string;
  computedStylesSummary?: string;
}

export interface TransformOp {
  type: TransformOpType;
  selector: string;
  params: Record<string, any>;
}

export interface TransformationRule {
  id: string;
  domain: string;
  componentSelector: string;
  componentType: ComponentType;
  appliedOp: TransformOp;
  isStale: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransformationPlan {
  id: string;
  url: string;
  domain: string;
  components: ScannedComponent[];
  rules: TransformationRule[];
  enabled: boolean;
}

// Realtime Channel Sync Event Payloads
export interface RealtimeEventPayloads {
  scan_started: { scanId: string; url: string };
  scan_progress: { scanId: string; progress: number; componentCount: number };
  scan_complete: { scanId: string; components: ScannedComponent[] };
  component_selected: { scanId: string; component: ScannedComponent };
  component_deselected: { scanId: string; componentId: string };
  selection_confirmed: { scanId: string; selectedComponentIds: string[] };
}
