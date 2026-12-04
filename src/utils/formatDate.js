const formatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

export const formatBlogDate = (value) => {
  if (value == null) return ''
  const d =
    typeof value === 'number'
      ? new Date(value)
      : value instanceof Date
        ? value
        : new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return formatter.format(d)
}

export const formatBlogDateShort = (value) => {
  if (value == null) return ''
  const d =
    typeof value === 'number'
      ? new Date(value)
      : value instanceof Date
        ? value
        : new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}
