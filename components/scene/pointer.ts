/** Where the pointer is on the page, read by the 3D box every frame (no React updates). */
export const pointer = { x: 0, y: 0, active: false };

/** Follows the mouse or pen (not touch). Calls `onMove` so the scene can draw a new frame. */
export function trackPointer(onMove: () => void): () => void {
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    onMove();
  };
  const leave = () => {
    pointer.active = false;
    onMove();
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  return () => {
    window.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
  };
}
