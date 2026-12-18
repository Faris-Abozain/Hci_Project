import { useEffect } from 'react';

const BASE_TITLE = 'Campus Flow';

/** Keeps document.title in sync with the current page. */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE_TITLE}` : `${BASE_TITLE} – Student Productivity Platform`;
  }, [title]);
}
