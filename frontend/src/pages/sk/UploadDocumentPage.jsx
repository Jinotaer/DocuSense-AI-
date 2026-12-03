import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/common/StatusIndicators'
import { PageHeader } from '@/components/common/PageHeader'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'xls', 'xlsx']
const STEPS = ['Uploaded', 'Text Extracted', 'Classified', 'Awaiting Verification']

export function UploadDocumentPage() {
  const { user } = useAuth()
  const { documents, addDocument } = useAppData()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [activeStep, setActiveStep] = useState(0)
  const [error, setError] = useState('')
  const [processingFile, setProcessingFile] = useState(null)
  const [isScannedPdf, setIsScannedPdf] = useState(true)
  const [completedDoc, setCompletedDoc] = useState(null)

  const mySubmissions = user?.barangay
    ? documents.filter((d) => d.barangay === user.barangay)
    : documents.slice(0, 5)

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

    setTimeout(() => setActiveStep(2), 450)
    setTimeout(() => setActiveStep(3), 900)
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
    }, 1350)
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
    <div className="space-y-6">
      <PageHeader
        title="Upload Document"
        description="Submit PDF, DOCX, or Excel files for automated classification and LYDO review."
        actions={
          <Button variant="outline" onClick={() => navigate('/tracking')}>
            Track submissions
          </Button>
        }
      />

      {/* 4-Step Processing Stepper */}
      <Card>
        <CardContent className="p-5">
          <div className="grid gap-4 sm:grid-cols-4">
            {STEPS.map((label, idx) => {
              const stepNum = idx + 1
              const done = activeStep >= stepNum
              const current = activeStep === stepNum
              return (
                <div key={label} className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                      done
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground'
                    )}
                  >
                    {done && activeStep > stepNum ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      stepNum
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'truncate text-xs font-semibold',
                        current || done ? 'text-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {done ? 'Completed' : 'Waiting'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Dropzone */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Choose your document</CardTitle>
              <CardDescription>
                Accepted formats: PDF, DOCX, XLS, XLSX (up to 20 MB per file)
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => runSampleUpload('ABYIP_2027_Sample.pdf')}
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Try sample PDF</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-secondary/40 px-6 py-12 text-center transition-colors hover:border-primary/60"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-semibold text-foreground">
                {processingFile
                  ? `Processing ${processingFile}...`
                  : 'Drag and drop your file here'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                PDF, DOCX, XLS, or XLSX · Digital text extracted directly; Tesseract OCR applied to scanned PDFs
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.xls,.xlsx"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Button onClick={() => fileInputRef.current?.click()}>
                  <FileUp className="h-4 w-4" />
                  <span>Browse files</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => runSampleUpload('photo_scan.jpg')}
                >
                  Test invalid file
                </Button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={isScannedPdf}
                onChange={(e) => setIsScannedPdf(e.target.checked)}
                className="h-4 w-4 rounded accent-primary"
              />
              <span>Treat uploaded PDF as scanned (applies Tesseract OCR fallback)</span>
            </label>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {completedDoc && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                      Submitted & classified as {completedDoc.predictedCategory} (
                      {completedDoc.categoryConfidence}%)
                    </p>
                    <p className="text-xs text-emerald-700/90 dark:text-emerald-300">
                      Reference {completedDoc.id} is now awaiting LYDO Officer verification.
                    </p>
                  </div>
                </div>
                <Button size="sm" onClick={() => navigate('/tracking')}>
                  Track status
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Guidelines & OCR Info */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Submission guide</CardTitle>
            <CardDescription>How DocuSense AI processes your file</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                title: 'Supported document types',
                desc: 'ABP, ABYIP, CBYDP, Constitution & By-laws, List of Members, List of Officers, or Other.',
              },
              {
                title: 'No handwritten or phone photos',
                desc: 'Only digital DOCX/PDF/Excel files and clean scanned PDFs are accepted.',
              },
              {
                title: 'Human verification always required',
                desc: 'AI predictions are recommendations verified by the LYDO Officer before routing.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl bg-secondary/60 p-3.5">
                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}

            <div className="flex items-start gap-2.5 rounded-xl bg-accent p-3.5 text-accent-foreground">
              <ScanText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold">OCR applied for scanned PDFs</p>
                <p className="mt-0.5 text-[11px] opacity-85">
                  Tesseract OCR automatically extracts text when a PDF has no selectable text layer.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Submissions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent submissions</CardTitle>
          <CardDescription>Latest files uploaded to DocuSense AI</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead>Predicted category</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Destination</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mySubmissions.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <p className="font-medium">{doc.filename}</p>
                    <p className="text-xs text-muted-foreground">{doc.id}</p>
                  </TableCell>
                  <TableCell>{doc.verifiedCategory}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{doc.submittedAt}</TableCell>
                  <TableCell>
                    <StatusBadge status={doc.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {doc.routedOffices.length > 0
                      ? doc.routedOffices.join(', ')
                      : 'Pending LYDO review'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
