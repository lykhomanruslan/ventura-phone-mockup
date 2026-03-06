import { useCallback, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Download, ExternalLink, Minus, Plus, ShieldAlert } from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
  src: string;
  containerWidth?: number;
}

const SCALE_STEP = 0.15;
const MIN_SCALE = 0.5;
const MAX_SCALE = 2.5;

export default function PdfViewer({ src, containerWidth = 320 }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [loadError, setLoadError] = useState(false);
  const observerRefs = useRef<Map<number, IntersectionObserverEntry>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);

  const onDocumentLoadSuccess = useCallback(({ numPages: n }: { numPages: number }) => {
    setNumPages(n);
    setCurrentPage(1);
    setLoadError(false);
  }, []);

  const onDocumentLoadError = useCallback(() => {
    setLoadError(true);
  }, []);

  const handlePageInView = useCallback(
    (pageNum: number) => (node: HTMLDivElement | null) => {
      if (!node) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            observerRefs.current.set(pageNum, entry);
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

  /* ── Error / blocked fallback ── */
  const errorFallback = (
    <div className="deck-pdf-error">
      <ShieldAlert size={28} className="deck-pdf-error-icon" />
      <p className="deck-pdf-error-title">Unable to display the deck</p>
      <p className="deck-pdf-error-desc">
        Your browser or an extension may be blocking the PDF.
        Try disabling ad/tracker blockers for this site.
      </p>
      <div className="deck-pdf-error-actions">
        <a className="deck-pdf-error-btn" href={src} target="_blank" rel="noreferrer">
          <ExternalLink size={14} /> Open in new tab
        </a>
        <a className="deck-pdf-error-btn" href={src} download>
          <Download size={14} /> Download PDF
        </a>
      </div>
      <a className="deck-pdf-error-link" href={src} target="_blank" rel="noreferrer">
        {src}
      </a>
    </div>
  );

  if (loadError) {
    return <div className="deck-pdf-root">{errorFallback}</div>;
  }

  return (
    <div className="deck-pdf-root">
      {numPages && (
        <div className="deck-pdf-indicator">
          {currentPage} / {numPages}
        </div>
      )}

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

      <div className="deck-pdf-scroll" ref={scrollRef}>
        <Document
          file={src}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={<div className="deck-pdf-loading">Loading deck…</div>}
          error={errorFallback}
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
