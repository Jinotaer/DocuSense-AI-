import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  UploadCloud,
} from 'lucide-react'
import {
  downloadYouthExcelTemplate,
  parseYouthExcelFile,
} from '@/utils/youthExcel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function YouthExcelImportModal({ open, onClose, barangay, onImport }) {
  const fileInputRef = useRef(null)
  const [fileName, setFileName] = useState('')
  const [validRows, setValidRows] = useState([])
  const [invalidRows, setInvalidRows] = useState([])
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')

  const reset = () => {
    setFileName('')
    setValidRows([])
    setInvalidRows([])
    setConsent(false)
    setError('')
  }

  const handleClose = () => {
    reset()
    onClose?.()
  }

  const handleFile = async (file) => {
    setError('')
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      setError('Please upload an Excel (.xlsx, .xls) or .csv file.')
      return
    }

    try {
      const { valid, invalid } = await parseYouthExcelFile(file, barangay)
      setFileName(file.name)
      setValidRows(valid)
      setInvalidRows(invalid)
      if (valid.length === 0 && invalid.length === 0) {
        setError('The uploaded spreadsheet has no data rows.')
      }
    } catch {
      setError('Could not read the Excel file. Please use the provided YDIS template.')
    }
  }

  const handleConfirmImport = () => {
    if (validRows.length === 0) return
    if (!consent) {
      setError('Please confirm Data Privacy Act (RA 10173) consent before importing.')
      return
    }
    onImport?.(validRows)
    handleClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Import youth records from Excel"
      description={`Bulk upload youth aged 15–30 for Barangay ${barangay}.`}
      className="max-w-3xl max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Template Download Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/50 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <FileSpreadsheet className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-foreground">
                Need the official Excel format?
              </p>
              <p className="text-[11px] text-muted-foreground">
                Download the template with sample rows and valid NYC classification choices.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => downloadYouthExcelTemplate(barangay)}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download template (.xlsx)</span>
          </Button>
        </div>

        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const f = e.dataTransfer.files?.[0]
            if (f) handleFile(f)
          }}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-secondary/30 px-6 py-8 text-center transition-colors hover:border-primary/60"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-primary">
            <UploadCloud className="h-5.5 w-5.5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-foreground">
            {fileName ? `Loaded: ${fileName}` : 'Drag and drop your Excel file here'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Supports .xlsx, .xls, and .csv · Age 15–30 validated automatically
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFile(f)
              e.target.value = ''
            }}
            className="hidden"
          />
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            Browse Excel file
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Parsed Preview */}
        {(validRows.length > 0 || invalidRows.length > 0) && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {validRows.length} valid row(s) ready
              </Badge>
              {invalidRows.length > 0 && (
                <Badge variant="danger">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {invalidRows.length} skipped (validation errors)
                </Badge>
              )}
            </div>

            {validRows.length > 0 && (
              <div className="max-h-52 overflow-auto rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Full name</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Sex</TableHead>
                      <TableHead>Education</TableHead>
                      <TableHead>NYC classification</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validRows.slice(0, 10).map((r, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{r.fullName}</TableCell>
                        <TableCell className="tabular-nums">{r.age}</TableCell>
                        <TableCell className="text-xs">{r.sex}</TableCell>
                        <TableCell className="text-xs">{r.education}</TableCell>
                        <TableCell>
                          <Badge variant="default">{r.classification}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {invalidRows.length > 0 && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
                <p className="font-semibold">Skipped rows:</p>
                <ul className="mt-1 list-disc pl-4 space-y-0.5">
                  {invalidRows.slice(0, 5).map((inv) => (
                    <li key={inv.rowNum}>
                      Row {inv.rowNum} ({inv.fullName}): {inv.errors.join(', ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-border bg-secondary/45 p-3.5">
              <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked)
                    setError('')
                  }}
                  className="mt-0.5 h-4 w-4 rounded accent-primary"
                />
                <span>
                  <strong className="text-foreground">
                    Data Privacy Act (RA 10173):
                  </strong>{' '}
                  I confirm informed consent was obtained for all youth profiles in this
                  spreadsheet for Barangay {barangay}.
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            disabled={validRows.length === 0}
            onClick={handleConfirmImport}
          >
            Import {validRows.length > 0 ? `${validRows.length} record(s)` : 'records'}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
