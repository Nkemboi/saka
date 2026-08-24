// Deterministic 32-bit FNV-1a hash — used for stable pseudo-randomness
// (pin jitter, gallery rotation, logo palettes) so the prototype renders
// identically on every load.
export function strHash(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

// 0..1 stable random for a key
export function unitRand(key) {
  return strHash(key) / 0xffffffff
}

export function pick(arr, key) {
  return arr[strHash(key) % arr.length]
}
