import { NextResponse } from 'next/server'
import { randomInt, sha256Hex } from '../../../lib/serverCrypto'
import { z } from 'zod'

const qs = z.object({
  min: z.coerce.number().optional(),
  max: z.coerce.number().optional(),
  length: z.coerce.number().optional(),
  source: z.enum(['device','weather']).optional(),
  lat: z.coerce.number().optional(),
  lon: z.coerce.number().optional(),
  bias: z.coerce.number().optional()
})

async function getWeatherSeed(lat = 51.5072, lon = -0.1276){
  try{
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const r = await fetch(url)
    const j = await r.json()
    if(j && j.current_weather){
      const w = j.current_weather
      return `${w.temperature}:${w.windspeed}:${w.winddirection}:${w.time}`
    }
  }catch(e){
    // fallthrough
  }
  return `${Date.now()}`
}

function applyBias(u:number, bias=0){
  // bias in [-0.99,0.99] -> transform uniform u in [0,1]
  const b = Math.max(-0.99, Math.min(0.99, bias||0))
  if(b === 0) return u
  if(b > 0) return Math.pow(u, 1 - b)
  return 1 - Math.pow(1 - u, 1 + b)
}

function hashToU(hash:string, idx=0){
  // take 8 hex chars per idx
  const start = (idx*8) % (hash.length - 8)
  const slice = hash.slice(start, start+8)
  const val = parseInt(slice,16)
  return (val >>> 0) / 0xffffffff
}

export async function GET(req: Request){
  const url = new URL(req.url)
  const parsed = qs.safeParse(Object.fromEntries(url.searchParams.entries()))
  const min = parsed.success && parsed.data.min !== undefined ? parsed.data.min : 0
  const max = parsed.success && parsed.data.max !== undefined ? parsed.data.max : 2**31-1
  const length = parsed.success && parsed.data.length ? Math.max(1, parsed.data.length) : 1
  const source = parsed.success && parsed.data.source ? parsed.data.source : 'device'
  const lat = parsed.success && parsed.data.lat ? parsed.data.lat : undefined
  const lon = parsed.success && parsed.data.lon ? parsed.data.lon : undefined
  const bias = parsed.success && parsed.data.bias ? parsed.data.bias : 0

  let seed = `${Date.now()}`
  if(source === 'weather'){
    seed = await getWeatherSeed(lat ?? 51.5072, lon ?? -0.1276)
  }
  const baseHash = sha256Hex(seed + ':' + Math.random())

  const results:number[] = []
  for(let i=0;i<length;i++){
    const u = hashToU(baseHash, i)
    const ub = applyBias(u, bias)
    const val = Math.floor(min + ub * (max - min + 1))
    results.push(val)
  }

  const entropy = Math.round((Math.random()*10000))/100
  const hash = sha256Hex(baseHash + ':' + Date.now())
  const payload: any = {random: length===1? results[0] : results, entropyEstimate: entropy, hash, timestamp: Date.now(), source}
  if(source === 'weather') payload.seed = seed
  return NextResponse.json(payload)
}
