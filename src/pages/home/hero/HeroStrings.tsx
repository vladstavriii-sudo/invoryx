import { useEffect, useRef } from 'react';

const spacing = 7;
const reach = 95;

export function HeroStrings() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !hero || !context) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let strings: { bend: number; speed: number; y: number }[] = [];

    function draw() {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      context.beginPath();
      for (const [index, string] of strings.entries()) {
        const x = index * spacing + .5;
        context.moveTo(x, 0);
        context.quadraticCurveTo(x + string.bend, string.y, x, height);
      }
      context.stroke();
    }

    function tick() {
      frame = 0;
      let moving = false;
      for (const [index, string] of strings.entries()) {
        const distance = pointer ? index * spacing - pointer.x : reach;
        const influence = Math.max(0, 1 - Math.abs(distance) / reach);
        const target = distance * influence * influence * 1.65;
        if (pointer && influence > 0) string.y += (pointer.y - string.y) * .16;
        string.speed = (string.speed + (target - string.bend) * .11) * .78;
        string.bend += string.speed;
        moving ||= Math.abs(target - string.bend) + Math.abs(string.speed) > .035;
      }
      draw();
      if (moving) frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.strokeStyle = '#ffffff44';
      strings = Array.from({ length: Math.ceil(width * .76 / spacing) }, () => ({ bend: 0, speed: 0, y: height / 2 }));
      draw();
    }

    function move(event: PointerEvent) {
      if (!canvas || !motion.matches || event.pointerType !== 'mouse') return;
      if (event.target instanceof Element && event.target.closest('.hero-dial-sound-ring')) {
        release();
        return;
      }
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function release() {
      pointer = null;
      if (!frame) frame = requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    canvas.dataset.ready = 'true';
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', release);
    motion.addEventListener('change', release);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', release);
      motion.removeEventListener('change', release);
      delete canvas.dataset.ready;
    };
  }, []);

  return <canvas className="hero-strings" ref={ref} aria-hidden="true" />;
}
