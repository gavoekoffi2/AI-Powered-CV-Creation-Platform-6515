import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Dimensions d'une page A4 à 96 dpi.
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

/**
 * Rendu d'un document au format A4 réel, mis à l'échelle pour l'écran.
 *
 * L'aperçu précédent utilisait la technique du `padding-bottom: 141.42%` avec un
 * contenu en `position: absolute` dans un conteneur `overflow-hidden` : dès que
 * le CV dépassait une page — c'est-à-dire dès qu'il avait deux expériences —
 * la fin du document était purement et simplement coupée, sans indication.
 *
 * Ici, le document est rendu à sa taille réelle puis réduit par transformation
 * CSS. Rien n'est tronqué, l'aperçu correspond au PDF imprimé, et à
 * l'impression la transformation est neutralisée (voir `index.css`).
 */
const A4Page = ({ children, className = '' }) => {
  const containerRef = useRef(null);
  const contentRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return undefined;

    const update = () => {
      const available = container.clientWidth;
      setScale(available > 0 ? Math.min(1, available / A4_WIDTH) : 1);
      setContentHeight(Math.max(A4_HEIGHT, content.scrollHeight));
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(container);
    observer.observe(content);
    return () => observer.disconnect();
  }, [children]);

  useEffect(() => {
    // Après l'ouverture de la boîte d'impression, la fenêtre peut avoir changé
    // de taille : on force un recalcul au retour.
    const onAfterPrint = () => window.dispatchEvent(new Event('resize'));
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  return (
    <div ref={containerRef} className={`a4-container w-full ${className}`}>
      <div className="a4-spacer" style={{ height: contentHeight * scale }}>
        <div
          ref={contentRef}
          className="a4-page flex origin-top-left flex-col bg-white shadow-2xl"
          style={{
            width: A4_WIDTH,
            minHeight: A4_HEIGHT,
            transform: `scale(${scale})`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default A4Page;
