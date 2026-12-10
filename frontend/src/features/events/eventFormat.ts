export const formatEventDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const formatEventWhen = (date: string, startTime: string, endTime: string) =>
  `${formatEventDate(date)} · ${startTime}–${endTime}`
