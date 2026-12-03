import * as XLSX from 'xlsx'
import {
  EDUCATION_LEVELS,
  EMPLOYMENT_STATUSES,
  NYC_CLASSIFICATIONS,
} from '@/constants/domain'

export const TEMPLATE_HEADERS = [
  'Full Name',
  'Birthdate (YYYY-MM-DD)',
  'Sex',
  'Civil Status',
  'Contact Number',
  'Email',
  'Educational Attainment',
  'Employment Status',
  'Skills (comma-separated)',
  'Interests (comma-separated)',
  'NYC Classification',
]

export function calculateAgeFromBirthdate(birthdate) {
  if (!birthdate) return null
  let dateObj
  if (typeof birthdate === 'number') {
    // Excel serial date
    const parsed = XLSX.SSF.parse_date_code(birthdate)
    if (!parsed) return null
    dateObj = new Date(parsed.y, parsed.m - 1, parsed.d)
  } else {
    dateObj = new Date(String(birthdate).trim())
  }
  if (Number.isNaN(dateObj.getTime())) return null

  const today = new Date()
  let age = today.getFullYear() - dateObj.getFullYear()
  const m = today.getMonth() - dateObj.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < dateObj.getDate())) age--

  const yyyy = dateObj.getFullYear()
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0')
  const dd = String(dateObj.getDate()).padStart(2, '0')
  return { age, iso: `${yyyy}-${mm}-${dd}` }
}

export function downloadYouthExcelTemplate(barangay = 'Poblacion') {
  const sampleRows = [
    [
      'Jordan Sample',
      '2005-03-14',
      'Male',
      'Single',
      '0900 000 0201',
      'jordan.sample@example.test',
      'College Level',
      'Student',
      'Digital literacy, Leadership',
      'Technology, Sports',
      'In-School Youth',
    ],
    [
      'Casey Demo',
      '2002-08-22',
      'Female',
      'Single',
      '0900 000 0202',
      'casey.demo@example.test',
      'Senior High School',
      'Employed',
      'Event organizing, Public speaking',
      'Community service, Arts & culture',
      'Working Youth',
    ],
  ]

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, ...sampleRows])
  ws['!cols'] = [
    { wch: 24 },
    { wch: 22 },
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
    { wch: 28 },
    { wch: 22 },
    { wch: 18 },
    { wch: 28 },
    { wch: 28 },
    { wch: 26 },
  ]
  XLSX.utils.book_append_sheet(wb, ws, 'Youth_Records')

  // Reference sheet of valid choices
  const refRows = [
    ['Valid NYC Classifications', 'Valid Education Levels', 'Valid Employment Statuses'],
  ]
  const maxLen = Math.max(
    NYC_CLASSIFICATIONS.length,
    EDUCATION_LEVELS.length,
    EMPLOYMENT_STATUSES.length
  )
  for (let i = 0; i < maxLen; i++) {
    refRows.push([
      NYC_CLASSIFICATIONS[i] || '',
      EDUCATION_LEVELS[i] || '',
      EMPLOYMENT_STATUSES[i] || '',
    ])
  }
  const refWs = XLSX.utils.aoa_to_sheet(refRows)
  refWs['!cols'] = [{ wch: 28 }, { wch: 24 }, { wch: 24 }]
  XLSX.utils.book_append_sheet(wb, refWs, 'Valid_Choices')

  XLSX.writeFile(wb, `YDIS_Youth_Template_${barangay.replace(/\s+/g, '_')}.xlsx`)
}

export async function parseYouthExcelFile(file, defaultBarangay = 'Poblacion') {
  const buffer = await file.arrayBuffer()
  const wb = XLSX.read(buffer, { type: 'array' })
  const firstSheet = wb.Sheets[wb.SheetNames[0]]
  const rawRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' })

  const valid = []
  const invalid = []

  rawRows.forEach((row, index) => {
    const rowNum = index + 2
    const fullName = String(
      row['Full Name'] || row['fullName'] || row['Name'] || ''
    ).trim()
    const rawDob =
      row['Birthdate (YYYY-MM-DD)'] || row['Birthdate'] || row['birthdate'] || ''
    const dobParsed = calculateAgeFromBirthdate(rawDob)
    const rawClass = String(
      row['NYC Classification'] || row['Classification'] || row['classification'] || ''
    ).trim()

    const errors = []
    if (!fullName) errors.push('Missing Full Name')
    if (!dobParsed) {
      errors.push('Invalid Birthdate')
    } else if (dobParsed.age < 15 || dobParsed.age > 30) {
      errors.push(`Age ${dobParsed.age} outside 15–30`)
    }

    const matchedClass =
      NYC_CLASSIFICATIONS.find(
        (c) => c.toLowerCase() === rawClass.toLowerCase()
      ) || ''
    if (!matchedClass) {
      errors.push('Invalid NYC Classification')
    }

    if (errors.length > 0) {
      invalid.push({ rowNum, fullName: fullName || '(Blank)', errors })
      return
    }

    const splitTags = (val) =>
      String(val || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

    valid.push({
      fullName,
      birthdate: dobParsed.iso,
      age: dobParsed.age,
      sex: String(row['Sex'] || 'Prefer not to disclose').trim(),
      civilStatus: String(row['Civil Status'] || 'Single').trim(),
      barangay: defaultBarangay,
      contactNumber: String(row['Contact Number'] || '0900 000 0000').trim(),
      email: String(row['Email'] || 'youth@example.test').trim(),
      education: String(row['Educational Attainment'] || 'College Level').trim(),
      employment: String(row['Employment Status'] || 'Student').trim(),
      skills: splitTags(row['Skills (comma-separated)'] || row['Skills']),
      interests: splitTags(row['Interests (comma-separated)'] || row['Interests']),
      classification: matchedClass,
    })
  })

  return { valid, invalid }
}
