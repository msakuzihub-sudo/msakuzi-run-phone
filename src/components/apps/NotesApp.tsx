import { useMemo, useState } from 'react';
import { ArrowLeft, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { NoteItem } from '../../types/emulator';

interface Props {
  dark: boolean;
  notes: NoteItem[];
  onChange: (notes: NoteItem[]) => void;
}

export function NotesApp({ dark, notes, onChange }: Props) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-[#FAF9F6] text-slate-900';
  const card = dark ? 'bg-[#18202B] border-slate-800' : 'bg-white border-slate-200/80';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const activeNote = notes.find((n) => n.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, query]);

  const createNote = () => {
    const id = `note-${Date.now()}`;
    const newNote: NoteItem = {
      id,
      title: 'New note',
      body: '',
      updatedAt: `Today, ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`,
      pinned: false,
      tag: 'Work',
    };
    onChange([newNote, ...notes]);
    setSelectedId(id);
  };

  const updateActive = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    const nowLabel = `Today, ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    onChange(notes.map((n) => (n.id === activeNote.id ? { ...n, ...patch, updatedAt: nowLabel } : n)));
  };

  const deleteNote = (id: string) => {
    onChange(notes.filter((n) => n.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  if (activeNote) {
    return (
      <div className={`h-full flex flex-col p-4 ${surface}`}>
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => setSelectedId(null)}
            className={`w-10 h-10 -ml-2 rounded-full flex items-center justify-center ${dark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={() => updateActive({ pinned: !activeNote.pinned })}
              className={`w-9 h-9 rounded-full flex items-center justify-center ${
                activeNote.pinned ? 'text-amber-600 bg-amber-500/15' : muted
              }`}
              aria-label="Pin"
            >
              <Pin className="w-4 h-4" />
            </button>
            <button
              onClick={() => deleteNote(activeNote.id)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/10"
              aria-label="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <input
          value={activeNote.title}
          onChange={(e) => updateActive({ title: e.target.value })}
          placeholder="Title"
          className="text-lg font-semibold bg-transparent outline-none mb-2"
        />

        <div className={`flex items-center gap-2 text-xs mb-3 ${muted}`}>
          <select
            value={activeNote.tag}
            onChange={(e) => updateActive({ tag: e.target.value })}
            className={`bg-transparent font-medium outline-none cursor-pointer ${dark ? 'text-amber-400' : 'text-amber-700'}`}
          >
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Ideas">Ideas</option>
          </select>
          <span aria-hidden="true">·</span>
          <span>{activeNote.updatedAt}</span>
        </div>

        <textarea
          value={activeNote.body}
          onChange={(e) => updateActive({ body: e.target.value })}
          placeholder="Start typing here..."
          className="flex-1 w-full bg-transparent text-sm leading-relaxed outline-none resize-none phone-scroll"
        />
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col p-4 relative ${surface}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-lg font-semibold leading-tight">Notes</h2>
          <p className={`text-xs ${muted}`}>{notes.length} notes</p>
        </div>
        <button
          onClick={createNote}
          className="w-10 h-10 rounded-full bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center transition-transform active:scale-95"
          aria-label="Add note"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border mb-3 ${card}`}>
        <Search className={`w-4 h-4 shrink-0 ${muted}`} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes..."
          className="w-full text-sm bg-transparent outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto phone-scroll space-y-2.5 pb-4">
        {filtered.length === 0 ? (
          <div className={`text-center text-xs py-12 ${muted}`}>No matching notes found.</div>
        ) : (
          filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => setSelectedId(n.id)}
              className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${card} ${
                dark ? 'hover:bg-[#1E2937]' : 'hover:bg-amber-50/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold truncate">{n.title || 'Untitled'}</span>
                {n.pinned && <Pin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />}
              </div>
              <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${muted}`}>
                {n.body || 'Empty note...'}
              </p>
              <div className={`text-[11px] mt-2 ${muted}`}>
                {n.tag} · {n.updatedAt}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
