import type { Suggestion } from '@/components/engie/types';

export interface DashboardDocument {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplySuggestionOptions = {
  selection?: { start: number; end: number } | null;
};

export const applySuggestionLogic = (
  currentText: string,
  suggestionToApply: Suggestion,
  setText: (newText: string) => void,
  setSuggestions: (updater: (currentSuggestions: Suggestion[]) => Suggestion[]) => void,
  activeDocument: DashboardDocument | null,
  debouncedUpdateDocument: (docId: string, data: { content?: string }) => void,
  options: ApplySuggestionOptions = {}
) => {
  console.log("Original text:", currentText);
  console.log("Suggestion to apply (original):", suggestionToApply.original);
  console.log("Suggestion to apply (suggestion):", suggestionToApply.suggestion);

  if (suggestionToApply.original === "") {
    console.error("Error: suggestionToApply.original is empty. Skipping replacement.");
    return currentText;
  }

  const applyReplacementAtIndex = (index: number) => {
    return (
      currentText.slice(0, index) +
      suggestionToApply.suggestion +
      currentText.slice(index + suggestionToApply.original.length)
    );
  };

  const selection = options.selection;
  let newText = currentText;

  if (selection && selection.start >= 0 && selection.end > selection.start) {
    const selectedText = currentText.slice(selection.start, selection.end);
    if (selectedText === suggestionToApply.original) {
      newText = applyReplacementAtIndex(selection.start);
    }
  }

  if (newText === currentText) {
    const matchIndex = currentText.indexOf(suggestionToApply.original);
    if (matchIndex !== -1) {
      newText = applyReplacementAtIndex(matchIndex);
    }
  }

  console.log("New text after replacement:", newText);

  setText(newText);
  if (newText !== currentText) {
    setSuggestions(() => []);
  }
  if (activeDocument && newText !== currentText) {
    debouncedUpdateDocument(activeDocument.id, { content: newText });
  }
  return newText;
};
