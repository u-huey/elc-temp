export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  if (typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches) return true;
  if (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) return true;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}
