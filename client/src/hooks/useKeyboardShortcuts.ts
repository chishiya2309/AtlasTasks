import { useEffect } from 'react';

interface ShortcutHandlers {
  onNewTask: () => void;
  onFocusSearch: () => void;
  onEscape: () => void;
}

export function useKeyboardShortcuts({
  onNewTask,
  onFocusSearch,
  onEscape,
}: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (event.key === 'Escape') {
        onEscape();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onFocusSearch();
        return;
      }

      if (isTyping) return;

      if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        onNewTask();
      } else if (event.key === '/') {
        event.preventDefault();
        onFocusSearch();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNewTask, onFocusSearch, onEscape]);
}
