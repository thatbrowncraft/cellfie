/**
 * core/exam-prep/subjects — the Exam Prep landing page reads this list,
 * not a hardcoded card in the page component (mirrors
 * `config/subjects.registry.ts`'s "subjects are data, not code").
 *
 * "Constitution of India", "Quantitative Aptitude", "English Language",
 * "Logical Reasoning & General Intelligence", "General Knowledge &
 * Static GK", and "Current Affairs 2026" are seeded. Current Affairs is
 * a CURATED, hand-researched 2026-only dataset — not the live/dynamic
 * Knowledge Layer architecture (that's a separate, later task; see
 * `current-affairs-2026`'s topic files for the "curated, not live"
 * framing shown to the user). Adding the next subject later means
 * appending one entry here plus a matching topic folder under
 * `src/content/exam-prep/<subject-id>/` — nothing about the landing
 * page, the subject page, or the topic page needs to change.
 */
import type { ExamSubject, ExamSubjectId } from './types'
import { listTopicsForSubject } from './registry'

export const EXAM_SUBJECTS: ExamSubject[] = [
  {
    id: 'constitution-of-india',
    title: 'Constitution of India',
    shortDescription:
      'Preamble to Constitutional Bodies — the full syllabus, broken into study-sized topics with quick revision and exam focus for each.',
    genZNote: "Know the rulebook before the MCQs start throwing Article numbers at you.",
    icon: 'Scroll'
  },
  {
    id: 'quantitative-aptitude',
    title: 'Quantitative Aptitude',
    shortDescription:
      'Number System to Chain Rule — the full maths syllabus, taught exam-first: the concept, the fast method, and when the fast method is actually safe to use.',
    genZNote: "Same maths you already half-know, minus the panic — this is the cheat-code layer on top of it.",
    icon: 'Calculator'
  },
  {
    id: 'english-language',
    title: 'English Language',
    shortDescription:
      'Grammar, vocabulary, sentence skills, voice & speech, and common errors — the full English syllabus, broken into study-sized topics with quick revision and exam focus for each.',
    genZNote: "The subject you think you already know until an exam asks you to explain WHY 'discuss about' is wrong.",
    icon: 'Books'
  },
  {
    id: 'logical-reasoning',
    title: 'Logical Reasoning & General Intelligence',
    shortDescription:
      'Blood relations to seating arrangements — verbal, non-verbal, and analytical reasoning taught as a fixed solving process for each question type, not a bag of tricks.',
    genZNote: "Reasoning isn't cleverness on demand — it's five or six repeatable processes wearing different costumes.",
    icon: 'Brain'
  },
  {
    id: 'general-knowledge',
    title: 'General Knowledge & Static GK',
    shortDescription:
      'History, Geography, and Economy — the stable, exam-tested facts and timelines that don\u2019t change week to week (Current Affairs is a separate, dynamic layer, coming later).',
    genZNote: "Static GK is the GK that isn't going anywhere — learn it once, it stays true.",
    icon: 'Globe'
  },
  {
    id: 'current-affairs-2026',
    title: 'Current Affairs \u2022 2026',
    shortDescription:
      'Gujarat first, India second \u2014 a curated set of verified 2026 events researched and written for this exam, not a live feed. Every item is dated and sourced; nothing here updates automatically.',
    genZNote: "Today's headline can become tomorrow's MCQ \u2014 this is the 2026 shortlist worth actually remembering.",
    icon: 'Newspaper'
  },
  {
    id: 'international-organizations',
    title: 'International Organizations',
    shortDescription:
      'UN system to G20 \u2014 the world\u2019s institutions explained properly: what each one actually does, how it\u2019s structured, how India fits in, and the traps exams love to set with membership and mandate.',
    genZNote: "The world has a whole org chart \u2014 this is you finally learning who reports to whom.",
    icon: 'Buildings'
  },
  {
    id: 'iso',
    title: 'ISO',
    shortDescription:
      'Standards, certification and the numbers that actually matter \u2014 ISO 9001 to ISO 17025, explained with the lab and science context Cellfie already teaches, not a bare list of codes to memorise.',
    genZNote: "\u2018Trust me bro\u2019 is not a quality management system \u2014 ISO is.",
    icon: 'SealCheck'
  },
  {
    id: 'human-anatomy',
    title: 'Human Anatomy',
    shortDescription:
      'Body systems, major organs, and the senses — taught with full HD labelled illustrations, structure/function breakdowns, and exam facts for every chapter.',
    genZNote: 'Know the structures. Understand the systems. Ace the diagram questions.',
    icon: 'Person'
  },
  {
    id: 'healthcare-quality-accreditation',
    title: 'Healthcare Quality & Accreditation',
    shortDescription:
      'NABL \u2022 NABH \u2022 ISO \u2022 QCI & Global Healthcare Standards \u2014 what accreditation actually demonstrates, who provides it, and how laboratories and hospitals prove competence, safety, and continual improvement.',
    genZNote: "Everyone memorises the full forms. This is you actually understanding who accredits whom, and why it matters.",
    icon: 'SealCheck'
  },
  {
    id: 'food-safety-food-technology',
    title: 'Food Safety & Food Technology',
    shortDescription:
      'Food laws and FSSAI to dairy science and processing technology \u2014 the full technical syllabus in ten units, with tables, exam facts and MCQs for every topic.',
    genZNote: 'From the label on your chips to the law behind it \u2014 this is the whole farm-to-fork story, no cap, and every unit is exam-ready.',
    icon: 'ForkKnife'
  },
  {
    id: 'physiology',
    title: 'Physiology',
    shortDescription:
      'Blood, heart, nerves, digestion, respiration and reproduction \u2014 how the body actually works, taught as short topics with quick revision and exam focus.',
    genZNote: "Anatomy is the map. Physiology is the traffic \u2014 and the reason anything moves.",
    icon: 'Heartbeat'
  },
  {
    id: 'biochemistry',
    title: 'Biochemistry',
    shortDescription:
      'Clinical enzymes, glucose tests, function tests and body-fluid chemistry \u2014 the lab-bench side of the body\u2019s chemistry, broken into study-sized topics.',
    genZNote: "Every report number is a chemical story. This is you learning to read it.",
    icon: 'Flask'
  },
  {
    id: 'pharmacology',
    title: 'Pharmacology',
    shortDescription:
      'General pharmacology to experimental techniques \u2014 drug actions, classes, uses and lab methods, organised unit by unit with exam facts for each topic.',
    genZNote: "Drugs are just keys. Learn which locks they fit and the questions answer themselves.",
    icon: 'Pill'
  },
  {
    id: 'pathology',
    title: 'Pathology',
    shortDescription:
      'Blood tests, urine and stool checks, tissue processing, staining and cytology \u2014 hands-on techniques explained step by step with exam focus.',
    genZNote: "Behind every diagnosis is a slide somebody prepared properly. Now that somebody is you.",
    icon: 'Microscope'
  },
  {
    id: 'microbiology',
    title: 'Microbiology',
    shortDescription:
      'Bacteria, viruses, fungi, parasites and the immune system \u2014 organised into units with quick revision and the traps exams love to set.',
    genZNote: "Tiny things, big marks \u2014 know the culprit, the clue and the culture.",
    icon: 'Bug'
  }
]

export function getExamSubjectById(id: string): ExamSubject | undefined {
  return EXAM_SUBJECTS.find((s) => s.id === id)
}

/** Topic count per subject, for the landing page card — computed from the actual loaded content, never hardcoded. */
export function countTopicsForSubject(id: ExamSubjectId): number {
  return listTopicsForSubject(id).length
}
