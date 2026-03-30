import { useState, useEffect, useRef, useCallback } from 'react'

const WS_URL = 'ws://localhost:3001'
const RECONNECT_DELAY = 3000

export function useNewsSocket() {
  const [pins, setPins] = useState([])
  const [status, setStatus] = useState('connecting') // connecting | live | reconnecting | error
  const [lastUpdated, setLastUpdated] = useState(null)
  const [pinCount, setPinCount] = useState(0)
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const activeFilter = useRef(null)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    setStatus('connecting')
    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onopen = () => {
      setStatus('live')
      // Re-apply filter if one was active
      if (activeFilter.current) {
        ws.send(JSON.stringify({ type: 'filter', categories: activeFilter.current }))
      }
    }

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data)
        if (msg.type === 'snapshot' || msg.type === 'update') {
          setPins(msg.pins || [])
          setLastUpdated(msg.updatedAt)
          setPinCount(msg.pinCount || 0)
        }
        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }))
        }
      } catch {}
    }

    ws.onclose = () => {
      setStatus('reconnecting')
      reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY)
    }

    ws.onerror = () => {
      setStatus('error')
      ws.close()
    }
  }, [])

  const setFilter = useCallback((categories) => {
    activeFilter.current = categories
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'filter', categories: categories || [] }))
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return { pins, status, lastUpdated, pinCount, setFilter }
}
