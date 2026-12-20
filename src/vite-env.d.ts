/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADSENSE_CLIENT_ID?: string;
  readonly VITE_ADSENSE_SLOT_INTRO?: string;
  readonly VITE_ADSENSE_SLOT_MID?: string;
  readonly VITE_ADSENSE_SLOT_ANALYZING?: string;
  readonly VITE_ADSENSE_SLOT_RESULT?: string;
  readonly VITE_ADSENSE_SLOT_ENCYCLOPEDIA_TOP?: string;
  readonly VITE_ADSENSE_SLOT_ENCYCLOPEDIA_BOTTOM?: string;
  readonly VITE_ADSENSE_SLOT_SAJU?: string;
  readonly VITE_CONTACT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
