import { z } from 'zod'

const tokenPairSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  token_type: z.literal('bearer'),
})

export type TokenPair = z.infer<typeof tokenPairSchema>

let tokenPair: TokenPair | null = null

export function parseTokenPair(value: unknown): TokenPair {
  return tokenPairSchema.parse(value)
}

export function setTokenPair(value: TokenPair) {
  tokenPair = value
}

export function getAccessToken() {
  return tokenPair?.access_token ?? null
}

export function getRefreshToken() {
  return tokenPair?.refresh_token ?? null
}

export function clearTokenPair() {
  tokenPair = null
}
