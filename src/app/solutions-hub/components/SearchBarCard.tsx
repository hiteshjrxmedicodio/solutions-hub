import { SearchBar } from "./SearchBar";

interface SearchBarCardProps {
  cols: number;
  rows: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export function SearchBarCard({ cols, rows, searchValue, onSearchChange }: SearchBarCardProps) {
  // Center the search bar: 100 columns total
  const startCol = Math.floor((100 - cols) / 2) + 1;

  return (
    <article
      id="search-bar-card"
      className="group relative flex flex-col items-center justify-center border border-zinc-600 bg-white p-10 transition-all duration-500 hover:bg-zinc-50"
      style={{
        gridColumn: `${startCol} / span ${cols}`,
        gridRow: `span ${rows}`,
        width: "100%",
        justifySelf: "center",
        height: "100%",
        minHeight: "100%",
        overflow: "visible",
        boxSizing: "border-box",
      }}
    >
      <div className="flex flex-col items-center gap-8 w-full max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 tracking-tight text-center">
          Solution Hub
        </h1>
        <div className="w-[94%]">
          <SearchBar value={searchValue} onChange={onSearchChange} />
        </div>
      </div>
    </article>
  );
}

