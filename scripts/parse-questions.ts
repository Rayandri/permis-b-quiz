import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')

interface Verification {
  type: 'VI' | 'VE'
  instruction: string
  note: string | null
  neutralized: boolean
}

interface QSer {
  question: string
  answer: string
  neutralized: boolean
}

interface PremierSecours {
  question: string
  answer: string
  neutralized: boolean
}

interface QuestionSet {
  number: string
  verification: Verification
  qser: QSer
  premierSecours: PremierSecours
  fullyNeutralized: boolean
}

const md = readFileSync(join(rootDir, 'base.md'), 'utf-8')

// Split by question headers
const blocks = md.split(/^## Question /m).slice(1)

const questions: QuestionSet[] = []

for (const block of blocks) {
  const lines = block.split('\n')

  // Extract question number and neutralization status
  const headerMatch = lines[0].match(/^(\d{2})/)
  if (!headerMatch) continue
  const number = headerMatch[1]
  const fullyNeutralized = /NEUTRALISÉE/.test(lines[0])

  // Find VI/VE line
  let viType: 'VI' | 'VE' = 'VI'
  let viInstruction = ''
  let viNote: string | null = null
  let viNeutralized = fullyNeutralized

  for (let i = 1; i < lines.length; i++) {
    const viMatch = lines[i].match(/^\*\*(VI|VE) :\*\* (.+)/)
    if (viMatch) {
      viType = viMatch[1] as 'VI' | 'VE'
      let raw = viMatch[2]

      // Check for inline parenthetical note
      const inlineNote = raw.match(/\*\((.+?)\)\*/)
      if (inlineNote) {
        viNote = inlineNote[1]
        raw = raw.replace(/\s*\*\(.+?\)\*\s*/, '').replace(/\s+$/, '')
      }

      viInstruction = raw.replace(/\s+$/, '')

      // Check next non-empty line for standalone parenthetical (Réponse attendue pattern)
      for (let j = i + 1; j < lines.length; j++) {
        const trimmed = lines[j].trim()
        if (!trimmed) continue
        const standaloneNote = trimmed.match(/^\*\((.+?)\)\*$/)
        if (standaloneNote) {
          viNote = standaloneNote[1]
        }
        break
      }
      break
    }
  }

  // Find QSER
  let qserQuestion = ''
  let qserAnswer = ''
  let qserNeutralized = fullyNeutralized

  for (let i = 1; i < lines.length; i++) {
    const qserMatch = lines[i].match(/^\*\*QSER :\*\* (.+)/)
    if (qserMatch) {
      qserQuestion = qserMatch[1].replace(/\s+$/, '')
      // Collect blockquote answer lines
      const answerLines: string[] = []
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].startsWith('> ')) {
          answerLines.push(lines[j].replace(/^> /, '').replace(/\s+$/, ''))
        } else if (lines[j].trim() === '' && answerLines.length > 0) {
          break
        } else if (answerLines.length > 0) {
          break
        }
      }
      qserAnswer = answerLines.join('\n')
      break
    }
  }

  // Find 1ers secours
  let psQuestion = ''
  let psAnswer = ''
  let psNeutralized = false

  for (let i = 1; i < lines.length; i++) {
    const psMatch = lines[i].match(/^\*\*1ers secours :\*\* (.+)/)
    if (psMatch) {
      const raw = psMatch[1]

      if (/NEUTRALISÉE/.test(raw)) {
        psNeutralized = true
        // Extract original question from italic text on this or next line
        const origMatch = raw.match(/\*Question d'origine : (.+?)\*/)
        if (origMatch) {
          psQuestion = origMatch[1]
        }
        // Check next lines for italic original question
        for (let j = i + 1; j < lines.length; j++) {
          const italicMatch = lines[j].match(/^\*Question d'origine : (.+?)(?:\*|$)/)
          if (italicMatch) {
            psQuestion = italicMatch[1].replace(/\s*→.*$/, '').replace(/\s*\*$/, '')
            // Extract answer after →
            const arrowMatch = lines[j].match(/→\s*(.+?)\*?\s*$/)
            if (arrowMatch) {
              psAnswer = arrowMatch[1].replace(/\*$/, '')
            }
            break
          }
          if (lines[j].trim() === '---' || lines[j].trim() === '') continue
          break
        }
      } else {
        psQuestion = raw.replace(/\s+$/, '')
        // Collect blockquote answer lines
        const answerLines: string[] = []
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].startsWith('> ')) {
            answerLines.push(lines[j].replace(/^> /, '').replace(/\s+$/, ''))
          } else if (lines[j].trim() === '' && answerLines.length > 0) {
            break
          } else if (answerLines.length > 0) {
            break
          }
        }
        psAnswer = answerLines.join('\n')
      }
      break
    }
  }

  questions.push({
    number,
    verification: {
      type: viType,
      instruction: viInstruction,
      note: viNote,
      neutralized: viNeutralized,
    },
    qser: {
      question: qserQuestion,
      answer: qserAnswer,
      neutralized: qserNeutralized,
    },
    premierSecours: {
      question: psQuestion,
      answer: psAnswer,
      neutralized: psNeutralized,
    },
    fullyNeutralized,
  })
}

// Sort: 01-99 then 00
questions.sort((a, b) => {
  const na = a.number === '00' ? 100 : parseInt(a.number)
  const nb = b.number === '00' ? 100 : parseInt(b.number)
  return na - nb
})

const outPath = join(rootDir, 'src', 'data', 'questions.json')
mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(questions, null, 2), 'utf-8')

console.log(`✓ ${questions.length} questions parsées → ${outPath}`)

// Validation
const neutralizedFull = questions.filter(q => q.fullyNeutralized)
const neutralizedPS = questions.filter(q => q.premierSecours.neutralized && !q.fullyNeutralized)
console.log(`  - Complètement neutralisées : ${neutralizedFull.map(q => q.number).join(', ')}`)
console.log(`  - 1ers secours neutralisés : ${neutralizedPS.map(q => q.number).join(', ')}`)

// Check for missing data
const issues: string[] = []
for (const q of questions) {
  if (!q.verification.instruction) issues.push(`Q${q.number}: VI/VE manquant`)
  if (!q.qser.question) issues.push(`Q${q.number}: QSER question manquante`)
  if (!q.qser.answer && !q.qser.neutralized) issues.push(`Q${q.number}: QSER réponse manquante`)
  if (!q.premierSecours.question && !q.premierSecours.neutralized) issues.push(`Q${q.number}: 1ers secours question manquante`)
  if (!q.premierSecours.answer && !q.premierSecours.neutralized) issues.push(`Q${q.number}: 1ers secours réponse manquante`)
}
if (issues.length) {
  console.warn(`⚠ ${issues.length} problèmes :`)
  issues.forEach(i => console.warn(`  - ${i}`))
} else {
  console.log('  ✓ Toutes les questions sont complètes')
}
