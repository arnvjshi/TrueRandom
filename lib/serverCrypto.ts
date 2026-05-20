import crypto from 'crypto'

export function randomInt(min = 0, max = 2**31 -1){
  return crypto.randomInt(min, max+1)
}

export function sha256Hex(input: string | Buffer){
  return crypto.createHash('sha256').update(input).digest('hex')
}
