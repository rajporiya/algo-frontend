import { createFileRoute } from '@tanstack/react-router'
import { ZerodhaCallbackPage } from '@/features/trading/ZerodhaCallbackPage'

export const Route = createFileRoute('/user/zerodha-callback')({
  component: ZerodhaCallbackPage,
})
