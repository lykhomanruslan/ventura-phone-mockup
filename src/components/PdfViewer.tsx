import { useCallback, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Minus, Plus } from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
  src: string;
  /** Available width for pages (pixels) */
  containerWidth?: number;
}

const SCALE_STEP = 0.15;
const MIN_SCALE = 0.5;
const MAX_SCALE = 2.5;

export default function PdfViewer({ src, containerWidth = 320 }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1);
  const observerRefs = useRef<Map<number, IntersectionObserverEntry>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);

  const onDocumentLoadSuccess = useCallback(({ numPages: n }: { numPages: number }) => {
    setNumPages(n);
    setCurrentPage(1);
  }, []);

  // Track which page is most visible
  const handlePageInView = useCallback(
    (pageNum: number) => (node: HTMLDivElement | null) => {
      if (!node) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            observerRefs.current.set(pageNum, entry);
            // Find the most-visible page
            let bestPage = 1;
            let bestRatio = 0;
            observerRefs.current.forEach((e, p) => {
              if (e.intersectionRatio > bestRatio) {
                bestRatio = e.intersectionRatio;
                bestPage = p;
              }
            });
            setCurrentPage(bestPage);
          });
        },
        { root: scrollRef.current, threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      observer.observe(node);
    },
    [],
  );

  const pageWidth = containerWidth * scale;

  return (
    <div className="deck-pdf-root">
      {/* Page indicator */}
      {numPages && (
        <div className="deck-pdf-indicator">
          {currentPage} / {numPages}
        </div>
      )}

      {/* Zoom controls */}
      <div className="deck-pdf-zoom">
        <button
          type="button"
          aria-label="Zoom out"
          className="deck-pdf-zoom-btn"
          onClick={() => setScale((s) => Math.max(MIN_SCALE, s - SCALE_STEP))}
          disabled={scale <= MIN_SCALE}
        >
          <Minus size={14} />
        </button>
        <span className="deck-pdf-zoom-label">{Math.round(scale * 100)}%</span>
        <button
          type="button"
          aria-label="Zoom in"
          className="deck-pdf-zoom-btn"
          onClick={() => setScale((s) => Math.min(MAX_SCALE, s + SCALE_STEP))}
          disabled={scale >= MAX_SCALE}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Scrollable pages */}
      <div className="deck-pdf-scroll" ref={scrollRef}>
        <Document
          file={src}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={<div className="deck-pdf-loading">Loading deck…</div>}
          error={<div className="deck-pdf-loading">Could not load PDF.</div>}
        >
          {numPages &&
            Array.from({ length: numPages }, (_, i) => (
              <div key={i} ref={handlePageInView(i + 1)} className="deck-pdf-page-wrap">
                <Page
                  pageNumber={i + 1}
                  width={pageWidth}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                />
              </div>
            ))}
        </Document>
      </div>
    </div>
  );
}
