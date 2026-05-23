import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number, currency: string = '₹'): string {
  if (value >= 10000000) return `${currency}${(value / 10000000).toFixed(2)}Cr`
  if (value >= 100000) return `${currency}${(value / 100000).toFixed(2)}L`
  if (value >= 1000) return `${currency}${(value / 1000).toFixed(2)}K`
  return `${currency}${value.toFixed(2)}`
}

export function formatNumber(value: number): string {
  if (value >= 10000000) return `${(value / 10000000).toFixed(2)}Cr`
  if (value >= 100000) return `${(value / 100000).toFixed(2)}L`
  if (value >= 1000) return `${(value / 1000).toFixed(2)}K`
  return value.toFixed(2)
}

export function formatPercent(value: number, decimals: number = 2): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

export function getChangeColor(value: number): string {
  if (value > 0) return 'text-emerald-400'
  if (value < 0) return 'text-red-400'
  return 'text-slate-400'
}

export function generateSparkline(trend: 'up' | 'down' | 'mixed', points: number = 20): number[] {
  const data: number[] = [50]
  for (let i = 1; i < points; i++) {
    const bias = trend === 'up' ? 1.5 : trend === 'down' ? -1.5 : 0
    const change = (Math.random() - 0.5) * 8 + bias
    data.push(Math.max(10, Math.min(90, data[i - 1] + change)))
  }
  return data
}

export function sparklinePath(data: number[], width: number = 100, height: number = 40): string {
  if (data.length === 0) return ''
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * height
    return `${x},${y}`
  })
  return `M ${points.join(' L ')}`
}
