import { useEffect, useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CaretRight, WarningCircle } from '@phosphor-icons/react'
import { EmptyStateLayout } from '@/shared/layouts'
import { Button, Card, CardBody, EmptyState } from '@/shared/components'
import { getExamSubjectById } from '@/core/exam-prep/subjects'
import { listTopicsForSubject } from '@/core/exam-prep/registry'
import { recordExamSubjectViewed } from '@/core/exam-prep/recentlyViewed'
import type { ExamSubjectId, ExamTopic } from '@/core/exam-prep/types'
import { resolveExamPrepAssetPath } from '@/shared/utils/resolveExamPrepAssetPath'

/**
 * Landing-page topic grouping (brief: "group chapters into labelled
 * sections instead of one flat list"). A subject opts in by adding an
 * entry to `TOPIC_GROUPS_BY_SUBJECT` below; every subject without one
 * keeps the plain flat grid (or the existing region-grouped layout for
 * Current Affairs) exactly as before. A topic id not present in a
 * subject's group list (e.g. a new chapter added before the map is
 * updated) safely falls into "More topics" rather than disappearing.
 */
interface TopicGroupDef {
  label: string
  topicIds: string[]
}

const HUMAN_ANATOMY_GROUPS: TopicGroupDef[] = [
  { label: 'Foundations', topicIds: ['anatomy-overview', 'anatomical-terminology', 'branches-of-anatomy', 'introduction-to-tissues'] },
  {
    label: 'Body Systems',
    topicIds: [
      'cardiovascular-system',
      'respiratory-system',
      'digestive-system',
      'nervous-system',
      'skeletal-system',
      'muscular-system',
      'urinary-system',
      'endocrine-system',
      'lymphatic-immune-system',
      'reproductive-system',
      'integumentary-system'
    ]
  },
  {
    label: 'Organs & Senses',
    topicIds: ['major-internal-organs', 'eye', 'ear', 'nose-olfactory-system', 'tongue-taste']
  },
  { label: 'Skeleton & Joints in Detail', topicIds: ['bones-number-type-classification', 'bone-identification-side-determination', 'joints-classification-and-types'] },
  { label: 'Muscles & Abdomen', topicIds: ['muscle-groups-study', 'disposition-of-viscera-in-abdomen', 'peritoneal-cavity-introduction', 'abdominal-quadrants-and-regions'] },
  { label: 'Blood Vessels', topicIds: ['arterial-and-venous-system-of-the-body'] },
  { label: 'X-Ray Identification', topicIds: ['xray-upper-limb', 'xray-lower-limb', 'xray-thorax', 'xray-abdomen', 'xray-head-and-neck'] },
  { label: 'Histology Techniques', topicIds: ['histology-introduction', 'general-features-of-cell', 'collection-of-tissue', 'microtomes-and-sectioning', 'slide-identification', 'various-stains-and-methods', 'histology-instruments', 'types-of-microscopes-and-maintenance'] },
  { label: 'Embalming', topicIds: ['embalming-introduction', 'pre-embalming-assessment-of-body', 'embalming-methods-and-techniques', 'embalming-in-various-diseases', 'embalming-errors-and-complications', 'factors-affecting-embalming', 'preservation-of-embalmed-body', 'dead-body-donation-and-importance', 'embalming-records'] },
  { label: 'Museum', topicIds: ['museum-collection-of-specimens', 'museum-solutions-and-methods', 'museum-mounting-of-specimens', 'museum-instruments-and-jars', 'museum-division-and-arrangement-of-specimens', 'museum-labelling-catalogue-and-visit', 'museum-planning-and-arrangement'] },
  { label: 'Articulation of Skeleton', topicIds: ['articulation-arrangement-and-maintenance-of-bones', 'articulation-of-bones-to-form-skeleton', 'bone-store'] },
  { label: 'Mummification & Maceration', topicIds: ['mummification-need-and-historical-aspects', 'methods-of-mummification', 'methods-of-maceration'] },
  { label: 'Medico-Legal & Genetic Work', topicIds: ['medicolegal-correspondence-and-record-work', 'identification-of-age-sex-species-and-race', 'genetic-lab-maintenance-cleanliness-sterilization'] },
  { label: 'Dissection Hall Management', topicIds: ['dissection-hall-cleanliness', 'preservation-of-viscera', 'disposal-of-decomposed-bodies', 'dissection-instruments'] },
  { label: 'Final Revision', topicIds: ['human-anatomy-quick-revision'] }
]

/**
 * Healthcare Quality & Accreditation landing groups — same "grouped
 * chapters instead of one flat list" treatment as Human Anatomy above,
 * via the same generic `TOPIC_GROUPS_BY_SUBJECT` mechanism.
 */
const HEALTHCARE_ACCREDITATION_GROUPS: TopicGroupDef[] = [
  {
    label: 'Foundations',
    topicIds: ['quality-accreditation-fundamentals', 'accreditation-vs-certification-vs-registration']
  },
  {
    label: 'Laboratory Accreditation',
    topicIds: [
      'nabl',
      'nabl-medical-laboratories',
      'iso-15189',
      'iso-17025',
      'laboratory-quality-management-system',
      'nabl-accreditation-process'
    ]
  },
  {
    label: 'Healthcare Accreditation',
    topicIds: ['nabh', 'nabh-hospital-accreditation', 'nabh-standards-patient-safety', 'hospital-quality-management']
  },
  {
    label: 'Quality Systems',
    topicIds: [
      'qci-accreditation-ecosystem',
      'iso-standards-healthcare-laboratories',
      'international-accreditation-bodies',
      'quality-indicators-continuous-improvement',
      'audits-assessments-nonconformities',
      'documentation-quality-records',
      'laboratory-safety-risk-quality'
    ]
  },
  { label: 'Revision', topicIds: ['accreditation-quick-revision'] }
]

const FOOD_SAFETY_GROUPS: TopicGroupDef[] = [
  {
    label: 'Unit 01 \u00b7 Food Laws, Regulations, Certification & Development Schemes',
    topicIds: ['fsft-food-laws-regulatory-regime', 'fsft-fssai', 'fsft-codex-global-scenario', 'fsft-fss-act-rules-regulations', 'fsft-adulteration-misbranding', 'fsft-certification-bis-agmark', 'fsft-food-safety-authorities-product-standards']
  },
  {
    label: 'Unit 02 \u00b7 Introduction to Basic Food Science',
    topicIds: ['fsft-history-traditional-foods', 'fsft-fortification-eat-right', 'fsft-carbohydrates', 'fsft-proteins', 'fsft-fats-lipids', 'fsft-vitamins', 'fsft-minerals', 'fsft-enzymes', 'fsft-digestion-absorption-fibre', 'fsft-metabolic-pathways', 'fsft-physical-properties-colloids', 'fsft-acid-base-buffer-chemical-properties']
  },
  {
    label: 'Unit 03 \u00b7 Food Microbiology & Food Biotechnology',
    topicIds: ['fsft-micro-characteristics-classification', 'fsft-micro-physiology-growth', 'fsft-food-poisoning-foodborne-toxins', 'fsft-microbial-techniques-rapid-methods', 'fsft-food-fermentation-fermented-products', 'fsft-spoilage-animal-foods', 'fsft-spoilage-plant-foods-canned', 'fsft-gmo-enzyme-protein-engineering', 'fsft-fermentation-preservation-alternative-food']
  },
  {
    label: 'Unit 04 \u00b7 Food & Nutrition',
    topicIds: ['fsft-food-nutrition-balanced-diet-rda', 'fsft-nutritional-assessment-malnutrition', 'fsft-nutrition-health-programmes-india', 'fsft-macro-micronutrient-deficiency-diseases']
  },
  {
    label: 'Unit 05 \u00b7 Food Preservation, Packaging & Storage',
    topicIds: ['fsft-preservation-principles-methods', 'fsft-food-packaging-types-evaluation', 'fsft-packaging-laws-novel-technologies', 'fsft-food-storage-structures-practices']
  },
  {
    label: 'Unit 06 \u00b7 Agricultural Science',
    topicIds: ['fsft-agriculture-status-farming-systems', 'fsft-crops-cropping-horticulture-agroforestry', 'fsft-livestock-aquaculture-integrated-enterprises']
  },
  {
    label: 'Unit 07 \u00b7 Food Safety, Quality Control, Hygiene & Standards',
    topicIds: ['fsft-food-safety-definition-scope-standards', 'fsft-food-hazards-risk-management', 'fsft-hygiene-sanitation-food-service', 'fsft-prp-ghp-gmp-ssop', 'fsft-haccp', 'fsft-iso-series-tqm-fsms']
  },
  {
    label: 'Unit 08 \u00b7 Animal Product Processing',
    topicIds: ['fsft-meat-composition-slaughter-curing', 'fsft-fish-poultry-processing', 'fsft-egg-characteristics', 'fsft-milk-composition-products-overview', 'fsft-milk-adulterants-detection']
  },
  {
    label: 'Unit 09 \u00b7 Dairy Science',
    topicIds: ['fsft-milk-science', 'fsft-dairy-unit-operations', 'fsft-dairy-product-technology', 'fsft-indigenous-dairy-products', 'fsft-dairy-quality-packaging-hygiene']
  },
  {
    label: 'Unit 10 \u00b7 Food Processing Technology',
    topicIds: ['fsft-membrane-nonthermal-technologies', 'fsft-nutraceuticals-functional-junk-foods', 'fsft-thermal-processing-pasteurisation-canning', 'fsft-concentration-dehydration-freezing-fermentation-irradiation-additives', 'fsft-aseptic-hurdle-hydrostatic-microwave', 'fsft-innovative-thermal-ohmic-dielectric-ir-induction']
  },
]

const PHYSIOLOGY_GROUPS: TopicGroupDef[] = [
  {
    label: 'Unit 01 \u00b7 Blood',
    topicIds: ['phys-blood-composition-and-function', 'phys-rbc-and-wbc', 'phys-platelets-and-blood-coagulation']
  },
  {
    label: 'Unit 02 \u00b7 Muscles & Nerve Physiology',
    topicIds: ['phys-muscle-types-structure-properties-function', 'phys-neuron-and-action-potential', 'phys-reflexes-and-reflex-arc', 'phys-receptors', 'phys-sensation']
  },
  {
    label: 'Unit 03 \u00b7 Cardiovascular System',
    topicIds: ['phys-functions-of-heart-and-cardiac-cycle', 'phys-blood-pressure', 'phys-cardiac-impulse-and-ecg', 'phys-heart-rate-and-coronary-circulation']
  },
  {
    label: 'Unit 04 \u00b7 Excretory System',
    topicIds: ['phys-kidney-function-and-formation-of-urine', 'phys-micturition']
  },
  {
    label: 'Unit 05 \u00b7 Digestive System',
    topicIds: ['phys-digestive-juices']
  },
  {
    label: 'Unit 06 \u00b7 Special Senses',
    topicIds: ['phys-structure-of-eye-and-formation-of-image', 'phys-physiology-of-hearing']
  },
  {
    label: 'Unit 07 \u00b7 Central Nervous System',
    topicIds: ['phys-cns-functional-areas']
  },
  {
    label: 'Unit 08 \u00b7 Respiratory System',
    topicIds: ['phys-respiration-mechanism-and-lung-volumes', 'phys-transport-of-oxygen-and-carbon-dioxide']
  },
  {
    label: 'Unit 09 \u00b7 Reproductive System',
    topicIds: ['phys-puberty', 'phys-physiology-of-testis']
  },
]

const BIOCHEMISTRY_GROUPS: TopicGroupDef[] = [
  {
    label: 'Unit 01 \u00b7 Clinical Laboratory Practice',
    topicIds: ['bioc-functioning-of-clinical-laboratory', 'bioc-duty-of-laboratory-technician']
  },
  {
    label: 'Unit 02 \u00b7 Instruments & Analysis',
    topicIds: ['bioc-flame-photometer', 'bioc-blood-gas-analysis']
  },
  {
    label: 'Unit 03 \u00b7 Clinical Enzymology',
    topicIds: ['bioc-clinical-enzymology', 'bioc-serum-amylase', 'bioc-acid-phosphatase']
  },
  {
    label: 'Unit 04 \u00b7 Diabetes & Glucose Tests',
    topicIds: ['bioc-diabetes-glucose-tolerance-tests', 'bioc-estimation-of-blood-sugar']
  },
  {
    label: 'Unit 05 \u00b7 Tests for Carbohydrates & Proteins',
    topicIds: ['bioc-tests-for-carbohydrates', 'bioc-tests-for-proteins']
  },
  {
    label: 'Unit 06 \u00b7 Function Tests',
    topicIds: ['bioc-liver-function-tests', 'bioc-renal-function-tests', 'bioc-thyroid-function-tests', 'bioc-pancreatic-function-tests', 'bioc-cardiac-function-tests', 'bioc-adrenal-function-tests', 'bioc-pituitary-function-tests', 'bioc-gonadal-function-and-pregnancy-tests', 'bioc-calcium-parathyroid-and-bone-function-tests', 'bioc-intestinal-function-and-malabsorption-tests']
  },
  {
    label: 'Unit 07 \u00b7 Body Fluids & Gastric Analysis',
    topicIds: ['bioc-chemistry-of-cerebrospinal-fluid', 'bioc-gastric-juice-and-titration']
  },
  {
    label: 'Unit 08 \u00b7 Biochemical Estimations',
    topicIds: ['bioc-total-protein-albumin-ag-ratio', 'bioc-uric-acid-estimation', 'bioc-iron-and-total-iron-binding-capacity', 'bioc-urea-clearance']
  },
]

const PHARMACOLOGY_GROUPS: TopicGroupDef[] = [
  {
    label: 'Unit 01 \u00b7 General Pharmacology',
    topicIds: ['pharm-introduction-sources-mechanism', 'pharm-pharmacokinetics', 'pharm-routes-of-drug-administration', 'pharm-determinants-and-r-curve', 'pharm-adverse-drug-reactions']
  },
  {
    label: 'Unit 02 \u00b7 Autonomic Nervous System (ANS)',
    topicIds: ['pharm-introduction-to-ans', 'pharm-cholinergic-and-anticholinergic-drugs', 'pharm-adrenergic-and-adrenergic-blocking-drugs', 'pharm-skeletal-muscle-relaxants']
  },
  {
    label: 'Unit 03 \u00b7 Central Nervous System (CNS)',
    topicIds: ['pharm-general-and-local-anaesthetics', 'pharm-pre-anaesthetic-medication', 'pharm-sedatives-and-hypnotics', 'pharm-narcotic-and-non-narcotic-analgesics', 'pharm-anticonvulsants-and-antiepileptic-drugs', 'pharm-antidepressants-stimulants-tranquilizers']
  },
  {
    label: 'Unit 04 \u00b7 Cardiovascular System (CVS)',
    topicIds: ['pharm-hypertension-angina-chf-anaemia-drugs', 'pharm-diuretics-and-antidiuretics', 'pharm-coagulants-anticoagulants-parenteral-fluids']
  },
  {
    label: 'Unit 05 \u00b7 Dispensing Pharmacy',
    topicIds: ['pharm-adr-reporting', 'pharm-essential-medicines', 'pharm-communication-with-patients', 'pharm-ors-powder', 'pharm-dosage-formulations']
  },
  {
    label: 'Unit 06 \u00b7 Gastrointestinal Tract (GIT)',
    topicIds: ['pharm-gastrointestinal-drugs', 'pharm-antiemetics']
  },
  {
    label: 'Unit 07 \u00b7 Respiratory System (RS)',
    topicIds: ['pharm-respiratory-drugs']
  },
  {
    label: 'Unit 08 \u00b7 Uterus',
    topicIds: ['pharm-uterine-stimulants-and-relaxants']
  },
  {
    label: 'Unit 09 \u00b7 Endocrine System',
    topicIds: ['pharm-drugs-modifying-endocrine-system', 'pharm-thyroid-disorders-and-diabetes-drugs', 'pharm-adrenocorticoids-and-sex-hormones']
  },
  {
    label: 'Unit 10 \u00b7 Chemotherapy, Vaccines & Sera',
    topicIds: ['pharm-principles-of-chemotherapy', 'pharm-classification-of-antimicrobial-drugs', 'pharm-vaccines-and-sera']
  },
  {
    label: 'Unit 11 \u00b7 Experimental Pharmacology',
    topicIds: ['pharm-intro-experimental-pharmacology', 'pharm-in-vivo-and-in-vitro-experiments', 'pharm-physiological-salt-solutions', 'pharm-effects-of-drugs-on-eye', 'pharm-study-of-analgesics-in-animals', 'pharm-drugs-on-bp-respiration-organ-volume', 'pharm-perfused-heart-and-isolated-rabbit-ileum', 'pharm-isolated-rat-phrenic-nerve-diaphragm', 'pharm-bioassay-of-histamine-and-acetylcholine', 'pharm-effect-of-drugs-on-uterus', 'pharm-evaluation-of-analgesics-in-human-volunteers', 'pharm-anticholinergics-and-salivary-volume']
  },
  {
    label: 'Unit 12 \u00b7 Laboratory Technique',
    topicIds: ['pharm-common-laboratory-techniques', 'pharm-fundamental-laboratory-operations', 'pharm-laboratory-animals-and-maintenance', 'pharm-measurement-and-preservation-of-drugs', 'pharm-glassware-stock-registers', 'pharm-preservation-of-drugs-in-fluids']
  },
]

const PATHOLOGY_GROUPS: TopicGroupDef[] = [
  {
    label: 'Unit 01 \u00b7 Laboratory Basics',
    topicIds: ['path-cleansing-of-glassware']
  },
  {
    label: 'Unit 02 \u00b7 Basic Haematological Techniques',
    topicIds: ['path-estimation-of-haemoglobin', 'path-bone-marrow-smears', 'path-reticulocyte-count', 'path-platelet-count', 'path-preparation-of-le-cells', 'path-sickling-test', 'path-leishmans-stain', 'path-bleeding-time-and-clotting-time', 'path-rbc-fragility-test', 'path-factors-in-repair-of-wounds']
  },
  {
    label: 'Unit 03 \u00b7 Examination of Urine',
    topicIds: ['path-urobilinogen-testing', 'path-specific-gravity-of-urine', 'path-bile-salts-and-bile-pigments-in-urine', 'path-benedicts-quantitative-reagent', 'path-estimation-of-proteins-in-urine']
  },
  {
    label: 'Unit 04 \u00b7 Examination of Stool',
    topicIds: ['path-occult-blood-in-stool']
  },
  {
    label: 'Unit 05 \u00b7 Basic Histopathologic Techniques',
    topicIds: ['path-block-marking', 'path-frozen-section', 'path-dehydrating-and-clearing-agents', 'path-van-gieson-and-masson-trichrome', 'path-knives-for-block-cutting', 'path-mounting-media-in-histopathology']
  },
  {
    label: 'Unit 06 \u00b7 Basic Techniques in Cytology',
    topicIds: ['path-collection-of-cytology-materials', 'path-pap-staining', 'path-methods-of-preparation-of-cytology-smears', 'path-museum-cutting-and-glass-frame']
  },
  {
    label: 'Unit 07 \u00b7 Autopsy',
    topicIds: ['path-preservation-of-tissue-from-autopsy']
  },
]

const MICROBIOLOGY_GROUPS: TopicGroupDef[] = [
  {
    label: 'Unit 01 \u00b7 General Microbiology',
    topicIds: ['micro-microscopic-and-living-agents-of-disease', 'micro-morphology-of-bacteria', 'micro-albert-field-and-giemsa-stains', 'micro-normal-flora']
  },
  {
    label: 'Unit 02 \u00b7 Immunology',
    topicIds: ['micro-immunoglobulins', 'micro-immune-system-hypersensitivity-immunity']
  },
  {
    label: 'Unit 03 \u00b7 Bacteriology',
    topicIds: ['micro-gram-positive-cocci', 'micro-gram-negative-cocci-neisseria', 'micro-gram-positive-bacilli-clostridia-diphtheria', 'micro-enterobacteriaceae', 'micro-vibrio-and-pseudomonas', 'micro-mycobacterium', 'micro-spirochaetes-mycoplasma-chlamydia-rickettsiae-actinomycetes', 'micro-yersinia-brucella-bordetella-haemophilus', 'micro-anaerobic-bacteria-and-anaerobiosis']
  },
  {
    label: 'Unit 04 \u00b7 Mycology & Virology',
    topicIds: ['micro-clinically-important-fungi', 'micro-virus-general-properties-and-classification', 'micro-hiv-hepatitis-polio-dengue-arboviruses', 'micro-miscellaneous-viruses']
  },
  {
    label: 'Unit 05 \u00b7 Parasitology',
    topicIds: ['micro-protozoa-amoeba-and-flagellates', 'micro-malaria-and-sporozoa', 'micro-helminthology']
  },
]

/**
 * Any subject whose landing page should group its topics under labelled
 * sections (instead of one flat syllabus-order grid) gets an entry here.
 * Adding the next grouped subject means adding one `TopicGroupDef[]`
 * above and one line here — `groupTopicsByDefinition` and the render
 * branch below are already fully generic.
 */
const TOPIC_GROUPS_BY_SUBJECT: Partial<Record<ExamSubjectId, TopicGroupDef[]>> = {
  'human-anatomy': HUMAN_ANATOMY_GROUPS,
  'healthcare-quality-accreditation': HEALTHCARE_ACCREDITATION_GROUPS,
  'food-safety-food-technology': FOOD_SAFETY_GROUPS,
  physiology: PHYSIOLOGY_GROUPS,
  biochemistry: BIOCHEMISTRY_GROUPS,
  pharmacology: PHARMACOLOGY_GROUPS,
  pathology: PATHOLOGY_GROUPS,
  microbiology: MICROBIOLOGY_GROUPS
}

/**
 * Subjects whose groups are navigated as chapters: the subject page lists
 * one card per unit (same card style as every other subject's topic
 * list), and opening a unit (`?unit=N`) lists only that unit's topic
 * cards. Opt-in, so Human Anatomy and Healthcare Quality & Accreditation
 * keep their existing grouped layout.
 */
const CHAPTER_NAV_SUBJECTS: ReadonlySet<ExamSubjectId> = new Set<ExamSubjectId>([
  'food-safety-food-technology',
  'physiology',
  'biochemistry',
  'pharmacology',
  'pathology',
  'microbiology'
])

/** Splits "Unit 01 \u00b7 Title" into its caption ("Unit 01") and title. */
function splitUnitLabel(label: string): { caption: string; title: string } {
  const i = label.indexOf(' \u00b7 ')
  return i === -1 ? { caption: '', title: label } : { caption: label.slice(0, i), title: label.slice(i + 3) }
}

/** One unit card — same Card/typography as `TopicCard`, so units look like every other subject's list. */
function UnitCard({ label, count, onClick }: { label: string; count: number; onClick: () => void }) {
  const { caption, title } = splitUnitLabel(label)
  return (
    <Card interactive onClick={onClick}>
      <CardBody className="flex flex-col gap-1">
        {caption && (
          <p className="font-ui text-micro font-medium uppercase tracking-wide text-ink-tertiary">{caption}</p>
        )}
        <p className="font-display text-h3 font-medium text-ink-primary">{title}</p>
        <p className="font-body text-caption text-ink-secondary">
          {count} {count === 1 ? 'topic' : 'topics'}
        </p>
      </CardBody>
    </Card>
  )
}

/**
 * One topic card, reused by the flat grid, the Current-Affairs region
 * groups, and the Human Anatomy chapter groups. `label` is whatever
 * small caption line each layout wants above the title (syllabus
 * index, category/date, or nothing).
 *
 * The thumbnail uses `object-contain` (never `object-cover`) — cropping
 * an anatomy illustration to fill a fixed-height box can cut off the
 * very labels the person needs to read, so the full diagram always
 * stays visible on a neutral background instead.
 */
function TopicCard({ topic, label, onClick }: { topic: ExamTopic; label?: string; onClick: () => void }) {
  return (
    <Card interactive onClick={onClick}>
      <CardBody className="flex flex-col gap-1">
        {topic.illustration && (
          <div className="mb-2 h-28 w-full overflow-hidden rounded-md border border-border bg-surface-raised">
            <img
              src={resolveExamPrepAssetPath(topic.illustration.src)}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-contain"
            />
          </div>
        )}
        {label && (
          <p className="font-ui text-micro font-medium uppercase tracking-wide text-ink-tertiary">{label}</p>
        )}
        <p className="font-display text-h3 font-medium text-ink-primary">{topic.title}</p>
        <p className="font-body text-caption text-ink-secondary">{topic.shortDescription}</p>
        <p className="mt-1 font-ui text-caption italic text-ink-tertiary">{topic.genZNote}</p>
      </CardBody>
    </Card>
  )
}

function groupTopicsByDefinition(topics: ExamTopic[], groupDefs: TopicGroupDef[]) {
  const byId = new Map(topics.map((t) => [t.id, t]))
  const used = new Set<string>()
  const groups = groupDefs
    .map((g) => {
      const items = g.topicIds.map((id) => byId.get(id)).filter((t): t is ExamTopic => Boolean(t))
      items.forEach((t) => used.add(t.id))
      return { label: g.label, items }
    })
    .filter((g) => g.items.length > 0)

  const leftover = topics.filter((t) => !used.has(t.id))
  if (leftover.length > 0) {
    groups.push({ label: 'More Topics', items: leftover })
  }
  return groups
}

/**
 * Exam Prep — subject page. Lists every topic loaded for this subject
 * from `core/exam-prep/registry.ts`, in syllabus order — never a
 * hardcoded list of 10 cards, so a topic file that fails validation
 * simply doesn't appear rather than crashing the page (same
 * fail-soft behaviour as `core/laboratory/registry.ts` and
 * `core/concepts/curatedLessons/registry.ts`).
 *
 * Current Affairs 2026 topics carry an optional `region` — when ANY
 * topic in the subject has one set, this page groups by region
 * (Gujarat first, per that module's brief) with a small category/date
 * chip per card instead of the plain "N. Syllabus topic" label. Every
 * other subject's topics have no `region`, so they render exactly as
 * before — this is additive, not a redesign.
 */
export function ExamPrepSubjectPage() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const navigate = useNavigate()

  const subject = useMemo(() => (subjectId ? getExamSubjectById(subjectId) : undefined), [subjectId])
  const topics = useMemo(
    () => (subjectId ? listTopicsForSubject(subjectId as ExamSubjectId) : []),
    [subjectId]
  )
  const groupDefs = subject ? TOPIC_GROUPS_BY_SUBJECT[subject.id] : undefined
  const isGrouped = Boolean(groupDefs)
  const isChapterNav = Boolean(subject && CHAPTER_NAV_SUBJECTS.has(subject.id))
  const [searchParams] = useSearchParams()
  const definedGroups = useMemo(
    () => (groupDefs ? groupTopicsByDefinition(topics, groupDefs) : []),
    [groupDefs, topics]
  )
  // `?unit=N` (1-based) opens one unit's topic list; absent/invalid → the unit list.
  const openUnitNumber = isChapterNav ? Number(searchParams.get('unit')) : 0
  const openUnit = Number.isInteger(openUnitNumber) ? definedGroups[openUnitNumber - 1] : undefined
  const openUnitParts = openUnit ? splitUnitLabel(openUnit.label) : undefined
  const isRegionGrouped = topics.some((t) => t.region)
  const regionGroups = useMemo(() => {
    if (!isRegionGrouped) return []
    const gujarat = topics.filter((t) => t.region === 'gujarat')
    const india = topics.filter((t) => t.region === 'india')
    const other = topics.filter((t) => !t.region)
    return [
      { label: '\uD83C\uDDEE\uD83C\uDDF3 Gujarat First', items: gujarat },
      { label: '\uD83C\uDDEE\uD83C\uDDF3 India', items: india },
      { label: 'Other', items: other }
    ].filter((g) => g.items.length > 0)
  }, [isRegionGrouped, topics])

  // Dashboard "Exam Prep" preview support — fire-and-forget, never blocks
  // render. Same pattern as Organism/Lab/Element detail pages.
  useEffect(() => {
    if (subject) {
      void recordExamSubjectViewed(subject.id)
    }
  }, [subject])

  if (!subject) {
    return (
      <EmptyStateLayout>
        <EmptyState
          icon={<WarningCircle size={32} />}
          title="Subject not found"
          description="This Exam Prep subject doesn't exist yet."
          action={
            <Button variant="secondary" onClick={() => navigate('/exam-prep')}>
              Back to Exam Prep
            </Button>
          }
        />
      </EmptyStateLayout>
    )
  }

  return (
    <div className="mx-auto max-w-content px-4 py-8 sm:px-6 sm:py-10 md:px-8">
      <nav aria-label="Breadcrumbs" className="mb-4 flex items-center gap-1 font-ui text-caption text-ink-tertiary">
        <button type="button" onClick={() => navigate('/exam-prep')} className="hover:text-ink-secondary hover:underline">
          Exam Prep
        </button>
        <CaretRight size={12} aria-hidden />
        {openUnitParts ? (
          <>
            <button
              type="button"
              onClick={() => navigate(`/exam-prep/${subject.id}`)}
              className="hover:text-ink-secondary hover:underline"
            >
              {subject.title}
            </button>
            <CaretRight size={12} aria-hidden />
            <span className="font-medium text-ink-primary">{openUnitParts.caption || openUnitParts.title}</span>
          </>
        ) : (
          <span className="font-medium text-ink-primary">{subject.title}</span>
        )}
      </nav>

      <Button
        variant="tertiary"
        size="small"
        icon={<ArrowLeft size={16} />}
        onClick={() => navigate(openUnitParts ? `/exam-prep/${subject.id}` : '/exam-prep')}
        className="mb-4"
      >
        Back
      </Button>

      {openUnitParts ? (
        <header className="mb-8">
          <p className="font-ui text-micro font-medium uppercase tracking-wide text-ink-tertiary">
            {subject.title} · {openUnitParts.caption}
          </p>
          <h1 className="mt-1 font-display text-display font-semibold text-ink-primary">{openUnitParts.title}</h1>
        </header>
      ) : (
      <header className="mb-8">
        <h1 className="font-display text-display font-semibold text-ink-primary">{subject.title}</h1>
        <p className="mt-2 max-w-2xl font-body text-body text-ink-secondary">{subject.shortDescription}</p>
        <p className="mt-2 font-ui text-body-lg italic text-ink-tertiary">{subject.genZNote}</p>
        {isRegionGrouped && (
          <p className="mt-3 inline-block rounded-full bg-surface-secondary px-3 py-1 font-ui text-micro font-medium uppercase tracking-wide text-ink-tertiary">
            Current Affairs • 2026 — curated, not a live feed
          </p>
        )}
      </header>
      )}

      {topics.length === 0 ? (
        <EmptyState
          icon={<WarningCircle size={32} />}
          title="No topics yet"
          description="Content for this subject hasn't been added yet."
        />
      ) : isChapterNav && openUnit ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {openUnit.items.map((topic, i) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              label={`${i + 1}. ${subject.id === 'food-safety-food-technology' ? 'Syllabus topic' : 'Topic'}`}
              onClick={() => navigate(`/exam-prep/${subject.id}/${topic.id}`)}
            />
          ))}
        </div>
      ) : isChapterNav ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {definedGroups.map((group, i) => (
            <UnitCard
              key={group.label}
              label={group.label}
              count={group.items.length}
              onClick={() => navigate(`/exam-prep/${subject.id}?unit=${i + 1}`)}
            />
          ))}
        </div>
      ) : isGrouped ? (
        <div className="flex flex-col gap-8">
          {definedGroups.map((group) => (
            <section key={group.label}>
              <h2 className="mb-3 font-display text-h3 font-semibold text-ink-primary">{group.label}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.items.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    onClick={() => navigate(`/exam-prep/${subject.id}/${topic.id}`)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : isRegionGrouped ? (
        <div className="flex flex-col gap-8">
          {regionGroups.map((group) => (
            <section key={group.label}>
              <h2 className="mb-3 font-display text-h3 font-semibold text-ink-primary">{group.label}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.items.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    label={[topic.category, topic.eventDate].filter(Boolean).join(' \u00b7 ') || 'Current Affairs'}
                    onClick={() => navigate(`/exam-prep/${subject.id}/${topic.id}`)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {topics.map((topic, i) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              label={`${i + 1}. Syllabus topic`}
              onClick={() => navigate(`/exam-prep/${subject.id}/${topic.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
