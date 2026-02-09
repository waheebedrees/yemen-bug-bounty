import { ROLES, REPORT_STATUS, SEVERITY } from './constants'
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getRoleLabel = (role: string) => {
  const labels = {
    [ROLES.RESEARCHER]: 'باحث أمني',
    [ROLES.INSTITUTION]: 'مؤسسة',
    [ROLES.TRIAGE]: 'فريق التصنيف',
    [ROLES.ADMIN]: 'مدير النظام',
    [ROLES.FINANCE]: 'المراقب المالي',
    [ROLES.COMPLIANCE]: 'فريق الامتثال'
  }
  return labels[role as keyof typeof labels] || role
}

export const getStatusLabel = (status: string) => {
  const labels = {
    [REPORT_STATUS.SUBMITTED]: 'مقدم',
    [REPORT_STATUS.TRIAGE_IN_PROGRESS]: 'قيد التصنيف',
    [REPORT_STATUS.IN_REVIEW]: 'قيد المراجعة',
    [REPORT_STATUS.VALIDATED]: 'معتمد',
    [REPORT_STATUS.INVALID]: 'غير صالح',
    [REPORT_STATUS.DUPLICATE]: 'مكرر',
    [REPORT_STATUS.OUT_OF_SCOPE]: 'خارج النطاق',
    [REPORT_STATUS.RESOLVED]: 'تم الحل',
    [REPORT_STATUS.CLOSED]: 'مغلق'
  }
  return labels[status as keyof typeof labels] || status
}

export const getSeverityLabel = (severity: string) => {
  const labels = {
    [SEVERITY.CRITICAL]: 'حرج',
    [SEVERITY.HIGH]: 'عالي',
    [SEVERITY.MEDIUM]: 'متوسط',
    [SEVERITY.LOW]: 'منخفض',
    [SEVERITY.INFO]: 'معلومات'
  }
  return labels[severity as keyof typeof labels] || severity
}

export const getSeverityColor = (severity: string) => {
  const colors = {
    [SEVERITY.CRITICAL]: 'text-red-600 bg-red-50 border-red-200',
    [SEVERITY.HIGH]: 'text-orange-600 bg-orange-50 border-orange-200',
    [SEVERITY.MEDIUM]: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    [SEVERITY.LOW]: 'text-blue-600 bg-blue-50 border-blue-200',
    [SEVERITY.INFO]: 'text-gray-600 bg-gray-50 border-gray-200'
  }
  return colors[severity as keyof typeof colors] || colors[SEVERITY.INFO]
}

export const getStatusColor = (status: string) => {
  const colors = {
    [REPORT_STATUS.SUBMITTED]: 'text-blue-600 bg-blue-50 border-blue-200',
    [REPORT_STATUS.TRIAGE_IN_PROGRESS]: 'text-purple-600 bg-purple-50 border-purple-200',
    [REPORT_STATUS.IN_REVIEW]: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    [REPORT_STATUS.VALIDATED]: 'text-green-600 bg-green-50 border-green-200',
    [REPORT_STATUS.INVALID]: 'text-red-600 bg-red-50 border-red-200',
    [REPORT_STATUS.DUPLICATE]: 'text-gray-600 bg-gray-50 border-gray-200',
    [REPORT_STATUS.OUT_OF_SCOPE]: 'text-orange-600 bg-orange-50 border-orange-200',
    [REPORT_STATUS.RESOLVED]: 'text-green-600 bg-green-50 border-green-200',
    [REPORT_STATUS.CLOSED]: 'text-gray-600 bg-gray-50 border-gray-200'
  }
  return colors[status as keyof typeof colors] || colors[REPORT_STATUS.SUBMITTED]
}

export const formatCurrency = (amount: number, currency: string = 'SAR') => {
  return new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

export const formatDate = (date: Date | string) => {
  return new Intl.DateTimeFormat('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

export const formatRelativeTime = (date: Date | string) => {
  const now = new Date()
  const target = new Date(date)
  const diffMs = now.getTime() - target.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'الآن'
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`
  if (diffHours < 24) return `منذ ${diffHours} ساعة`
  if (diffDays < 30) return `منذ ${diffDays} يوم`
  
  return formatDate(date)
}