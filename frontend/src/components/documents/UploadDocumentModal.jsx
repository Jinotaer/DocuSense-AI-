import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  ScanText,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'xls', 'xlsx']
const STEPS = ['Uploaded', 'Text Extracted', 'Classified', 'Awaiting Verification']

export function UploadDocumentModal({ open, onClose, onUploaded }) {
  const { user } = useAuth()
  const { addDocument } = useAppData()
  const fileInputRef = useRef(null)

  const [activeStep, setActiveStep] = useState(0)
  const [error, setError] = useState('')
  const [processingFile, setProcessingFile] = useState(null)
  const [isScannedPdf, setIsScannedPdf] = useState(true)
  const [completedDoc, setCompletedDoc] = useState(null)

  const resetState = () => {
    setActiveStep(0)
    setError('')
    setProcessingFile(null)
    setCompletedDoc(null)
  }

  const handleClose = () => {
    resetState()
    onClose?.()
  }

  const processFile = (file) => {
    setError('')
    setCompletedDoc(null)

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      setError(
        `Unsupported file format (.${ext || 'unknown'}). Please upload a PDF, DOCX, or Excel (.xls/.xlsx) document.`
      )
      setActiveStep(0)
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('File exceeds the 20 MB maximum upload size.')
      return
    }

    setProcessingFile(file.name)
    setActiveStep(1)

    setTimeout(() => setActiveStep(2), 400)
    setTimeout(() => setActiveStep(3), 800)
    setTimeout(() => {
      const created = addDocument({
        filename: file.name,
        fileType: ext.toUpperCase(),
        fileSize: `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`,
        barangay: user?.barangay || 'Poblacion',
        submittedBy: user?.name || 'SK Chairperson',
        ocrApplied: ext === 'pdf' && isScannedPdf,
      })
      setActiveStep(4)
      setCompletedDoc(created)
      setProcessingFile(null)
      onUploaded?.(created)
    }, 1200)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const runSampleUpload = (sampleName) => {
    const mockFile = new File(['sample'], sampleName, { type: 'application/pdf' })
    processFile(mockFile)
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Upload document"
      description="Submit PDF, DOCX, or Excel files for automated classification and LYDO verification."
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {/* 4-Step Processing Stepper */}
        <div className="grid gap-3 rounded-xl border border-border bg-secondary/45 p-3.5 sm:grid-cols-4">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1
            const done = activeStep >= stepNum
            return (
              <div key={label} className="flex items-center gap-2.5">
                <div
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                    done
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border border-border text-muted-foreground'
                  )}
                >
                  {done && activeStep > stepNum ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    stepNum
                  )}
                </div>
                <span
                  className={cn(
                    'text-[11px] font-semibold leading-tight',
                    done ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {label}
                </span>
              </div>
            )
          })}
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-secondary/35 px-6 py-9 text-center transition-colors hover:border-primary/60"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-primary">
            <UploadCloud className="h-5.5 w-5.5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-foreground">
            {processingFile
              ? `Processing ${processingFile}...`
              : 'Drag and drop your file here'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            PDF, DOCX, XLS, or XLSX · Up to 20 MB per file
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.xls,.xlsx"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Button onClick={() => fileInputRef.current?.click()}>
              <FileUp className="h-4 w-4" />
              <span>Browse files</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => runSampleUpload('ABYIP_2027_Sample.pdf')}
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Try sample PDF</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => runSampleUpload('photo_scan.jpg')}
            >
              Test invalid file
            </Button>
          </div>
        </div>

        {/* OCR Option + Notice */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent/65 px-3.5 py-2.5 text-xs text-accent-foreground">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isScannedPdf}
              onChange={(e) => setIsScannedPdf(e.target.checked)}
              className="h-4 w-4 rounded accent-primary"
            />
            <span className="font-medium">Apply Tesseract OCR for scanned PDFs</span>
          </label>
          <span className="inline-flex items-center gap-1 text-[11px] opacity-85">
            <ScanText className="h-3.5 w-3.5 text-primary" />
            Digital files extract directly
          </span>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {completedDoc && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/40">
            <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                Submitted & classified as {completedDoc.predictedCategory} (
                {completedDoc.categoryConfidence}%)
              </p>
              <p className="text-xs text-emerald-700/90 dark:text-emerald-300">
                Reference {completedDoc.id} has been added to your submissions list and is
                awaiting LYDO Officer verification.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
          {completedDoc ? (
            <>
              <Button variant="outline" onClick={resetState}>
                Upload another
              </Button>
              <Button onClick={handleClose}>Done</Button>
            </>
          ) : (
            <Button variant="outline" onClick={handleClose}>
              Close
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
