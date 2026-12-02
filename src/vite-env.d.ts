/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NOSYAPI_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
