export function formatDate(value, options = {}) {
  if (!value) {
    return "N/A"
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options
  }).format(new Date(value))
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value || 0)
}

export function sentenceCase(value = "") {
  if (!value) {
    return ""
  }

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}
