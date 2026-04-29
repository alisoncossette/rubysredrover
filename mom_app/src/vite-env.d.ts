/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BOLO_URL?: string;
  readonly VITE_BOLO_READ_KEY?: string;
  readonly VITE_BOLO_WIDGET_SLUG?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
