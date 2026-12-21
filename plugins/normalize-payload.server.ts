function normalizeNullPrototypeObjects(
  value: unknown,
  path: string,
  seen = new WeakMap<object, unknown>()
): unknown {
  if (typeof value !== 'object' || value === null) {
    return value
  }

  const existing = seen.get(value)
  if (existing) {
    return existing
  }

  if (Array.isArray(value)) {
    seen.set(value, value)
    for (let index = 0; index < value.length; index += 1) {
      value[index] = normalizeNullPrototypeObjects(value[index], `${path}[${index}]`, seen)
    }
    return value
  }

  if (Object.getPrototypeOf(value) === null) {
    const normalized: Record<string, unknown> = {}
    seen.set(value, normalized)
    for (const key of Object.keys(value)) {
      normalized[key] = normalizeNullPrototypeObjects(
        (value as Record<string, unknown>)[key],
        `${path}.${key}`,
        seen
      )
    }
    return normalized
  }

  seen.set(value, value)
  for (const key of Object.keys(value)) {
    const record = value as Record<string, unknown>
    const current = record[key]
    const normalized = normalizeNullPrototypeObjects(current, `${path}.${key}`, seen)
    if (normalized !== current) {
      record[key] = normalized
    }
  }
  return value
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:rendered', ({ ssrContext }) => {
    if (!ssrContext) {
      return
    }
    const payload = ssrContext.payload
    if (payload) {
      ssrContext.payload = normalizeNullPrototypeObjects(payload, 'payload') as typeof payload
    }
  })
})
