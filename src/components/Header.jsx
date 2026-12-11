function Header() {
  return (
    <header className="bg-[#101d38] text-white shadow-[0_4px_18px_rgba(16,29,56,0.16)]">
      <div className="mx-auto flex h-[72px] max-w-[1450px] items-center justify-between px-4 sm:px-7 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white shadow-lg shadow-blue-600/30">
            F
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight">FileSure</h1>
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-blue-200">
              Corporate intelligence
            </p>
          </div>
        </div>

        <nav aria-label="Main navigation" className="hidden h-full items-center gap-8 text-sm font-medium text-slate-300 md:flex">
          <a href="#top" className="flex h-full items-center border-b-2 border-blue-400 font-semibold text-white">
            CIN Checker
          </a>
          <a href="#results" className="transition hover:text-white">
            Results
          </a>
          <a href="#about" className="transition hover:text-white">
            About
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold">Workspace</p>
            <p className="mt-0.5 text-[10px] text-slate-400">India region</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-400/30 bg-blue-500/20 text-xs font-bold text-blue-100">
            IN
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
