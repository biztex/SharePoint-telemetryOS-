import { createUseInstanceStoreState } from '@telemetryos/sdk/react'

/** SharePoint page URL. When empty, render view shows nothing (transparent). */
export const useSharePointUrlStoreState = createUseInstanceStoreState<string>('sharePointUrl', '')

/** Refresh interval in minutes (5–1440). Clamped when saving. */
export const useRefreshIntervalStoreState = createUseInstanceStoreState<number>('refreshInterval', 15)

/** UI scale multiplier (typically 1–3) for viewport-relative rem scaling. */
export const useUiScaleStoreState = createUseInstanceStoreState<number>('ui-scale', 1)
