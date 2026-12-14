export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF6F0] flex flex-col">
      <div className="h-20 bg-[#0E0B0C] border-b border-[#C9A24B]/20" />
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8 animate-pulse">
        <div className="h-10 w-64 bg-[#E9E0D3] rounded-lg" />
        <div className="h-5 w-96 max-w-full bg-[#EFE7DB] rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 bg-[#EFE7DB] rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
