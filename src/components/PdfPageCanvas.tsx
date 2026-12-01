import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfPageCanvasProps {
  pdfUrl: string;
  pageNumber?: number;
  alt?: string;
  className?: string;
  onNumPages?: (total: number) => void;
}

export function PdfPageCanvas({
  pdfUrl,
  pageNumber = 1,
  alt = 'PDF document preview',
  className = '',
  onNumPages,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onNumPagesRef = useRef(onNumPages);
  onNumPagesRef.current = onNumPages;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;
    const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });

    const loadAndRender = async () => {
      setLoading(true);
      setError(false);

      try {
        const pdf = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }

        onNumPagesRef.current?.(pdf.numPages);
        const safePage = Math.min(Math.max(1, pageNumber), pdf.numPages);
        const page = await pdf.getPage(safePage);
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }

        const canvas = canvasRef.current;
        if (!canvas) {
          void loadingTask.destroy();
          return;
        }

        const baseViewport = page.getViewport({ scale: 1 });
        const containerWidth = canvas.parentElement?.clientWidth || 640;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scale = Math.max(0.5, (containerWidth / baseViewport.width) * dpr);
        const viewport = page.getViewport({ scale });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          void loadingTask.destroy();
          return;
        }

        renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });
        await renderTask.promise;
        if (!cancelled) setLoading(false);
        void loadingTask.destroy();
      } catch (err) {
        if (!cancelled && (err as { name?: string })?.name !== 'RenderingCancelledException') {
          setError(true);
          setLoading(false);
        }
      }
    };

    void loadAndRender();

    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask.destroy();
    };
  }, [pdfUrl, pageNumber]);

  return (
    <div className={`relative w-full h-full flex items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="w-full h-full object-contain block"
      />
      {loading && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/50">
          <span className="text-[11px] font-mono text-[#6b21a8]">Rendering slide...</span>
        </div>
      )}
      {error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center">
          <span className="text-xs font-mono text-[#6b21a8]">Preview ready via PDF download</span>
        </div>
      )}
    </div>
  );
}
