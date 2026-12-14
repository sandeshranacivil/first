/** Minimal line-art illustrations drawn in the accent colour — no stock photography. */

export function ChimneyIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={`text-accent ${className}`} fill="none" aria-hidden="true">
      {/* wind */}
      {[46, 78, 110, 142].map((y, i) => (
        <path key={y} d={`M8 ${y} H70`} stroke="currentColor" strokeOpacity={0.35} strokeWidth="1.2"
          strokeDasharray="6 8" className="animate-drift" style={{ animationDelay: `${i * -0.5}s` }} />
      ))}
      <path d="M58 70 l8 8 -8 8" stroke="currentColor" strokeOpacity={0.5} strokeWidth="1.2" />
      {/* chimney */}
      <g className="animate-sway">
        <path d="M108 178 L114 34 H130 L136 178 Z" stroke="currentColor" strokeWidth="1.5" fill="rgb(var(--surface))" />
        {[60, 90, 120, 150].map((y) => <path key={y} d={`M${113 + (y - 34) * 0.0} ${y} H${131}`} stroke="currentColor" strokeOpacity={0.25} />)}
        <path d="M112 34 H132" stroke="currentColor" strokeWidth="2" />
      </g>
      {/* shed vortices */}
      {[[160, 62, 1], [182, 96, -1], [204, 66, 1], [222, 100, -1]].map(([x, y, s], i) => (
        <path key={i}
          d={`M${x} ${y} m-9 0 a9 9 0 1 ${s > 0 ? 1 : 0} 18 0 a6 6 0 1 ${s > 0 ? 1 : 0} -12 0 a3 3 0 1 ${s > 0 ? 1 : 0} 6 0`}
          stroke="currentColor" strokeOpacity={0.55 - i * 0.1} strokeWidth="1.2" />
      ))}
      {/* ground */}
      <path d="M70 178 H178" stroke="currentColor" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${74 + i * 9} 178 l-6 8`} stroke="currentColor" strokeOpacity={0.35} />
      ))}
      {/* response arrow */}
      <path d="M104 26 H140" stroke="currentColor" strokeOpacity={0.45} />
      <path d="M104 26 l4 -3 M104 26 l4 3 M140 26 l-4 -3 M140 26 l-4 3" stroke="currentColor" strokeOpacity={0.45} />
    </svg>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full text-accent" fill="none" aria-hidden="true">
      {children}
    </svg>
  );
}

const thumbs: Record<string, () => React.ReactElement> = {
  cfd: () => (
    <Frame>
      {[-50, -30, -14, 14, 30, 50].map((o) => (
        <path key={o} d={`M0 ${90 + o} C 90 ${90 + o}, 100 ${90 + o * (Math.abs(o) < 20 ? 2.6 : 1.5)}, 140 ${90 + o * (Math.abs(o) < 20 ? 2.6 : 1.5)} S 220 ${90 + o + 10 * Math.sign(o)}, 320 ${90 + o}`}
          stroke="currentColor" strokeOpacity={0.45} strokeWidth="1.2" />
      ))}
      <circle cx="120" cy="90" r="20" stroke="currentColor" strokeWidth="1.6" fill="rgb(var(--surface))" />
      {[[180, 76], [215, 104], [250, 76], [285, 104]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={9 - i} stroke="currentColor" strokeOpacity={0.6 - i * 0.1} />
      ))}
    </Frame>
  ),
  structural: () => (
    <Frame>
      <path d="M40 130 H280" stroke="currentColor" strokeWidth="1.6" />
      <path d="M40 70 H280" stroke="currentColor" strokeWidth="1.6" />
      {Array.from({ length: 6 }, (_, i) => {
        const x = 40 + i * 48;
        return <g key={i}>
          <path d={`M${x} 70 V130`} stroke="currentColor" strokeOpacity={0.55} />
          {i < 5 && <path d={`M${x} ${i % 2 ? 70 : 130} L${x + 48} ${i % 2 ? 130 : 70}`} stroke="currentColor" strokeOpacity={0.55} />}
        </g>;
      })}
      <path d="M40 130 l-10 14 h20 z M280 130 l-10 14 h20 z" stroke="currentColor" />
      {[88, 136, 184, 232].map((x) => <path key={x} d={`M${x} 40 V62 m-4 -6 l4 6 4 -6`} stroke="currentColor" strokeOpacity={0.45} />)}
    </Frame>
  ),
  rcc: () => (
    <Frame>
      {[50, 120, 190].map((x) => <rect key={x} x={x} y="40" width="10" height="110" stroke="currentColor" strokeOpacity={0.6} />)}
      {[40, 95].map((y) => <rect key={y} x="50" y={y} width="150" height="10" stroke="currentColor" strokeOpacity={0.6} />)}
      <rect x="226" y="52" width="64" height="84" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="234" y="60" width="48" height="68" stroke="currentColor" strokeOpacity={0.4} strokeDasharray="3 3" />
      {[[240, 66], [276, 66], [240, 122], [276, 122], [258, 122]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="currentColor" fillOpacity={0.7} />)}
      <path d="M30 150 H210" stroke="currentColor" strokeWidth="1.6" />
    </Frame>
  ),
  civil: () => (
    <Frame>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={170 + i * 4} cy={92 - i * 2} rx={130 - i * 20} ry={62 - i * 10}
          stroke="currentColor" strokeOpacity={0.2 + i * 0.1} transform={`rotate(${-8 + i * 3} 170 90)`} />
      ))}
      <path d="M10 160 C 80 120, 120 150, 200 110 S 290 60, 320 70" stroke="currentColor" strokeWidth="1.8" strokeDasharray="10 6" />
    </Frame>
  ),
  research: () => (
    <Frame>
      <path d="M40 30 V150 H290" stroke="currentColor" strokeWidth="1.4" />
      <path d={Array.from({ length: 120 }, (_, i) => {
        const x = 40 + i * 2.1; const y = 90 - 50 * Math.exp(-i / 55) * Math.sin(i / 4.2);
        return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ')} stroke="currentColor" strokeWidth="1.6" />
      <path d={Array.from({ length: 120 }, (_, i) => `${i ? 'L' : 'M'}${(40 + i * 2.1).toFixed(1)} ${(90 - 50 * Math.exp(-i / 55)).toFixed(1)}`).join(' ')}
        stroke="currentColor" strokeOpacity={0.3} strokeDasharray="4 4" />
      {[60, 90, 120].map((y) => <path key={y} d={`M36 ${y} H44`} stroke="currentColor" strokeOpacity={0.5} />)}
    </Frame>
  ),
};

export function categoryKey(category: string) {
  const c = category.toLowerCase();
  if (c.includes('cfd') || c.includes('simulation') || c.includes('fluid')) return 'cfd';
  if (c.includes('rcc') || c.includes('concrete')) return 'rcc';
  if (c.includes('structur')) return 'structural';
  if (c.includes('research')) return 'research';
  return 'civil';
}

export function ProjectThumb({ category, src, alt }: { category: string; src?: string; alt: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />;
  const Art = thumbs[categoryKey(category)];
  return <div className="grid-faint h-full w-full bg-sunken p-4"><Art /></div>;
}
