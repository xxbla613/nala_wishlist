'use client'
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react'
import type { ProductActivity, ProductActivityAction } from './activity-types'

const Context = createContext<ProductActivity | null>(null)
/** One heartbeat per visible product page; no values are fabricated on the client. */
export function ProductActivityProvider({
  productId,
  contextKey,
  load,
  children,
}: {
  productId: string
  contextKey: string
  load: ProductActivityAction
  children: ReactNode
}) {
  return (
    <ActivitySession key={`${contextKey}:${productId}`} productId={productId} load={load}>
      {children}
    </ActivitySession>
  )
}
function ActivitySession({
  productId,
  load,
  children,
}: {
  productId: string
  load: ProductActivityAction
  children: ReactNode
}) {
  const [data, setData] = useState<ProductActivity | null>(null)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let alive = true,
      visible = true,
      busy = false,
      last = 0
    async function refresh() {
      if (!alive || busy || !visible || document.hidden || Date.now() - last < 29_000) return
      busy = true
      last = Date.now()
      try {
        const next = await load(productId)
        if (alive) setData(next?.product_id === productId ? next : null)
      } catch {
        if (alive) setData(null)
      } finally {
        busy = false
      }
    }
    const node = root.current
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            visible = entries.some((e) => e.isIntersecting)
            if (visible) void refresh()
          })
    if (node) observer?.observe(node)
    void refresh()
    const timer = setInterval(() => void refresh(), 30_000)
    const resume = () => {
      if (!document.hidden) void refresh()
    }
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('focus', resume)
    return () => {
      alive = false
      clearInterval(timer)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('focus', resume)
    }
  }, [load, productId])
  return (
    <Context.Provider value={data}>
      <div ref={root} className="nala-product-activity">
        {children}
      </div>
    </Context.Provider>
  )
}
export function useProductActivity() {
  return useContext(Context)
}
