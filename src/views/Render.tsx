import { useEffect, useRef, useState } from 'react'
import { useUiScaleToSetRem } from '@telemetryos/sdk/react'
import { useSharePointUrlStoreState, useRefreshIntervalStoreState, useUiScaleStoreState } from '../hooks/store'
import './Render.css'

const IFRAME_LOAD_TIMEOUT_MS = 20000

export default function Render() {
  const [, sharePointUrl] = useSharePointUrlStoreState()
  const [, refreshInterval] = useRefreshIntervalStoreState()
  const [, uiScale] = useUiScaleStoreState()

  useUiScaleToSetRem(uiScale)

  const visibleRef = useRef<HTMLDivElement>(null)
  const offscreenRef = useRef<HTMLDivElement>(null)
  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const refreshTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [, setSwapTrigger] = useState(0)

  const url = sharePointUrl?.trim() || ''
  const intervalMs = Math.min(1440, Math.max(5, refreshInterval)) * 60 * 1000

  const clearLoadTimeout = () => {
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current)
      loadTimeoutRef.current = null
    }
  }

  const swapIn = (iframe: HTMLIFrameElement) => {
    const visible = visibleRef.current
    const offscreen = offscreenRef.current
    if (!visible || !offscreen) return
    while (visible.firstChild) visible.removeChild(visible.firstChild)
    offscreen.removeChild(iframe)
    iframe.title = 'SharePoint'
    iframe.className = 'sharepoint-render__iframe'
    visible.appendChild(iframe)
    setSwapTrigger((n) => n + 1)
  }

  const loadUrl = (src: string) => {
    const offscreen = offscreenRef.current
    if (!offscreen) return
    const iframe = document.createElement('iframe')
    iframe.src = src
    iframe.title = 'SharePoint (loading)'
    iframe.style.width = '100%'
    iframe.style.height = '100%'
    iframe.style.border = 'none'

    const onLoad = () => {
      clearLoadTimeout()
      swapIn(iframe)
    }

    const timeoutId = setTimeout(() => {
      loadTimeoutRef.current = null
      if (iframe.parentNode === offscreen) {
        offscreen.removeChild(iframe)
        setSwapTrigger((n) => n + 1)
      }
    }, IFRAME_LOAD_TIMEOUT_MS)
    loadTimeoutRef.current = timeoutId
    iframe.addEventListener('load', onLoad, { once: true })
    offscreen.appendChild(iframe)
  }

  // Initial load when URL is set
  useEffect(() => {
    if (!url) {
      if (visibleRef.current) {
        while (visibleRef.current.firstChild) visibleRef.current.removeChild(visibleRef.current.firstChild)
      }
      if (offscreenRef.current) {
        while (offscreenRef.current.firstChild) offscreenRef.current.removeChild(offscreenRef.current.firstChild)
      }
      setSwapTrigger((n) => n + 1)
      clearLoadTimeout()
      return
    }
    clearLoadTimeout()
    loadUrl(url)
    return () => clearLoadTimeout()
  }, [url])

  // Periodic refresh: load same URL offscreen, then swap
  useEffect(() => {
    if (!url || intervalMs <= 0) return
    const id = setInterval(() => loadUrl(url), intervalMs)
    refreshTimerRef.current = id
    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
        refreshTimerRef.current = null
      }
    }
  }, [url, intervalMs])

  if (!url) return null

  return (
    <div className="sharepoint-render">
      <div ref={visibleRef} className="sharepoint-render__frame" />
      <div ref={offscreenRef} className="sharepoint-render__offscreen" aria-hidden />
    </div>
  )
}
