'use client';

import { BookOpen } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Document } from '../types';

interface StudyGuideBuilderProps {
  documents: Document[];
  /** Builds the guide: what to call it, and every document ID it is made from. */
  onBuild: (name: string, documentIds: string[]) => void;
  /** True while an answer or guide is being written, or the document list is loading. */
  disabled: boolean;
}

interface Choice {
  path: string;
  label: string;
  documentIds: string[];
}

const ALL_DOCUMENTS = '';

/** Every folder that holds documents (subfolders included), and all documents first. */
function choicesFor(documents: Document[]): Choice[] {
  const byFolder = new Map<string, string[]>();
  for (const doc of documents) {
    const parts = doc.filename.split('/');
    for (let i = 1; i < parts.length; i++) {
      const path = parts.slice(0, i).join('/');
      byFolder.set(path, [...(byFolder.get(path) ?? []), doc.id]);
    }
  }
  const folders = [...byFolder.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, documentIds]) => ({
      path,
      label: `${path} (${documentIds.length})`,
      documentIds,
    }));
  const everything: Choice = {
    path: ALL_DOCUMENTS,
    label: `All my documents (${documents.length})`,
    documentIds: documents.map((d) => d.id),
  };
  return documents.length > 0 ? [everything, ...folders] : [];
}

export default function StudyGuideBuilder({ documents, onBuild, disabled }: StudyGuideBuilderProps) {
  const choices = useMemo(() => choicesFor(documents), [documents]);
  const [picked, setPicked] = useState(ALL_DOCUMENTS);
  // A folder that was deleted or renamed falls back to the first choice.
  const choice = choices.find((c) => c.path === picked) ?? choices[0];

  return (
    <section className="p-4 border-b border-slate-200/80" aria-labelledby="study-guide-builder">
      <div className="rounded-xl border border-columbia-200 bg-columbia-50 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-columbia-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <h2 id="study-guide-builder" className="font-semibold text-slate-800">
            Study Guide Builder
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed mb-3">
          One click turns a folder into a structured study guide: key terms, frameworks, formulas
          and likely discussion questions.
        </p>

        {choice ? (
          <>
            <label htmlFor="study-guide-folder" className="block text-xs font-medium text-slate-700 mb-1">
              Choose a folder
            </label>
            <select
              id="study-guide-folder"
              value={choice.path}
              onChange={(e) => setPicked(e.target.value)}
              disabled={disabled}
              className="w-full mb-3 px-3 py-2 text-sm text-slate-800 bg-white border border-columbia-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-columbia-500 disabled:opacity-60"
            >
              {choices.map((c) => (
                <option key={c.path} value={c.path}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => onBuild(choice.path || 'All my documents', choice.documentIds)}
              disabled={disabled}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-white bg-columbia-600 rounded-lg shadow-sm hover:bg-columbia-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <BookOpen className="w-4 h-4" />
              Build study guide
            </button>
          </>
        ) : (
          <p className="text-xs text-slate-500 italic">
            Upload some documents, then choose a folder here.
          </p>
        )}
      </div>
    </section>
  );
}
