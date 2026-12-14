import type { Metadata } from 'next'
import { PageMissing } from '@/components/Lost'

export const metadata: Metadata = { title: 'Page not found · TraceNaira' }

export default function NotFound() {
  return <PageMissing />
}
