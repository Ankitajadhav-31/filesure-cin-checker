import { useState } from 'react'
import Header from './components/Header'
import { validateCIN } from './utils/cinValidator'
import { validateLLPIN } from './utils/llpinValidator'

function App() {
  const [input, setInput] = useState('')
  const [results, setResults] = useState([])
  const [hasValidated, setHasValidated] = useState(false)
  const [message, setMessage] = useState('')

  const entries = input.split('\n').filter(line => line.trim())

  const handleValidate = () => {
    const lines = input
      .split('\n')
      .map(item => item.trim())
      .filter(item => item !== '')

    if (lines.length === 0) {
      setMessage('Please enter at least one CIN or LLPIN.')
      setResults([])
      setHasValidated(false)
      return
    }

    if (lines.length > 500) {
      setMessage('Maximum limit is 500 entries at a time.')
      setResults([])
      setHasValidated(false)
      return
    }

    const seenNumbers = new Set()

    const validatedResults = lines.map((value, index) => {
      const normalized = value.trim().toUpperCase()
      let result

      if (seenNumbers.has(normalized)) {
        result = {
          valid: false,
          type: 'Duplicate',
          error: 'This identification number has already been entered.'
        }
      } else {
        seenNumbers.add(normalized)

        if (normalized.length === 21 || /^[LU][0-9]/.test(normalized)) {
          result = validateCIN(normalized)
        } else if (normalized.length === 8 || normalized.includes('-')) {
          result = validateLLPIN(normalized)
        } else {
          result = {
            valid: false,
            type: 'Unknown',
            error: 'Unrecognized format. Enter a CIN or LLPIN.'
          }
        }
      }

      return {
        ...result,
        original: value,
        rowNumber: index + 1
      }
    })

    setResults(validatedResults)
    setHasValidated(true)
    setMessage('')
  }

  const handleClear = () => {
    setInput('')
    setResults([])
    setHasValidated(false)
    setMessage('')
  }

  const handleLoadSample = () => {
    setInput('L17110MH1973PLC019786\nAAA-1234\nINVALID-CIN')
    setResults([])
    setHasValidated(false)
    setMessage('')
  }

  const handleExportCSV = () => {
    if (results.length === 0) {
      setMessage('Validate at least one entry before exporting results.')
      return
    }

    try {
      const rows = [
        ['Row', 'Identification Number', 'Type', 'Status', 'Details'],
        ...results.map(item => {
          const details = item.valid
            ? item.type === 'CIN'
              ? [
                  item.listingStatus,
                  item.state,
                  `Year: ${item.year}`,
                  item.companyType
                ].join('; ')
              : 'LLPIN format is correct.'
            : item.error

          const status = item.valid
            ? 'Valid format'
            : item.type === 'Duplicate'
              ? 'Duplicate'
              : 'Invalid'

          return [
            item.rowNumber,
            item.original,
            item.type,
            status,
            details
          ]
        })
      ]

      const csv = rows
        .map(row =>
          row
            .map(value => {
              const cell = String(value ?? '')
              const safeCell = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell
              return `"${safeCell.replaceAll('"', '""')}"`
            })
            .join(',')
        )
        .join('\r\n')
      const blob = new Blob(['\uFEFF', csv], {
        type: 'text/csv;charset=utf-8'
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'filesure-validation-results.csv'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      setMessage('')
    } catch (error) {
      console.error('CSV export failed:', error)
      setMessage('Could not export the CSV file. Please try again.')
    }
  }

  const total = results.length
  const validCount = results.filter(item => item.valid).length
  const invalidCount = total - validCount

  return (
    <div className="min-h-screen bg-[#f3f6fb]">
      <Header />

      <main id="top" className="mx-auto max-w-[1450px] px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
        <section className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Corporate intelligence
              <span className="text-slate-300">/</span>
              CIN validator
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#101d38] sm:text-4xl">
              CIN &amp; LLPIN Checker
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Verify corporate identifiers in seconds. Check formats in bulk
              and review structured details in one place.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm lg:self-auto">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-800">Private by design</p>
              <p className="mt-0.5 text-xs text-slate-500">Checks run in your browser</p>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(16,29,56,0.04)]">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8">
                    <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                    <path d="M14 3v5h5M9 13h6M9 17h6" />
                  </svg>
                </span>
                <h2 className="text-base font-bold text-[#101d38]">
                  Validate identifiers
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Add one CIN or LLPIN per line to get started.
              </p>
            </div>

            <span className="w-fit rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Bulk validation <span className="mx-1 text-blue-300">·</span> up to 500
            </span>
          </div>

          <div className="p-5 sm:p-7">
            <textarea
              aria-label="CIN or LLPIN numbers"
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder={`Example:
L17110MH1973PLC019786
AAA-1234`}
              className="min-h-44 w-full resize-y rounded-xl border border-slate-200 bg-[#fbfcfe] p-4 font-mono text-sm leading-7 text-slate-700 outline-none transition placeholder:font-sans placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-100 px-1.5 font-bold text-slate-700">
                  {entries.length}
                </span>
                {entries.length === 1 ? 'entry' : 'entries'} added
                <span className="text-slate-300">·</span>
                <span>Maximum 500 per check</span>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="rounded-lg px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Load Sample
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Clear All
                </button>

                <button
                  type="button"
                  onClick={handleValidate}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Validate Numbers <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {message && (
              <p role="alert" className="mt-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {message}
              </p>
            )}
          </div>
        </section>

        <section
          aria-label="Validation summary"
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <SummaryCard
            title="Total Numbers"
            value={total}
            accent="blue"
          />
          <SummaryCard
            title="Valid Numbers"
            value={validCount}
            accent="green"
          />
          <SummaryCard
            title="Invalid Numbers"
            value={invalidCount}
            accent="red"
          />
        </section>

        <section id="results" className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(16,29,56,0.04)]">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#101d38]">Validation results</h2>
                {hasValidated && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {total} {total === 1 ? 'record' : 'records'}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Review identifier status and structured details.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={results.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
              </svg>
              Export CSV
            </button>
          </div>

          {!hasValidated ? (
            <div className="px-5 py-14 text-center sm:py-16">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.7">
                  <path d="M8 4h8M8 8h8M8 12h5m-8 9h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2v3H7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2Z" />
                </svg>
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                Your results will appear here
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Add one or more identifiers above, then select Validate Numbers
                to see each format check and its details.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#f8fafd] text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-bold">#</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Identification number</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Type</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Status</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {results.map(item => (
                    <tr key={item.rowNumber} className="transition-colors hover:bg-[#f8fafd]">
                      <td className="px-5 py-4 text-xs font-medium text-slate-400">{String(item.rowNumber).padStart(2, '0')}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-[13px] font-semibold text-[#101d38]">
                        {item.original}
                      </td>
                      <td className="px-5 py-4 text-slate-600">{item.type}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            item.valid
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.type === 'Duplicate'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-red-50 text-red-700'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${item.valid ? 'bg-emerald-500' : item.type === 'Duplicate' ? 'bg-amber-500' : 'bg-red-500'}`} />
                          {item.valid
                            ? 'Valid format'
                            : item.type === 'Duplicate'
                              ? 'Duplicate'
                              : 'Invalid'}
                        </span>
                      </td>
                      <td className="min-w-64 px-5 py-4">
                        {item.valid ? (
                          <div className="space-y-1 text-slate-600">
                            {item.type === 'CIN' ? (
                              <>
                                <p>{item.listingStatus}</p>
                                <p>{item.state}</p>
                                <p>Year: {item.year}</p>
                                <p>{item.companyType}</p>
                              </>
                            ) : (
                              <p>LLPIN format is correct.</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-red-600">{item.error}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer id="about" className="mt-6 flex flex-col gap-2 border-t border-slate-200 px-1 pt-5 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>FileSure <span className="text-slate-300">·</span> Corporate identifier format checker</p>
          <p className="max-w-3xl sm:text-right">
            Format checks only. These results do not confirm registration or
            access live MCA records.
          </p>
        </footer>
      </main>
    </div>
  )
}

function SummaryCard({ title, value, accent }) {
  const styles = {
    blue: {
      icon: 'bg-blue-50 text-blue-600',
      value: 'text-[#101d38]',
      iconPath: <><path d="M5 5h14v14H5z" /><path d="M8 9h8M8 12h8M8 15h5" /></>
    },
    green: {
      icon: 'bg-emerald-50 text-emerald-600',
      value: 'text-emerald-700',
      iconPath: <><path d="m5 12 4 4L19 6" /><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" /></>
    },
    red: {
      icon: 'bg-rose-50 text-rose-600',
      value: 'text-rose-600',
      iconPath: <><path d="m8 8 8 8m0-8-8 8" /><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" /></>
    }
  }[accent]

  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-[0_6px_20px_rgba(16,29,56,0.03)]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        <h3 className={`mt-2 text-3xl font-bold tracking-tight ${styles.value}`}>{value}</h3>
      </div>
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.icon}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {styles.iconPath}
        </svg>
      </span>
    </div>
  )
}

export default App
