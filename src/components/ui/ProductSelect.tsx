import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Search, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

interface ProductGroup {
  label: string;
  products: { id: string; name: string }[];
}

interface ProductSelectProps {
  value: string;
  groups: ProductGroup[];
  onChange: (id: string) => void;
  placeholder?: string;
}

const ProductSelect: React.FC<ProductSelectProps> = ({ value, groups, onChange, placeholder = "Kies product..." }) => {
  const { theme, isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  const selectedName = groups
    .flatMap((g) => g.products)
    .find((p) => p.id === value)?.name;

  // Position dropdown below trigger
  const updatePos = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownHeight = 340; // max-height 300 + search 40
    const fitsBelow = rect.bottom + dropdownHeight < window.innerHeight;
    setPos({
      top: fitsBelow ? rect.bottom + 4 : rect.top - dropdownHeight - 4,
      left: rect.left,
      width: Math.max(rect.width, 300),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, updatePos]);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Focus search on open
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const [highlightIdx, setHighlightIdx] = useState(-1);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const allProducts = groups.flatMap((g) => g.products).filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); setHighlightIdx((i) => Math.min(Math.max(i, -1) + 1, allProducts.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setHighlightIdx((i) => Math.max(Math.min(i, allProducts.length) - 1, 0)); }
      if (e.key === "Enter") {
        e.preventDefault();
        setHighlightIdx((currentIdx) => {
          if (currentIdx >= 0 && currentIdx < allProducts.length) {
            onChange(allProducts[currentIdx].id);
            setOpen(false);
            setSearch("");
          }
          return currentIdx;
        });
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, search, groups, highlightIdx, onChange]);

  // Reset highlight when search changes
  useEffect(() => { setHighlightIdx(-1); }, [search]);

  const filtered = groups
    .map((g) => ({
      ...g,
      products: g.products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((g) => g.products.length > 0);

  const dropdown = open ? createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] rounded-xl overflow-hidden"
      style={{
        top: pos.top,
        left: pos.left,
        width: pos.width,
        background: isDark ? "rgba(16,24,36,0.98)" : "rgba(255,255,255,0.98)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: `1px solid ${isDark ? "rgba(140,165,200,0.12)" : "rgba(100,125,160,0.15)"}`,
        boxShadow: isDark
          ? "0 12px 40px rgba(0,4,15,0.6), 0 4px 12px rgba(0,0,0,0.3)"
          : "0 12px 40px rgba(20,40,70,0.15), 0 4px 12px rgba(0,0,0,0.06)",
        animation: "fadeIn 0.2s cubic-bezier(0.16,1,0.3,1) both",
      }}
    >
      {/* Search */}
      <div className="flex items-center gap-2 px-3 py-2.5" style={{ borderBottom: `1px solid ${isDark ? "rgba(140,165,200,0.08)" : "rgba(100,125,160,0.08)"}` }}>
        <Search size={12} style={{ color: theme.textFaint }} />
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Zoek product..."
          className="flex-1 bg-transparent outline-none text-xs"
          style={{ color: theme.text }}
        />
        {search && (
          <button onClick={() => setSearch("")} className="p-0.5 rounded hover:scale-110 transition-transform">
            <X size={10} style={{ color: theme.textFaint }} />
          </button>
        )}
      </div>

      {/* Options */}
      <div className="overflow-y-auto py-1" style={{ maxHeight: 300, scrollbarWidth: "thin" }}>
        {filtered.length === 0 && (
          <div className="px-3 py-5 text-center text-[11px]" style={{ color: theme.textFaint }}>
            Geen producten gevonden
          </div>
        )}
        {(() => {
          let flatIdx = -1;
          return filtered.map((g) => (
          <div key={g.label}>
            <div className="px-3 pt-2.5 pb-1">
              <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>
                {g.label}
              </span>
            </div>
            {g.products.map((p) => {
              flatIdx++;
              const idx = flatIdx;
              const isSelected = p.id === value;
              const isHighlighted = idx === highlightIdx;
              return (
                <button
                  key={p.id}
                  onClick={() => { onChange(p.id); setOpen(false); setSearch(""); }}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  className="w-full text-left px-3 py-1.5 text-[12px] transition-colors duration-150 flex items-center gap-2"
                  style={{
                    color: isSelected ? "#4A7FBF" : theme.text,
                    fontWeight: isSelected ? 600 : 400,
                    background: isHighlighted
                      ? isDark ? "rgba(74,127,191,0.12)" : "rgba(74,127,191,0.08)"
                      : isSelected
                      ? isDark ? "rgba(74,127,191,0.08)" : "rgba(74,127,191,0.04)"
                      : "transparent",
                  }}
                >
                  {isSelected && <span className="w-1 h-1 rounded-full shrink-0" style={{ background: "#4A7FBF" }} />}
                  {p.name}
                </button>
              );
            })}
          </div>
        ));
        })()}
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => { setOpen(!open); setSearch(""); }}
        className="w-full flex items-center justify-between gap-2 py-1 text-left transition-all duration-300"
        style={{ color: value ? theme.text : theme.textFaint }}
      >
        <span className="text-[13px] font-medium truncate">
          {selectedName || placeholder}
        </span>
        <ChevronDown
          size={12}
          className="shrink-0 transition-transform duration-300"
          style={{ color: theme.textFaint, transform: open ? "rotate(180deg)" : "none" }}
        />
      </button>
      {dropdown}
    </>
  );
};

export default ProductSelect;
