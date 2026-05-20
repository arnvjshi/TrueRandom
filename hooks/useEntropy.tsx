"use client";
import { useEffect, useRef } from 'react'

/**
 * useEntropy – continuously samples device entropy and emits a SHA-256 hex hash.
 *
 * @param onUpdate  – callback receiving the 64-char hex digest.
 * @param intervalMs – minimum time between updates, default 1500ms (1.5s).
 *                     This prevents the UI from flickering too fast.
 */
export function useEntropy(onUpdate: (hex:string)=>void, intervalMs = 1500){
  const seedRef = useRef<number>(0)
  const onUpdateRef = useRef(onUpdate)
  const lastEmitRef = useRef<number>(0)
  const pendingHexRef = useRef<string>('')

  useEffect(()=>{
    onUpdateRef.current = onUpdate
  },[onUpdate])

  useEffect(()=>{
    let frameId = 0
    let isActive = true

    const onMouse = (e:MouseEvent)=>{
      seedRef.current ^= (e.clientX<<16) ^ e.clientY ^ Math.floor(performance.now())
    }
    const onKey = (e:KeyboardEvent)=>{
      seedRef.current ^= e.keyCode ^ Math.floor(performance.now())
    }

    const tick = async ()=>{
      if (!isActive) {
        return
      }

      const rv = new Uint32Array(4)
      crypto.getRandomValues(rv)
      seedRef.current ^= rv[0]
      try{
        const s = `${seedRef.current}:${Date.now()}:${rv[1]}`
        const hbuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
        const hex = Array.from(new Uint8Array(hbuf)).map(b=>b.toString(16).padStart(2,'0')).join('')

        // Throttle: only emit if enough time has passed since last emit
        const now = Date.now()
        if (now - lastEmitRef.current >= intervalMs) {
          lastEmitRef.current = now
          pendingHexRef.current = hex
          onUpdateRef.current(hex)
        } else {
          // Store the latest hex for the next emission
          pendingHexRef.current = hex
        }
      }catch(e){
        // no-op
      }
      frameId = requestAnimationFrame(tick)
    }

    // Also set up a setInterval as backup to emit the latest stored hex
    const emitInterval = setInterval(() => {
      if (pendingHexRef.current) {
        const now = Date.now()
        if (now - lastEmitRef.current >= intervalMs) {
          lastEmitRef.current = now
          onUpdateRef.current(pendingHexRef.current)
        }
      }
    }, intervalMs)

    window.addEventListener('mousemove', onMouse)
    window.addEventListener('keydown', onKey)
    frameId = requestAnimationFrame(tick)
    return ()=>{
      isActive = false
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('keydown', onKey)
      cancelAnimationFrame(frameId)
      clearInterval(emitInterval)
    }
  },[intervalMs])
}
