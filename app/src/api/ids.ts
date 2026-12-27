let seq = 1
export const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${seq++}`
