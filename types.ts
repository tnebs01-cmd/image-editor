export enum DocElementType {
  HEADING_1 = 'HEADING_1',
  HEADING_2 = 'HEADING_2',
  PARAGRAPH = 'PARAGRAPH',
  LIST_ITEM = 'LIST_ITEM'
}

export type Alignment = 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFIED';

export interface DocContentPart {
  type: DocElementType;
  text: string;
  bold?: boolean;
  italic?: boolean;
  alignment?: Alignment;
  color?: string; // Hex color code extracted from the image
}

export interface DocStructure {
  title: string;
  elements: DocContentPart[];
  includeOriginalImage?: boolean;
  originalImageBase64?: string;
  themeColor?: string; // Primary theme color of the document
  preferredFont?: string; // Target font for Word export (e.g., LT-TM-Annamalai)
}

export interface AppState {
  status: 'idle' | 'processing' | 'success' | 'error';
  imagePreview: string | null;
  extractedDoc: DocStructure | null;
  errorMsg: string | null;
}