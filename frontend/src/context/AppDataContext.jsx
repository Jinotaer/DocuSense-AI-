import { createContext, useContext, useState } from 'react'
import { CABANGLASAN_BARANGAYS, CONFIDENCE_THRESHOLD } from '@/constants/domain'

const INITIAL_BARANGAYS = CABANGLASAN_BARANGAYS.map((name, idx) => ({
  id: `brgy-${String(idx + 1).padStart(2, '0')}`,
  name,
  status: 'Active',
  createdAt: '01 Nov 2026',
}))

const INITIAL_OFFICES = [
  {
    id: 'off-1',
    name: 'LGU Planning Office',
    description: 'Municipal development plan consolidation & youth statistics',
    active: true,
  },
  {
    id: 'off-2',
    name: "Mayor's Office",
    description: 'Executive coordination and endorsement',
    active: true,
  },
  {
    id: 'off-3',
    name: 'Budget Office',
    description: 'SK Annual Budget Plan (ABP) appropriations evaluation',
    active: true,
  },
  {
    id: 'off-4',
    name: 'Accounting Office',
    description: 'Financial compliance and disbursement verification',
    active: true,
  },
  {
    id: 'off-5',
    name: 'MSWDO',
    description: 'Youth welfare and social development coordination',
    active: true,
  },
]

const INITIAL_USERS = [
  {
    id: 'usr-lydo-01',
    name: 'Ralf G. Rapirap',
    username: 'lydo',
    email: 'lydo@cabanglasan.gov.ph',
    role: 'LYDO Officer',
    office: 'LYDO · Cabanglasan',
    barangay: null,
    status: 'Active',
    createdAt: '01 Nov 2026',
  },
  {
    id: 'usr-sk-01',
    name: 'SK Chairperson · Poblacion',
    username: 'sk.poblacion',
    email: 'sk.poblacion@cabanglasan.gov.ph',
    role: 'SK Chairperson',
    office: 'Barangay Poblacion',
    barangay: 'Poblacion',
    status: 'Active',
    createdAt: '02 Nov 2026',
  },
  {
    id: 'usr-plan-01',
    name: 'Planning Office Staff',
    username: 'planning',
    email: 'planning@cabanglasan.gov.ph',
    role: 'LGU Planning Office',
    office: 'LGU Planning Office',
    barangay: null,
    status: 'Active',
    createdAt: '02 Nov 2026',
  },
  {
    id: 'usr-sk-02',
    name: 'SK Chairperson · Iba',
    username: 'sk.iba',
    email: 'sk.iba@cabanglasan.gov.ph',
    role: 'SK Chairperson',
    office: 'Barangay Iba',
    barangay: 'Iba',
    status: 'Inactive',
    createdAt: '05 Nov 2026',
  },
  {
    id: 'usr-sk-pending-01',
    name: 'Maria Clara Demo',
    username: 'sk.dalacutan',
    email: 'sk.dalacutan@cabanglasan.gov.ph',
    contactNumber: '0900 000 0305',
    role: 'SK Chairperson',
    office: 'Barangay Dalacutan',
    barangay: 'Dalacutan',
    status: 'Pending Approval',
    createdAt: '02 Dec 2026',
  },
]

const INITIAL_DOCUMENTS = [
  {
    id: 'DOC-2026-0148',
    filename: 'ABYIP_2027_Poblacion.pdf',
    fileType: 'PDF',
    fileSize: '2.4 MB',
    ocrApplied: true,
    barangay: 'Poblacion',
    submittedBy: 'SK Chairperson · Poblacion',
    submittedAt: '14 Nov 2026, 09:12 AM',
    predictedCategory: 'ABYIP',
    categoryConfidence: 94,
    predictedUrgency: 'High',
    urgencyConfidence: 88,
    verifiedCategory: 'ABYIP',
    verifiedUrgency: 'High',
    status: 'Pending Verification',
    routedOffices: [],
    receivedByOffices: [],
    remarks: '',
    extractedText:
      'REPUBLIC OF THE PHILIPPINES\nMUNICIPALITY OF CABANGLASAN, BUKIDNON\nSANGGUNIANG KABATAAN — BARANGAY POBLACION\n\nANNUAL BARANGAY YOUTH INVESTMENT PROGRAM (ABYIP)\nCalendar Year 2027\n\nPriority PPAs:\n01. Education and Digital Skills Development — PHP 120,000.00\n02. Youth Participation & Leadership Summit — PHP 85,000.00\n03. Health, Wellness, and Sports Program — PHP 95,000.00\n\nSubmitted for technical review and endorsement to LGU Planning Office before deadline.',
    timeline: [
      { step: 'Submitted', time: '09:12 AM', actor: 'SK · Poblacion', done: true },
      { step: 'Pending Verification', time: '09:13 AM', actor: 'AI Classification', done: true },
      { step: 'Verified', time: 'Pending', actor: 'LYDO Officer', done: false },
      { step: 'Routed', time: 'Pending', actor: 'Selected offices', done: false },
      { step: 'Received', time: 'Awaiting receipt', actor: 'Receiving offices', done: false },
    ],
  },
  {
    id: 'DOC-2026-0146',
    filename: 'SK_Budget_Notes_Canangaan.xlsx',
    fileType: 'XLSX',
    fileSize: '640 KB',
    ocrApplied: false,
    barangay: 'Canangaan',
    submittedBy: 'SK Chairperson · Canangaan',
    submittedAt: '14 Nov 2026, 08:42 AM',
    predictedCategory: 'ABP',
    categoryConfidence: 54,
    predictedUrgency: 'High',
    urgencyConfidence: 68,
    verifiedCategory: 'ABP',
    verifiedUrgency: 'High',
    status: 'Pending Verification',
    routedOffices: [],
    receivedByOffices: [],
    remarks: '',
    extractedText:
      'Barangay Canangaan SK Draft Working Sheet\nMixed notes: youth training expenses, partial honorarium breakdown, tentative activity dates for Q1–Q2, unsigned attachment.\nTotal estimated allocation: PHP 210,000.00 (subject to council approval).',
    timeline: [
      { step: 'Submitted', time: '08:42 AM', actor: 'SK · Canangaan', done: true },
      { step: 'Pending Verification', time: '08:43 AM', actor: 'Flagged (<75% conf.)', done: true },
      { step: 'Verified', time: 'Pending', actor: 'LYDO Officer', done: false },
      { step: 'Routed', time: 'Pending', actor: 'Selected offices', done: false },
      { step: 'Received', time: 'Awaiting receipt', actor: 'Receiving offices', done: false },
    ],
  },
  {
    id: 'DOC-2026-0150',
    filename: 'Youth_Org_Officers_Imbatug.pdf',
    fileType: 'PDF',
    fileSize: '1.1 MB',
    ocrApplied: true,
    barangay: 'Imbatug',
    submittedBy: 'SK Chairperson · Imbatug',
    submittedAt: '14 Nov 2026, 08:10 AM',
    predictedCategory: 'List of Officers',
    categoryConfidence: 91,
    predictedUrgency: 'Low',
    urgencyConfidence: 84,
    verifiedCategory: 'List of Officers',
    verifiedUrgency: 'Low',
    status: 'Pending Verification',
    routedOffices: [],
    receivedByOffices: [],
    remarks: '',
    extractedText:
      'IMBATUG YOUTH LEADERS ASSOCIATION\nOfficial List of Elected Officers (2026–2027)\nPresident: Jordan Sample\nVice President: Casey Demo\nSecretary: Taylor Sample\nTreasurer: Morgan Demo',
    timeline: [
      { step: 'Submitted', time: '08:10 AM', actor: 'SK · Imbatug', done: true },
      { step: 'Pending Verification', time: '08:11 AM', actor: 'AI Classification', done: true },
      { step: 'Verified', time: 'Pending', actor: 'LYDO Officer', done: false },
      { step: 'Routed', time: 'Pending', actor: 'Selected offices', done: false },
      { step: 'Received', time: 'Awaiting receipt', actor: 'Receiving offices', done: false },
    ],
  },
  {
    id: 'DOC-2026-0151',
    filename: 'Constitution_ByLaws_Iba_Youth.docx',
    fileType: 'DOCX',
    fileSize: '420 KB',
    ocrApplied: false,
    barangay: 'Iba',
    submittedBy: 'SK Chairperson · Iba',
    submittedAt: '13 Nov 2026, 04:18 PM',
    predictedCategory: 'Constitution and By-laws',
    categoryConfidence: 89,
    predictedUrgency: 'Medium',
    urgencyConfidence: 79,
    verifiedCategory: 'Constitution and By-laws',
    verifiedUrgency: 'Medium',
    status: 'Pending Verification',
    routedOffices: [],
    receivedByOffices: [],
    remarks: '',
    extractedText:
      'CONSTITUTION AND BY-LAWS OF IBA YOUTH DEVELOPMENT ALLIANCE\nArticle I — Name and Domicile\nArticle II — Declaration of Principles and Objectives\nArticle III — Membership and Qualification of Youth Aged 15–30',
    timeline: [
      { step: 'Submitted', time: '04:18 PM', actor: 'SK · Iba', done: true },
      { step: 'Pending Verification', time: '04:19 PM', actor: 'AI Classification', done: true },
      { step: 'Verified', time: 'Pending', actor: 'LYDO Officer', done: false },
      { step: 'Routed', time: 'Pending', actor: 'Selected offices', done: false },
      { step: 'Received', time: 'Awaiting receipt', actor: 'Receiving offices', done: false },
    ],
  },
  {
    id: 'DOC-2026-0143',
    filename: 'CBYDP_2027_2029_Capinonan.pdf',
    fileType: 'PDF',
    fileSize: '3.8 MB',
    ocrApplied: false,
    barangay: 'Capinonan',
    submittedBy: 'SK Chairperson · Capinonan',
    submittedAt: '13 Nov 2026, 10:20 AM',
    predictedCategory: 'CBYDP',
    categoryConfidence: 96,
    predictedUrgency: 'High',
    urgencyConfidence: 92,
    verifiedCategory: 'CBYDP',
    verifiedUrgency: 'High',
    status: 'Routed',
    routedOffices: ['LGU Planning Office', "Mayor's Office"],
    receivedByOffices: [],
    remarks: 'For municipal youth development consolidation and endorsement.',
    extractedText:
      'COMPREHENSIVE BARANGAY YOUTH DEVELOPMENT PLAN (CBYDP) 2027–2029\nBarangay Capinonan, Cabanglasan, Bukidnon\nAligned with Philippine Youth Development Plan (PYDP) centers of participation.',
    timeline: [
      { step: 'Submitted', time: '10:20 AM', actor: 'SK · Capinonan', done: true },
      { step: 'Pending Verification', time: '10:21 AM', actor: 'AI Classification', done: true },
      { step: 'Verified', time: '10:26 AM', actor: 'LYDO Officer', done: true },
      { step: 'Routed', time: '10:30 AM', actor: 'LGU Planning, Mayor', done: true },
      { step: 'Received', time: 'Awaiting receipt', actor: 'Receiving offices', done: false },
    ],
  },
  {
    id: 'DOC-2026-0141',
    filename: 'ABP_2027_Mauswagon.xlsx',
    fileType: 'XLSX',
    fileSize: '890 KB',
    ocrApplied: false,
    barangay: 'Mauswagon',
    submittedBy: 'SK Chairperson · Mauswagon',
    submittedAt: '12 Nov 2026, 02:15 PM',
    predictedCategory: 'ABP',
    categoryConfidence: 93,
    predictedUrgency: 'Medium',
    urgencyConfidence: 85,
    verifiedCategory: 'ABP',
    verifiedUrgency: 'Medium',
    status: 'Received',
    routedOffices: ['LGU Planning Office', 'Budget Office'],
    receivedByOffices: ['LGU Planning Office'],
    remarks: 'Verified SK Annual Budget Plan for FY 2027.',
    extractedText:
      'ANNUAL BUDGET PLAN (ABP) FY 2027 — SANGGUNIANG KABATAAN BARANGAY MAUSWAGON\n10% SK Fund Appropriation Schedule and Program Breakdown.',
    timeline: [
      { step: 'Submitted', time: '02:15 PM', actor: 'SK · Mauswagon', done: true },
      { step: 'Pending Verification', time: '02:16 PM', actor: 'AI Classification', done: true },
      { step: 'Verified', time: '02:40 PM', actor: 'LYDO Officer', done: true },
      { step: 'Routed', time: '02:45 PM', actor: 'Planning, Budget', done: true },
      { step: 'Received', time: '03:05 PM', actor: 'LGU Planning Office', done: true },
    ],
  },
]

const INITIAL_AUDIT = [
  {
    entryNo: '0001',
    documentId: 'DOC-2026-0141',
    action: 'Submitted',
    user: 'SK · Mauswagon',
    timestamp: '12 Nov 2026 · 02:15:04',
    prevHash: '00000000...0000',
    currHash: '7c9a31e2...f180',
  },
  {
    entryNo: '0002',
    documentId: 'DOC-2026-0141',
    action: 'Verified',
    user: 'LYDO Officer',
    timestamp: '12 Nov 2026 · 02:40:17',
    prevHash: '7c9a31e2...f180',
    currHash: '98bd40a1...6de2',
  },
  {
    entryNo: '0003',
    documentId: 'DOC-2026-0141',
    action: 'Routed',
    user: 'LYDO Officer',
    timestamp: '12 Nov 2026 · 02:45:11',
    prevHash: '98bd40a1...6de2',
    currHash: 'b52fe73c...a0d9',
  },
  {
    entryNo: '0004',
    documentId: 'DOC-2026-0143',
    action: 'Submitted',
    user: 'SK · Capinonan',
    timestamp: '13 Nov 2026 · 10:20:32',
    prevHash: 'b52fe73c...a0d9',
    currHash: '0a68c9fd...92b4',
  },
  {
    entryNo: '0005',
    documentId: 'DOC-2026-0143',
    action: 'Routed',
    user: 'LYDO Officer',
    timestamp: '13 Nov 2026 · 10:30:46',
    prevHash: '0a68c9fd...92b4',
    currHash: '4e08f1a6...7d35',
  },
  {
    entryNo: '0006',
    documentId: 'DOC-2026-0148',
    action: 'Submitted',
    user: 'SK · Poblacion',
    timestamp: '14 Nov 2026 · 09:12:08',
    prevHash: '4e08f1a6...7d35',
    currHash: 'ed716c82...0a4f',
  },
]

const INITIAL_YOUTH = [
  {
    id: 'YD-2026-2486',
    fullName: 'Jamie Sample',
    birthdate: '2006-05-18',
    age: 20,
    sex: 'Female',
    civilStatus: 'Single',
    barangay: 'Poblacion',
    contactNumber: '0900 000 0101',
    email: 'jamie.sample@example.test',
    education: 'College Level',
    employment: 'Student',
    skills: ['Digital literacy', 'Event organizing'],
    interests: ['Community service', 'Technology'],
    classification: 'In-School Youth',
    registeredAt: '14 Nov 2026',
  },
  {
    id: 'YD-2026-2485',
    fullName: 'Riley Demo',
    birthdate: '2004-09-12',
    age: 22,
    sex: 'Male',
    civilStatus: 'Single',
    barangay: 'Poblacion',
    contactNumber: '0900 000 0102',
    email: 'riley.demo@example.test',
    education: 'Senior High School',
    employment: 'Unemployed',
    skills: ['Agriculture', 'First aid'],
    interests: ['Sports', 'Environment'],
    classification: 'Out-of-School Youth',
    registeredAt: '13 Nov 2026',
  },
  {
    id: 'YD-2026-2484',
    fullName: 'Alex Sample',
    birthdate: '2001-02-04',
    age: 25,
    sex: 'Male',
    civilStatus: 'Single',
    barangay: 'Iba',
    contactNumber: '0900 000 0103',
    email: 'alex.sample@example.test',
    education: 'College Graduate',
    employment: 'Employed',
    skills: ['Leadership', 'Public speaking'],
    interests: ['Entrepreneurship'],
    classification: 'Working Youth',
    registeredAt: '12 Nov 2026',
  },
  {
    id: 'YD-2026-2483',
    fullName: 'Sam Illustrative',
    birthdate: '2008-11-20',
    age: 18,
    sex: 'Female',
    civilStatus: 'Single',
    barangay: 'Capinonan',
    contactNumber: '0900 000 0104',
    email: 'sam.demo@example.test',
    education: 'Senior High School',
    employment: 'Student',
    skills: ['Graphic design'],
    interests: ['Arts & culture'],
    classification: 'Indigenous Peoples Youth',
    registeredAt: '11 Nov 2026',
  },
]

function shortFakeHash(seed) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0')
  const tail = ((h * 31) >>> 0).toString(16).padStart(4, '0').slice(0, 4)
  return `${hex}...${tail}`
}

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS)
  const [auditLedger, setAuditLedger] = useState(INITIAL_AUDIT)
  const [youthRecords, setYouthRecords] = useState(INITIAL_YOUTH)
  const [offices, setOffices] = useState(INITIAL_OFFICES)
  const [barangays, setBarangays] = useState(INITIAL_BARANGAYS)
  const [users, setUsers] = useState(INITIAL_USERS)

  const appendAudit = (documentId, action, actor) => {
    setAuditLedger((prev) => {
      const last = prev[prev.length - 1]
      const entryNo = String(prev.length + 1).padStart(4, '0')
      const now = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
      const timestamp = `02 Dec 2026 · ${now}`
      const prevHash = last ? last.currHash : '00000000...0000'
      const currHash = shortFakeHash(`${entryNo}|${documentId}|${action}|${actor}|${prevHash}`)
      return [...prev, { entryNo, documentId, action, user: actor, timestamp, prevHash, currHash }]
    })
  }

  const addDocument = ({ filename, fileType, fileSize, barangay, submittedBy, ocrApplied }) => {
    const id = `DOC-2026-${String(152 + documents.length).padStart(4, '0')}`
    const lower = filename.toLowerCase()
    let predictedCategory = 'Other'
    let categoryConfidence = 62
    if (lower.includes('abyip')) {
      predictedCategory = 'ABYIP'
      categoryConfidence = 92
    } else if (lower.includes('cbydp')) {
      predictedCategory = 'CBYDP'
      categoryConfidence = 95
    } else if (lower.includes('abp') || lower.includes('budget')) {
      predictedCategory = 'ABP'
      categoryConfidence = 89
    } else if (lower.includes('constitution') || lower.includes('bylaw')) {
      predictedCategory = 'Constitution and By-laws'
      categoryConfidence = 91
    } else if (lower.includes('member')) {
      predictedCategory = 'List of Members'
      categoryConfidence = 88
    } else if (lower.includes('officer')) {
      predictedCategory = 'List of Officers'
      categoryConfidence = 90
    }

    const predictedUrgency = categoryConfidence < CONFIDENCE_THRESHOLD ? 'High' : 'Medium'
    const urgencyConfidence = 82

    const newDoc = {
      id,
      filename,
      fileType,
      fileSize,
      ocrApplied: !!ocrApplied,
      barangay: barangay || 'Poblacion',
      submittedBy: submittedBy || 'SK Chairperson',
      submittedAt: 'Just now',
      predictedCategory,
      categoryConfidence,
      predictedUrgency,
      urgencyConfidence,
      verifiedCategory: predictedCategory,
      verifiedUrgency: predictedUrgency,
      status: 'Pending Verification',
      routedOffices: [],
      receivedByOffices: [],
      remarks: '',
      extractedText: `Extracted text from ${filename} (${ocrApplied ? 'Tesseract OCR applied' : 'Direct digital extraction'}).\nSubmitted by ${submittedBy || 'SK Chairperson'} · Barangay ${barangay || 'Poblacion'}.\nPredicted as ${predictedCategory} (${categoryConfidence}% confidence).`,
      timeline: [
        { step: 'Submitted', time: 'Just now', actor: submittedBy || 'SK Chairperson', done: true },
        { step: 'Pending Verification', time: 'Just now', actor: 'AI Classification', done: true },
        { step: 'Verified', time: 'Pending', actor: 'LYDO Officer', done: false },
        { step: 'Routed', time: 'Pending', actor: 'Selected offices', done: false },
        { step: 'Received', time: 'Awaiting receipt', actor: 'Receiving offices', done: false },
      ],
    }

    setDocuments((prev) => [newDoc, ...prev])
    appendAudit(id, 'Submitted', submittedBy || 'SK Chairperson')
    return newDoc
  }

  const verifyDocument = (docId, { category, urgency, flaggedAsOther = false }, actor = 'LYDO Officer') => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc
        const changed =
          doc.predictedCategory !== category || doc.predictedUrgency !== urgency
        const nextStatus = flaggedAsOther ? 'Flagged (Other)' : 'Verified'
        appendAudit(docId, changed || flaggedAsOther ? 'Corrected' : 'Verified', actor)
        return {
          ...doc,
          verifiedCategory: flaggedAsOther ? 'Other' : category,
          verifiedUrgency: urgency,
          status: nextStatus,
          timeline: doc.timeline.map((t) =>
            t.step === 'Verified'
              ? { ...t, time: 'Just now', actor, done: !flaggedAsOther }
              : t
          ),
        }
      })
    )
  }

  const routeDocument = (docId, selectedOffices, remarks, actor = 'LYDO Officer') => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc
        return {
          ...doc,
          status: 'Routed',
          routedOffices: selectedOffices,
          remarks,
          timeline: doc.timeline.map((t) => {
            if (t.step === 'Verified') return { ...t, done: true, actor }
            if (t.step === 'Routed') {
              return { ...t, time: 'Just now', actor: selectedOffices.join(', '), done: true }
            }
            return t
          }),
        }
      })
    )
    appendAudit(docId, 'Routed', actor)
  }

  const acknowledgeReceipt = (docId, officeName = 'LGU Planning Office') => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc
        const nextReceived = Array.from(new Set([...doc.receivedByOffices, officeName]))
        return {
          ...doc,
          status: 'Received',
          receivedByOffices: nextReceived,
          timeline: doc.timeline.map((t) =>
            t.step === 'Received'
              ? { ...t, time: 'Just now', actor: officeName, done: true }
              : t
          ),
        }
      })
    )
    appendAudit(docId, 'Received', officeName)
  }

  const addYouthRecord = (record) => {
    const id = `YD-2026-${2487 + youthRecords.length}`
    const created = { ...record, id, registeredAt: 'Just now' }
    setYouthRecords((prev) => [created, ...prev])
    return created
  }

  const addYouthRecordsBulk = (records) => {
    const startNum = 2487 + youthRecords.length
    const created = records.map((rec, idx) => ({
      ...rec,
      id: `YD-2026-${startNum + idx}`,
      registeredAt: 'Imported via Excel',
    }))
    setYouthRecords((prev) => [...created, ...prev])
    return created
  }

  const updateYouthRecord = (id, updates) => {
    setYouthRecords((prev) => prev.map((y) => (y.id === id ? { ...y, ...updates } : y)))
  }

  const addUser = (userObj) => {
    setUsers((prev) => [
      {
        ...userObj,
        id: `usr-${Date.now()}`,
        status: 'Active',
        createdAt: 'Just now',
      },
      ...prev,
    ])
  }

  const registerSkAccount = ({ fullName, username, email, contactNumber, barangay }) => {
    const exists = users.some(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    )
    if (exists) {
      return { ok: false, error: 'That username is already taken. Please choose another.' }
    }
    const created = {
      id: `usr-sk-${Date.now()}`,
      name: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      contactNumber: contactNumber.trim(),
      role: 'SK Chairperson',
      office: `Barangay ${barangay}`,
      barangay,
      status: 'Pending Approval',
      createdAt: 'Just now',
    }
    setUsers((prev) => [created, ...prev])
    return { ok: true, user: created }
  }

  const approveUser = (id, { replaceExistingInBarangay = false } = {}) => {
    setUsers((prev) => {
      const target = prev.find((u) => u.id === id)
      return prev.map((u) => {
        if (u.id === id) {
          return { ...u, status: 'Active', rejectionReason: undefined }
        }
        if (
          replaceExistingInBarangay &&
          target?.role === 'SK Chairperson' &&
          target?.barangay &&
          u.role === 'SK Chairperson' &&
          u.barangay === target.barangay &&
          u.status === 'Active'
        ) {
          return { ...u, status: 'Inactive' }
        }
        return u
      })
    })
  }

  const rejectUser = (id, reason) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              status: 'Rejected',
              rejectionReason: reason?.trim() || 'Registration could not be verified.',
            }
          : u
      )
    )
  }

  const addBarangay = (name) => {
    const clean = name.trim()
    const duplicate = barangays.some(
      (b) => b.name.toLowerCase() === clean.toLowerCase()
    )
    if (duplicate) {
      return { ok: false, error: `Barangay "${clean}" already exists.` }
    }
    const created = {
      id: `brgy-${Date.now()}`,
      name: clean,
      status: 'Active',
      createdAt: 'Just now',
    }
    setBarangays((prev) => [...prev, created])
    return { ok: true, barangay: created }
  }

  const renameBarangay = (id, newName) => {
    const clean = newName.trim()
    const duplicate = barangays.some(
      (b) => b.id !== id && b.name.toLowerCase() === clean.toLowerCase()
    )
    if (duplicate) {
      return { ok: false, error: `Barangay "${clean}" already exists.` }
    }
    const oldBrgy = barangays.find((b) => b.id === id)
    setBarangays((prev) =>
      prev.map((b) => (b.id === id ? { ...b, name: clean } : b))
    )
    if (oldBrgy) {
      setUsers((prev) =>
        prev.map((u) =>
          u.barangay === oldBrgy.name
            ? { ...u, barangay: clean, office: `Barangay ${clean}` }
            : u
        )
      )
    }
    return { ok: true }
  }

  const toggleBarangayStatus = (id) => {
    setBarangays((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: b.status === 'Active' ? 'Inactive' : 'Active' }
          : b
      )
    )
  }

  const updateUser = (id, updates) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    )
  }

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' }
          : u
      )
    )
  }

  const addOffice = (officeObj) => {
    setOffices((prev) => [...prev, { ...officeObj, id: `off-${Date.now()}`, active: true }])
  }

  const updateOfficeName = (id, name) => {
    setOffices((prev) => prev.map((o) => (o.id === id ? { ...o, name } : o)))
  }

  return (
    <AppDataContext.Provider
      value={{
        documents,
        auditLedger,
        youthRecords,
        offices,
        barangays,
        users,
        addDocument,
        verifyDocument,
        routeDocument,
        acknowledgeReceipt,
        addYouthRecord,
        addYouthRecordsBulk,
        updateYouthRecord,
        addUser,
        updateUser,
        toggleUserStatus,
        registerSkAccount,
        approveUser,
        rejectUser,
        addBarangay,
        renameBarangay,
        toggleBarangayStatus,
        addOffice,
        updateOfficeName,
      }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider')
  return ctx
}
