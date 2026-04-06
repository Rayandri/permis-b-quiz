export type VerificationType = 'VI' | 'VE'

export interface Verification {
  type: VerificationType
  instruction: string
  note: string | null
  neutralized: boolean
}

export interface QSer {
  question: string
  answer: string
  neutralized: boolean
}

export interface PremierSecours {
  question: string
  answer: string
  neutralized: boolean
}

export interface QuestionSet {
  number: string
  verification: Verification
  qser: QSer
  premierSecours: PremierSecours
  fullyNeutralized: boolean
}

export interface QuizConfig {
  mode: 'exam' | 'practice'
  questionNumbers?: string[]
  count?: number
}

export interface QuizResult {
  id: string
  date: string
  mode: 'exam' | 'practice'
  questionNumbers: string[]
  scores: {
    verification: { correct: number; total: number }
    qser: { correct: number; total: number }
    premierSecours: { correct: number; total: number }
  }
  totalCorrect: number
  totalQuestions: number
}
