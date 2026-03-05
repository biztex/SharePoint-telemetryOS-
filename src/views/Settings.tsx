import { useCallback } from 'react'
import {
  SettingsContainer,
  SettingsDivider,
  SettingsField,
  SettingsHeading,
  SettingsInputFrame,
  SettingsLabel,
  SettingsSliderFrame,
} from '@telemetryos/sdk/react'
import {
  useSharePointUrlStoreState,
  useRefreshIntervalStoreState,
  useUiScaleStoreState,
} from '../hooks/store'
import './Settings.css'

const REFRESH_MIN = 5
const REFRESH_MAX = 1440
const REFRESH_DEFAULT = 15

function clampRefresh(value: number): number {
  return Math.min(REFRESH_MAX, Math.max(REFRESH_MIN, value))
}

export default function Settings() {
  const [isLoadingUrl, sharePointUrl, setSharePointUrl] = useSharePointUrlStoreState(250)
  const [isLoadingInterval, refreshInterval, setRefreshInterval] = useRefreshIntervalStoreState()
  const [isLoadingScale, uiScale, setUiScale] = useUiScaleStoreState(5)

  const isLoading = isLoadingUrl || isLoadingInterval || isLoadingScale

  const handleRefreshChange = useCallback(
    (raw: string) => {
      const n = parseInt(raw, 10)
      if (Number.isNaN(n)) {
        setRefreshInterval(REFRESH_DEFAULT)
        return
      }
      setRefreshInterval(clampRefresh(n))
    },
    [setRefreshInterval]
  )

  const displayRefresh = refreshInterval >= REFRESH_MIN && refreshInterval <= REFRESH_MAX
    ? String(refreshInterval)
    : String(REFRESH_DEFAULT)

  return (
    <div className="sharepoint-settings">
      <header className="sharepoint-settings__header">
        <h1 className="sharepoint-settings__title">APP SETTINGS</h1>
        <a
          href="https://docs.telemetryos.com"
          target="_blank"
          rel="noopener noreferrer"
          className="sharepoint-settings__help"
        >
          Help with this app
        </a>
      </header>

      <div className="sharepoint-settings__container">
      <SettingsContainer>
        <SettingsField>
          <SettingsLabel>SharePoint link*</SettingsLabel>
          <SettingsInputFrame>
            <input
              type="url"
              placeholder="https://your-tenant.sharepoint.com/..."
              disabled={isLoading}
              value={sharePointUrl}
              onChange={(e) => setSharePointUrl(e.target.value)}
              className="sharepoint-settings__input"
            />
          </SettingsInputFrame>
        </SettingsField>

        <SettingsField>
          <SettingsLabel>Refresh interval (minutes)</SettingsLabel>
          <SettingsInputFrame>
            <input
              type="number"
              min={REFRESH_MIN}
              max={REFRESH_MAX}
              placeholder="15"
              disabled={isLoading}
              value={displayRefresh}
              onChange={(e) => handleRefreshChange(e.target.value)}
              onBlur={(e) => handleRefreshChange(e.target.value)}
              className="sharepoint-settings__input sharepoint-settings__input--number"
            />
          </SettingsInputFrame>
          <span className="sharepoint-settings__hint">
            Between {REFRESH_MIN} and {REFRESH_MAX} minutes. Page reloads on this interval.
          </span>
        </SettingsField>

        <SettingsDivider />

        <SettingsHeading>ADVANCED</SettingsHeading>

        <SettingsField>
          <SettingsLabel>UI Scale</SettingsLabel>
          <SettingsSliderFrame>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              disabled={isLoading}
              value={uiScale}
              onChange={(e) => setUiScale(parseFloat(e.target.value))}
            />
            <span>{uiScale.toFixed(2)}x</span>
          </SettingsSliderFrame>
          <span className="sharepoint-settings__hint">
            Scale content for corner placement or viewing distance.
          </span>
        </SettingsField>
      </SettingsContainer>
      </div>
    </div>
  )
}
