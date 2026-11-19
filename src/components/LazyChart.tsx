import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';

type ChartKind = 'line' | 'bar' | 'doughnut';
const ChartRenderer = lazy(() => import('./ChartRenderer'));

interface LazyChartProps {
  type: ChartKind;
  data: any;
  options?: any;
}

/** Keeps Chart.js out of the initial route bundle until a chart is near view. */
export const LazyChart: React.FC<LazyChartProps> = ({ type, data, options }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: '180px' });

    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="h-full min-h-40 w-full">
      {shouldLoad ? (
        <Suspense fallback={<div className="grid h-full min-h-40 place-items-center text-xs text-slate-400">Loading chart…</div>}>
          <ChartRenderer type={type} data={data} options={options} />
        </Suspense>
      ) : (
        <div aria-label="Chart loads when visible" className="h-full min-h-40" />
      )}
    </div>
  );
};
