"use client";

import { type ReactNode, useId, useState } from "react";
import { DndContext, type DragEndEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BadgeCheck,
  BookCopy,
  Check,
  CheckCircle2,
  ClipboardList,
  Clapperboard,
  Files,
  FlaskConical,
  Globe2,
  LibraryBig,
  Mic,
  Newspaper,
  Quote,
  Radar,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Tags,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import type { ReliabilityRadarPoint } from "@/components/reliability-radar";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const ReliabilityRadar = dynamic(
  () => import("@/components/reliability-radar").then((mod) => mod.ReliabilityRadar),
  {
    ssr: false,
  },
);

type Tone = "default" | "credible" | "caution" | "weak" | "destructive";
type SourceKind = "Primary" | "Secondary" | "Tertiary";
type ApaSlotId = "author" | "year" | "title" | "source" | "detail";
type CredibilityQuestionId =
  | "identified"
  | "expertise"
  | "evidence"
  | "details"
  | "objective";
type CraapCriterionId = "currency" | "relevance" | "authority" | "accuracy" | "purpose";
type DecisionOutcome = "acceptable" | "caution" | "weak" | "low";

type ModuleCard = {
  id: string;
  title: string;
  summary: string;
  cta: string;
  icon: LucideIcon;
};

type ApaSlot = {
  id: ApaSlotId;
  label: string;
  sourceLabel: string;
  value: string;
};

type ApaExample = {
  id: string;
  type: string;
  helper: string;
  citation: string;
  choiceOrder: ApaSlotId[];
  slots: ApaSlot[];
};

type SourceTypeCard = {
  id: string;
  title: string;
  descriptor: string;
  kind: SourceKind;
  icon: LucideIcon;
};

type SourceTypeSet = {
  id: string;
  title: string;
  workedExample: string;
  cards: SourceTypeCard[];
};

type CredibilityExample = {
  id: string;
  label: string;
  description: string;
  explanation: string;
  preview: {
    source: string;
    author: string;
    date: string;
    references: string;
    purpose: string;
  };
  answers: Record<CredibilityQuestionId, boolean>;
};

type CraapExample = {
  id: string;
  label: string;
  description: string;
  explanation: string;
  notes: string[];
  scores: Record<CraapCriterionId, number>;
};

type DecisionTreeExample = {
  id: string;
  label: string;
  description: string;
  explanation: string;
  preview: {
    author: string;
    credentials: string;
    citations: string;
    recency: string;
    purpose: string;
  };
  answers: boolean[];
};

const MODULE_CARDS: ModuleCard[] = [
  {
    id: "apa-builder",
    title: "APA Reference Builder",
    summary: "Turn source details into a polished APA citation with color-coded placeholders.",
    cta: "Start APA Builder",
    icon: Quote,
  },
  {
    id: "source-types",
    title: "Source Types Game",
    summary: "Drag source cards into Primary, Secondary, and Tertiary zones.",
    cta: "Play Source Types Game",
    icon: Tags,
  },
  {
    id: "credibility-checker",
    title: "Credible Source Checker",
    summary: "Answer five quick checks to estimate whether a source is trustworthy.",
    cta: "Check Source Credibility",
    icon: ShieldCheck,
  },
  {
    id: "craap-test",
    title: "CRAAP Radar Test",
    summary: "Score a source for Currency, Relevance, Authority, Accuracy, and Purpose.",
    cta: "Try CRAAP Radar Test",
    icon: Radar,
  },
  {
    id: "website-evaluation",
    title: "Website Evaluation",
    summary: "Follow a decision tree to decide whether a website belongs in a school project.",
    cta: "Evaluate a Website",
    icon: Globe2,
  },
];

const ALL_APA_SLOT_IDS: ApaSlotId[] = ["author", "year", "title", "source", "detail"];

const APA_SLOT_STYLES: Record<ApaSlotId, string> = {
  author:
    "bg-[color:var(--apa-author-bg)] text-[color:var(--apa-author-ink)] ring-[color:var(--apa-author-ring)]",
  year:
    "bg-[color:var(--apa-year-bg)] text-[color:var(--apa-year-ink)] ring-[color:var(--apa-year-ring)]",
  title:
    "bg-[color:var(--apa-title-bg)] text-[color:var(--apa-title-ink)] ring-[color:var(--apa-title-ring)]",
  source:
    "bg-[color:var(--apa-source-bg)] text-[color:var(--apa-source-ink)] ring-[color:var(--apa-source-ring)]",
  detail:
    "bg-[color:var(--apa-detail-bg)] text-[color:var(--apa-detail-ink)] ring-[color:var(--apa-detail-ring)]",
};

const APA_WORKED_EXAMPLE = {
  source: "National Geographic Education",
  citation:
    "Garcia, M. (2023). Ocean plastics and coastal health. National Geographic Education.",
  note: "Author, year, title, and source always stay in that order.",
};

const APA_EXAMPLES: ApaExample[] = [
  {
    id: "apa-website",
    type: "Website",
    helper: "Institution as author, recent year, site title, then the URL.",
    citation:
      "World Health Organization. (2022). Climate change and health. WHO. https://www.who.int",
    choiceOrder: ["title", "source", "author", "detail", "year"],
    slots: [
      {
        id: "author",
        label: "Author",
        sourceLabel: "Author",
        value: "World Health Organization",
      },
      {
        id: "year",
        label: "Year",
        sourceLabel: "Year",
        value: "2022",
      },
      {
        id: "title",
        label: "Title",
        sourceLabel: "Title",
        value: "Climate change and health",
      },
      {
        id: "source",
        label: "Source",
        sourceLabel: "Website",
        value: "WHO",
      },
      {
        id: "detail",
        label: "URL",
        sourceLabel: "URL",
        value: "https://www.who.int",
      },
    ],
  },
  {
    id: "apa-book",
    type: "Book",
    helper: "Books stop after the publisher, so there is no URL box for this one.",
    citation: "Brown, P. (2019). Business research methods. Oxford University Press.",
    choiceOrder: ["source", "author", "title", "year"],
    slots: [
      {
        id: "author",
        label: "Author",
        sourceLabel: "Author",
        value: "Brown, P.",
      },
      {
        id: "year",
        label: "Year",
        sourceLabel: "Year",
        value: "2019",
      },
      {
        id: "title",
        label: "Title",
        sourceLabel: "Title",
        value: "Business research methods",
      },
      {
        id: "source",
        label: "Publisher",
        sourceLabel: "Publisher",
        value: "Oxford University Press",
      },
    ],
  },
  {
    id: "apa-journal",
    type: "Journal Article",
    helper: "Journal title comes before the volume, issue, and page range.",
    citation:
      "Smith, J. (2020). Digital transformation in financial markets. Journal of Finance, 45(2), 120–135.",
    choiceOrder: ["detail", "year", "source", "author", "title"],
    slots: [
      {
        id: "author",
        label: "Author",
        sourceLabel: "Author",
        value: "Smith, J.",
      },
      {
        id: "year",
        label: "Year",
        sourceLabel: "Year",
        value: "2020",
      },
      {
        id: "title",
        label: "Title",
        sourceLabel: "Title",
        value: "Digital transformation in financial markets",
      },
      {
        id: "source",
        label: "Journal",
        sourceLabel: "Journal",
        value: "Journal of Finance",
      },
      {
        id: "detail",
        label: "Volume / Pages",
        sourceLabel: "Volume / Issue / Pages",
        value: "45(2), 120–135",
      },
    ],
  },
];

const SOURCE_KIND_INFO: Record<
  SourceKind,
  { definition: string; accent: string; cardAccent: string }
> = {
  Primary: {
    definition: "Original evidence or direct data",
    accent: "from-[color:var(--accent-blue)]/18 to-white",
    cardAccent: "ring-[color:var(--accent-blue)]/20",
  },
  Secondary: {
    definition: "Analysis or interpretation of original information",
    accent: "from-[color:var(--accent-purple)]/18 to-white",
    cardAccent: "ring-[color:var(--accent-purple)]/20",
  },
  Tertiary: {
    definition: "Summarized or compiled information",
    accent: "from-[color:var(--accent-gold)]/18 to-white",
    cardAccent: "ring-[color:var(--accent-gold)]/20",
  },
};

const SOURCE_TYPE_SETS: SourceTypeSet[] = [
  {
    id: "source-set-1",
    title: "Set 1",
    workedExample: "Worked example: A museum artifact photo is Primary because it is direct evidence.",
    cards: [
      {
        id: "interview",
        title: "Interview transcript",
        descriptor: "Recorded answers from a witness",
        kind: "Primary",
        icon: Mic,
      },
      {
        id: "research-article",
        title: "Research article",
        descriptor: "Analyzes findings from a study",
        kind: "Secondary",
        icon: Newspaper,
      },
      {
        id: "encyclopedia",
        title: "Encyclopedia entry",
        descriptor: "Quick summary for reference",
        kind: "Tertiary",
        icon: LibraryBig,
      },
    ],
  },
  {
    id: "source-set-2",
    title: "Set 2",
    workedExample: "Worked example: A raw poll spreadsheet is Primary because the numbers are original data.",
    cards: [
      {
        id: "survey",
        title: "Survey data",
        descriptor: "Responses collected directly from participants",
        kind: "Primary",
        icon: ClipboardList,
      },
      {
        id: "documentary-analysis",
        title: "Documentary analysis",
        descriptor: "Interprets evidence from a film",
        kind: "Secondary",
        icon: Clapperboard,
      },
      {
        id: "textbook",
        title: "Textbook chapter",
        descriptor: "Summarized background knowledge",
        kind: "Tertiary",
        icon: BookCopy,
      },
    ],
  },
  {
    id: "source-set-3",
    title: "Set 3",
    workedExample: "Worked example: Original lab notes stay Primary because they document the first observation.",
    cards: [
      {
        id: "lab-results",
        title: "Lab experiment results",
        descriptor: "Original measurements from the experiment",
        kind: "Primary",
        icon: FlaskConical,
      },
      {
        id: "literature-review",
        title: "Literature review",
        descriptor: "Compares many prior studies",
        kind: "Secondary",
        icon: Files,
      },
      {
        id: "wikipedia",
        title: "Wikipedia page",
        descriptor: "Compiled overview with links outward",
        kind: "Tertiary",
        icon: Globe2,
      },
    ],
  },
];

const CREDIBILITY_QUESTIONS: { id: CredibilityQuestionId; text: string }[] = [
  { id: "identified", text: "Is the author or organization identified?" },
  { id: "expertise", text: "Does the author have relevant expertise?" },
  { id: "evidence", text: "Are claims supported by evidence or references?" },
  { id: "details", text: "Are publication details clear?" },
  { id: "objective", text: "Is the information presented objectively?" },
];

const CREDIBILITY_WORKED_EXAMPLE = {
  label: "Worked example",
  result: "Strong credible source",
  why: "A government science page names the institution, shows a date, and links to evidence.",
};

const CREDIBILITY_EXAMPLES: CredibilityExample[] = [
  {
    id: "credibility-strong",
    label: "Institutional article",
    description: "A public-health explainer from a well-known agency.",
    explanation:
      "This source has a named institution, recent publication date, and supporting evidence.",
    preview: {
      source: "CDC public health article",
      author: "CDC",
      date: "2024",
      references: "Yes",
      purpose: "Inform",
    },
    answers: {
      identified: true,
      expertise: true,
      evidence: true,
      details: true,
      objective: true,
    },
  },
  {
    id: "credibility-moderate",
    label: "Student opinion blog",
    description: "A named student journalist comments on a current issue.",
    explanation:
      "This source names the writer and gives publication details, but the expertise and objectivity are limited.",
    preview: {
      source: "Campus news opinion blog",
      author: "Maya Lee, student journalist",
      date: "2023",
      references: "A few links",
      purpose: "Discuss / opinion",
    },
    answers: {
      identified: true,
      expertise: false,
      evidence: true,
      details: true,
      objective: false,
    },
  },
  {
    id: "credibility-weak",
    label: "Anonymous article",
    description: "A dramatic article without a clear publisher or references.",
    explanation:
      "There is no named author, no date, and no evidence, so the source is unreliable for school research.",
    preview: {
      source: "Anonymous website article",
      author: "Not shown",
      date: "Unknown",
      references: "None",
      purpose: "Persuade emotionally",
    },
    answers: {
      identified: false,
      expertise: false,
      evidence: false,
      details: false,
      objective: false,
    },
  },
];

const CRAAP_CRITERIA: {
  id: CraapCriterionId;
  label: string;
  low: string;
  high: string;
  short: string;
}[] = [
  { id: "currency", label: "Currency", low: "outdated", high: "very recent", short: "Currency" },
  {
    id: "relevance",
    label: "Relevance",
    low: "not useful for the topic",
    high: "very useful for the topic",
    short: "Relevance",
  },
  {
    id: "authority",
    label: "Authority",
    low: "unknown or weak author",
    high: "recognized expert or institution",
    short: "Authority",
  },
  {
    id: "accuracy",
    label: "Accuracy",
    low: "no evidence",
    high: "solid evidence and references",
    short: "Accuracy",
  },
  {
    id: "purpose",
    label: "Purpose",
    low: "strongly biased or persuasive",
    high: "objective and informative",
    short: "Purpose",
  },
];

const CRAAP_WORKED_EXAMPLE = {
  title: "Worked example",
  summary:
    "A library database summary earns a broad, balanced radar shape because it is current, relevant, and sourced.",
};

const CRAAP_EXAMPLES: CraapExample[] = [
  {
    id: "craap-strong",
    label: "Strong academic source",
    description: "University research page on climate policy",
    explanation: "Large and balanced shapes usually belong to stronger sources.",
    notes: ["Updated by a university center", "Links to policy briefs and citations"],
    scores: {
      currency: 5,
      relevance: 4,
      authority: 5,
      accuracy: 5,
      purpose: 4,
    },
  },
  {
    id: "craap-mixed",
    label: "Mixed source",
    description: "Popular news article summarizing a study",
    explanation: "A useful source can still be uneven if the authority and evidence are only moderate.",
    notes: ["Recent headline", "Summarizes a study for a general audience"],
    scores: {
      currency: 5,
      relevance: 4,
      authority: 3,
      accuracy: 3,
      purpose: 3,
    },
  },
  {
    id: "craap-weak",
    label: "Weak source",
    description: "Anonymous blog post with claims and no references",
    explanation: "Small or uneven radar shapes usually signal weak evidence or bias.",
    notes: ["No byline", "No supporting references"],
    scores: {
      currency: 2,
      relevance: 3,
      authority: 1,
      accuracy: 1,
      purpose: 1,
    },
  },
];

const TREE_QUESTIONS = [
  "Is the author identified?",
  "Are credentials or expertise provided?",
  "Are sources or data cited?",
  "Is the information recent and relevant?",
  "Is the purpose mainly informative rather than manipulative?",
] as const;

const DECISION_TREE_WORKED_EXAMPLE = {
  label: "Worked example",
  path: "Author yes → Credentials yes → Sources yes → Recent no",
  result: "Weak academic source",
};

const DECISION_TREE_EXAMPLES: DecisionTreeExample[] = [
  {
    id: "tree-good",
    label: "Good website",
    description: "A science education site with named authors and clear citations.",
    explanation: "Every checkpoint is satisfied, so this website is acceptable for a school assignment.",
    preview: {
      author: "Yes",
      credentials: "Yes",
      citations: "Yes",
      recency: "Yes",
      purpose: "Informative",
    },
    answers: [true, true, true, true, true],
  },
  {
    id: "tree-mixed",
    label: "Mixed website",
    description: "A named author writes clearly but no credentials are shown.",
    explanation: "The missing expertise cue means this site should be used with caution.",
    preview: {
      author: "Yes",
      credentials: "No",
      citations: "Yes",
      recency: "Yes",
      purpose: "Mostly informative",
    },
    answers: [true, false],
  },
  {
    id: "tree-weak",
    label: "Weak website",
    description: "A flashy page without a visible author.",
    explanation: "If the author is missing at the start, the site is low credibility immediately.",
    preview: {
      author: "No",
      credentials: "Unknown",
      citations: "No",
      recency: "Unknown",
      purpose: "Manipulative",
    },
    answers: [false],
  },
];

function buildEmptyApaSelections() {
  return ALL_APA_SLOT_IDS.reduce<Record<ApaSlotId, ApaSlotId | null>>((acc, slotId) => {
    acc[slotId] = null;
    return acc;
  }, {} as Record<ApaSlotId, ApaSlotId | null>);
}

function buildEmptyCredibilityAnswers() {
  return CREDIBILITY_QUESTIONS.reduce<Record<CredibilityQuestionId, boolean | null>>(
    (acc, question) => {
      acc[question.id] = null;
      return acc;
    },
    {
      identified: null,
      expertise: null,
      evidence: null,
      details: null,
      objective: null,
    },
  );
}

function buildEmptyCraapRatings() {
  return CRAAP_CRITERIA.reduce<Record<CraapCriterionId, number | null>>((acc, criterion) => {
    acc[criterion.id] = null;
    return acc;
  }, {
    currency: null,
    relevance: null,
    authority: null,
    accuracy: null,
    purpose: null,
  });
}

function surfaceToneClasses(tone: Tone) {
  switch (tone) {
    case "credible":
      return "border-[color:var(--success)]/30 bg-[color:var(--badge-green)]";
    case "caution":
      return "border-[color:var(--warning)]/35 bg-[color:var(--badge-yellow)]";
    case "weak":
      return "border-[color:var(--weak)]/35 bg-[color:var(--badge-orange)]";
    case "destructive":
      return "border-[color:var(--danger)]/35 bg-[color:var(--badge-red)]";
    default:
      return "border-[color:var(--line)] bg-[color:var(--panel)]";
  }
}

function textToneClasses(tone: Tone) {
  switch (tone) {
    case "credible":
      return "text-[color:var(--success-strong)]";
    case "caution":
      return "text-[color:var(--warning-strong)]";
    case "weak":
      return "text-[color:var(--weak-strong)]";
    case "destructive":
      return "text-[color:var(--danger-strong)]";
    default:
      return "text-[color:var(--accent-blue-strong)]";
  }
}

function outcomeBadgeVariant(outcome: DecisionOutcome): Tone {
  if (outcome === "acceptable") {
    return "credible";
  }

  if (outcome === "weak") {
    return "weak";
  }

  if (outcome === "low") {
    return "destructive";
  }

  return "caution";
}

function getCredibilityResult(yesCount: number) {
  if (yesCount === 5) {
    return { tone: "credible" as const, label: "Strong credible source" };
  }

  if (yesCount >= 3) {
    return { tone: "caution" as const, label: "Moderate credibility" };
  }

  return { tone: "destructive" as const, label: "Low credibility" };
}

function getCraapTone(average: number): Tone {
  if (average >= 4.2) {
    return "credible";
  }

  if (average >= 3) {
    return "caution";
  }

  return "destructive";
}

function getDecisionOutcome(path: boolean[]): DecisionOutcome | null {
  if (path.length === 0) {
    return null;
  }

  if (!path[0]) {
    return "low";
  }

  if (path.length === 1) {
    return null;
  }

  if (!path[1]) {
    return "caution";
  }

  if (path.length === 2) {
    return null;
  }

  if (!path[2]) {
    return "caution";
  }

  if (path.length === 3) {
    return null;
  }

  if (!path[3]) {
    return "weak";
  }

  if (path.length === 4) {
    return null;
  }

  if (!path[4]) {
    return "caution";
  }

  return "acceptable";
}

function getDecisionBadge(outcome: DecisionOutcome) {
  if (outcome === "acceptable") {
    return "Trusted";
  }

  if (outcome === "low") {
    return "Not reliable";
  }

  return "Caution";
}

function getSourceMasterMessage(score: number) {
  if (score <= 1) {
    return "Keep practicing";
  }

  if (score === 2) {
    return "Almost there";
  }

  return "Source master";
}

function celebrate() {
  void import("canvas-confetti").then(({ default: confetti }) => {
    confetti({
      particleCount: 120,
      spread: 72,
      origin: { y: 0.62 },
      colors: ["#5D8FD8", "#E7B559", "#5A9B75", "#D3664A", "#8B7BD1"],
    });
  });
}

function SectionShell({
  id,
  title,
  instruction,
  icon: Icon,
  progressValue,
  progressLabel,
  children,
}: {
  id: string;
  title: string;
  instruction: string;
  icon: LucideIcon;
  progressValue: number;
  progressLabel: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      id={id}
      className="scroll-mt-32"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="overflow-hidden bg-white/86">
        <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--accent-blue),var(--accent-gold),var(--accent-green))]" />
        <CardHeader className="gap-6 border-b border-[color:var(--line)]/80 pb-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex size-14 items-center justify-center rounded-[22px] bg-[linear-gradient(135deg,rgba(93,143,216,0.18),rgba(255,255,255,0.95))] text-[color:var(--accent-blue-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
                <Icon className="size-7" />
              </div>
              <div className="space-y-2">
                <Badge variant="default">Mini challenge</Badge>
                <CardTitle className="font-display text-3xl leading-tight sm:text-[2.35rem]">
                  {title}
                </CardTitle>
                <CardDescription className="max-w-2xl text-base text-[color:var(--muted-ink)]">
                  {instruction}
                </CardDescription>
              </div>
            </div>
            <div className="w-full max-w-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                <span>Progress</span>
                <span>{progressLabel}</span>
              </div>
              <Progress value={progressValue} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">{children}</CardContent>
      </Card>
    </motion.section>
  );
}

function ModuleActions({
  onReset,
  onNext,
}: {
  onReset: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="secondary" onClick={onReset}>
        <RefreshCcw className="size-4" />
        Reset
      </Button>
      <Button variant="outline" onClick={onNext}>
        Next example
        <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}

function WorkedExampleCard({
  eyebrow,
  title,
  description,
  tone = "default",
}: {
  eyebrow: string;
  title: string;
  description: string;
  tone?: Tone;
}) {
  return (
    <Card className={cn("border px-5 py-5", surfaceToneClasses(tone))}>
      <div className="space-y-2">
        <Badge variant={tone === "default" ? "outline" : tone}>{eyebrow}</Badge>
        <p className="font-semibold text-[color:var(--ink)]">{title}</p>
        <p className="text-sm text-[color:var(--muted-ink)]">{description}</p>
      </div>
    </Card>
  );
}

function HeroPreview() {
  const previewData: ReliabilityRadarPoint[] = [
    { criterion: "Currency", student: 5, target: 5 },
    { criterion: "Relevance", student: 4, target: 4 },
    { criterion: "Authority", student: 4, target: 4 },
    { criterion: "Accuracy", student: 5, target: 5 },
    { criterion: "Purpose", student: 4, target: 4 },
  ];

  return (
    <div className="relative">
      <div className="absolute -left-8 top-12 hidden size-24 rounded-full bg-[color:var(--badge-green)] blur-2xl md:block" />
      <div className="absolute -right-6 bottom-2 hidden size-24 rounded-full bg-[color:var(--badge-blue)] blur-2xl md:block" />
      <div className="grid gap-4 sm:grid-cols-2">
        <motion.div
          whileHover={{ y: -6, rotate: -1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <Card className="h-full bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(244,248,255,0.96))] p-5">
            <div className="flex items-center gap-3 text-[color:var(--accent-blue-strong)]">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[color:var(--badge-blue)]">
                <Search className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  Detect
                </p>
                <p className="font-semibold text-[color:var(--ink)]">Credibility clues</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-[color:var(--panel)] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  Citation preview
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className={cn("rounded-full px-3 py-1 font-bold ring-1", APA_SLOT_STYLES.author)}>
                    Author
                  </span>
                  <span className={cn("rounded-full px-3 py-1 font-bold ring-1", APA_SLOT_STYLES.year)}>
                    Year
                  </span>
                  <span className={cn("rounded-full px-3 py-1 font-bold ring-1", APA_SLOT_STYLES.title)}>
                    Title
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[color:var(--badge-yellow)] px-4 py-3">
                <div>
                  <p className="font-semibold text-[color:var(--ink)]">Quick source check</p>
                  <p className="text-sm text-[color:var(--muted-ink)]">Authority + evidence + purpose</p>
                </div>
                <ShieldCheck className="size-6 text-[color:var(--warning-strong)]" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          whileHover={{ y: -6, rotate: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <Card className="h-full bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(250,246,255,0.95))] p-5">
            <div className="flex items-center gap-3 text-[color:var(--accent-purple-strong)]">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[color:var(--badge-blue)]">
                <Radar className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  Rate
                </p>
                <p className="font-semibold text-[color:var(--ink)]">Reliability shape</p>
              </div>
            </div>
            <div className="mt-5 h-44">
              <ReliabilityRadar data={previewData} compact />
            </div>
            <div className="mt-2 flex items-center gap-3 rounded-2xl bg-[color:var(--badge-green)] px-4 py-3">
              <BadgeCheck className="size-5 text-[color:var(--success-strong)]" />
              <div>
                <p className="font-semibold text-[color:var(--ink)]">Mini-game feel</p>
                <p className="text-sm text-[color:var(--muted-ink)]">Cards, motion, and instant feedback</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function Meter({
  value,
  max,
  tone,
  label,
}: {
  value: number;
  max: number;
  tone: Tone;
  label: string;
}) {
  const gradientId = useId();
  const percent = (value / max) * 100;
  const angle = 180 - (value / max) * 180;
  const radians = (Math.PI * angle) / 180;
  const needleX = 60 + 34 * Math.cos(radians);
  const needleY = 60 - 34 * Math.sin(radians);

  let startColor = "var(--accent-blue)";
  let endColor = "var(--accent-blue-strong)";

  if (tone === "credible") {
    startColor = "var(--success)";
    endColor = "var(--success-strong)";
  } else if (tone === "caution") {
    startColor = "var(--warning)";
    endColor = "var(--warning-strong)";
  } else if (tone === "weak") {
    startColor = "var(--weak)";
    endColor = "var(--weak-strong)";
  } else if (tone === "destructive") {
    startColor = "var(--danger)";
    endColor = "var(--danger-strong)";
  }

  return (
    <div className="mx-auto w-full max-w-xs">
      <svg viewBox="0 0 120 78" className="w-full">
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>
        <path
          d="M10 60 A50 50 0 0 1 110 60"
          fill="none"
          stroke="rgba(61,76,96,0.14)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <motion.path
          d="M10 60 A50 50 0 0 1 110 60"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="12"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${percent} 100`}
          initial={{ strokeDasharray: "0 100" }}
          animate={{ strokeDasharray: `${percent} 100` }}
          transition={{ duration: 0.5 }}
        />
        <motion.line
          x1="60"
          y1="60"
          x2={needleX}
          y2={needleY}
          stroke="var(--ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
          initial={{ x2: 60, y2: 60 }}
          animate={{ x2: needleX, y2: needleY }}
          transition={{ duration: 0.45 }}
        />
        <circle cx="60" cy="60" r="4.5" fill="var(--ink)" />
      </svg>
      <div className="-mt-3 text-center">
        <p className="text-4xl font-semibold text-[color:var(--ink)]">{value}</p>
        <p className={cn("mt-1 text-sm font-semibold", textToneClasses(tone))}>{label}</p>
      </div>
    </div>
  );
}

function DraggableSourceCard({
  card,
  isRejected,
}: {
  card: SourceTypeCard;
  isRejected: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
  });

  return (
    <motion.div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.68 : 1,
      }}
      animate={isRejected ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      {...listeners}
      {...attributes}
      className={cn(
        "cursor-grab rounded-[24px] border bg-white px-4 py-4 shadow-[0_16px_32px_rgba(35,53,90,0.08)] transition-all active:cursor-grabbing",
        isRejected
          ? "border-[color:var(--danger)] bg-[color:var(--badge-red)]"
          : "border-[color:var(--line)] hover:-translate-y-1 hover:border-[color:var(--accent-blue)]/35",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-[color:var(--panel)] text-[color:var(--accent-blue-strong)]">
          <card.icon className="size-5" />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-[color:var(--ink)]">{card.title}</p>
          <p className="text-sm text-[color:var(--muted-ink)]">{card.descriptor}</p>
        </div>
      </div>
    </motion.div>
  );
}

function DropZone({
  kind,
  assignedCard,
}: {
  kind: SourceKind;
  assignedCard?: SourceTypeCard;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: kind });
  const info = SOURCE_KIND_INFO[kind];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-[220px] rounded-[28px] border border-dashed p-5 transition-all",
        assignedCard
          ? "border-[color:var(--success)] bg-[color:var(--badge-green)]"
          : isOver
            ? "border-[color:var(--accent-blue)] bg-[color:var(--badge-blue)]"
            : "border-[color:var(--line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(249,250,253,0.95))]",
      )}
    >
      <div className={cn("rounded-[22px] bg-gradient-to-b p-4", info.accent)}>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
          {kind}
        </p>
        <p className="mt-2 text-sm text-[color:var(--muted-ink)]">{info.definition}</p>
      </div>
      <div className="mt-4">
        {assignedCard ? (
          <div
            className={cn(
              "rounded-[22px] bg-white px-4 py-4 shadow-[0_16px_30px_rgba(35,53,90,0.09)] ring-1",
              info.cardAccent,
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[color:var(--badge-green)] text-[color:var(--success-strong)]">
                <assignedCard.icon className="size-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-[color:var(--ink)]">{assignedCard.title}</p>
                  <CheckCircle2 className="size-4 text-[color:var(--success-strong)]" />
                </div>
                <p className="text-sm text-[color:var(--muted-ink)]">{assignedCard.descriptor}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="rounded-[22px] border border-dashed border-[color:var(--line)]/80 px-4 py-8 text-center text-sm text-[color:var(--muted-ink)]">
            Drop the matching source card here.
          </p>
        )}
      </div>
    </div>
  );
}

export function SourceDetectiveLab() {
  return (
    <div className="relative isolate overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_top_left,rgba(93,143,216,0.18),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,123,209,0.16),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.72),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-12rem] top-40 size-[26rem] rounded-full bg-[color:var(--badge-blue)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8rem] top-[34rem] size-[20rem] rounded-full bg-[color:var(--badge-yellow)] blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <header className="sticky top-4 z-40 mb-8">
          <div className="overflow-x-auto rounded-full border border-white/70 bg-white/78 px-3 py-3 shadow-[0_18px_50px_rgba(35,53,90,0.14)] backdrop-blur-md">
            <nav className="flex min-w-max items-center justify-between gap-5">
              <a
                href="#home"
                className="flex items-center gap-3 rounded-full px-3 py-2 transition hover:bg-[color:var(--panel)]"
              >
                <div className="flex size-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,rgba(93,143,216,0.2),rgba(90,155,117,0.18))] text-[color:var(--accent-blue-strong)]">
                  <Search className="size-5" />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold leading-none">Source Detective Lab</p>
                  <p className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                    Media literacy
                  </p>
                </div>
              </a>
              <div className="flex items-center gap-1">
                <a href="#home" className="rounded-full px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:bg-[color:var(--panel)]">
                  Home
                </a>
                {MODULE_CARDS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="rounded-full px-4 py-2 text-sm font-semibold text-[color:var(--muted-ink)] transition hover:bg-[color:var(--panel)] hover:text-[color:var(--ink)]"
                  >
                    {item.title.replace("Builder", "").replace("Game", "").replace("Test", "")}
                  </a>
                ))}
              </div>
            </nav>
          </div>
        </header>

        <main className="space-y-8">
          <section
            id="home"
            className="scroll-mt-32 overflow-hidden rounded-[36px] border border-white/70 bg-white/84 px-6 py-8 shadow-[0_24px_70px_rgba(35,53,90,0.14)] backdrop-blur-sm sm:px-8 sm:py-10"
          >
            <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
              <div className="space-y-6">
                <Badge variant="default" className="w-fit">
                  Interactive literacy lab
                </Badge>
                <div className="space-y-4">
                  <h1 className="font-display text-5xl leading-none text-[color:var(--ink)] sm:text-6xl lg:text-7xl">
                    Source Detective Lab
                  </h1>
                  <p className="max-w-2xl text-lg leading-8 text-[color:var(--muted-ink)] sm:text-xl">
                    Learn how to spot credible sources and cite them like a pro.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {MODULE_CARDS.map((item, index) => (
                    <Button
                      key={item.id}
                      asChild
                      size="lg"
                      variant={index === 0 ? "default" : "secondary"}
                    >
                      <a href={`#${item.id}`}>
                        <item.icon className="size-4" />
                        {item.cta}
                      </a>
                    </Button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-sm">
                  <div className="rounded-full bg-[color:var(--badge-blue)] px-4 py-2 font-semibold text-[color:var(--badge-blue-ink)]">
                    5 interactive modules
                  </div>
                  <div className="rounded-full bg-[color:var(--badge-green)] px-4 py-2 font-semibold text-[color:var(--badge-green-ink)]">
                    Instant corrective feedback
                  </div>
                  <div className="rounded-full bg-[color:var(--badge-yellow)] px-4 py-2 font-semibold text-[color:var(--badge-yellow-ink)]">
                    Front-end only, Vercel-ready
                  </div>
                </div>
              </div>
              <HeroPreview />
            </div>

            <Separator className="my-8" />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {MODULE_CARDS.map((item, index) => (
                <motion.a
                  key={item.id}
                  href={`#${item.id}`}
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                >
                  <Card className="h-full px-5 py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-4">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-[color:var(--panel)] text-[color:var(--accent-blue-strong)]">
                          <item.icon className="size-5" />
                        </div>
                        <div className="space-y-2">
                          <p className="font-semibold text-[color:var(--ink)]">{item.title}</p>
                          <p className="text-sm text-[color:var(--muted-ink)]">{item.summary}</p>
                        </div>
                      </div>
                      <div className="rounded-full bg-[color:var(--badge-blue)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--badge-blue-ink)]">
                        0{index + 1}
                      </div>
                    </div>
                  </Card>
                </motion.a>
              ))}
            </div>
          </section>

          <ApaReferenceBuilder />
          <SourceTypesGame />
          <CredibilityChecker />
          <CraapRadarTest />
          <WebsiteDecisionTree />
        </main>

        <footer className="mt-8 rounded-[32px] border border-white/70 bg-white/78 px-6 py-6 text-center text-sm text-[color:var(--muted-ink)] shadow-[0_18px_40px_rgba(35,53,90,0.1)] backdrop-blur-sm">
          Created to help students learn how to use credible sources and APA referencing
        </footer>
      </div>
    </div>
  );
}

function ApaReferenceBuilder() {
  const [exampleIndex, setExampleIndex] = useState(0);
  const example = APA_EXAMPLES[exampleIndex];

  return (
    <SectionShell
      id="apa-builder"
      title="APA Reference Builder"
      instruction="Click a placeholder, then place the correct source part into the citation builder."
      icon={Quote}
      progressValue={((exampleIndex + 1) / APA_EXAMPLES.length) * 100}
      progressLabel={`Example ${exampleIndex + 1} of ${APA_EXAMPLES.length}`}
    >
      <div className="space-y-6">
        <WorkedExampleCard
          eyebrow="Worked example"
          title={APA_WORKED_EXAMPLE.citation}
          description={APA_WORKED_EXAMPLE.note}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={example.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
          >
            <ApaExercise
              example={example}
              onNext={() => setExampleIndex((current) => (current + 1) % APA_EXAMPLES.length)}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </SectionShell>
  );
}

function ApaExercise({
  example,
  onNext,
}: {
  example: ApaExample;
  onNext: () => void;
}) {
  const [showHint, setShowHint] = useState(true);
  const [selections, setSelections] = useState<Record<ApaSlotId, ApaSlotId | null>>(
    buildEmptyApaSelections,
  );
  const [activeSlot, setActiveSlot] = useState<ApaSlotId | null>(example.slots[0].id);

  const matchedCount = example.slots.filter((slot) => selections[slot.id] === slot.id).length;
  const allFilled = example.slots.every((slot) => selections[slot.id] !== null);
  const allCorrect = matchedCount === example.slots.length;

  function handleChoice(choiceId: ApaSlotId) {
    if (!activeSlot) {
      return;
    }

    const nextSelections = { ...selections };

    for (const slotId of ALL_APA_SLOT_IDS) {
      if (nextSelections[slotId] === choiceId) {
        nextSelections[slotId] = null;
      }
    }

    nextSelections[activeSlot] = choiceId;
    const nextMatchedCount = example.slots.filter((slot) => nextSelections[slot.id] === slot.id).length;
    const nextEmptySlot = example.slots.find((slot) => nextSelections[slot.id] === null);

    setSelections(nextSelections);
    setActiveSlot(nextEmptySlot?.id ?? activeSlot);

    if (nextMatchedCount === example.slots.length && matchedCount !== example.slots.length) {
      celebrate();
    }
  }

  function resetExample() {
    setSelections(buildEmptyApaSelections());
    setActiveSlot(example.slots[0].id);
  }

  const usedChoices = new Set(
    Object.values(selections).filter((value): value is ApaSlotId => value !== null),
  );

  return (
    <div className="grid gap-4 xl:grid-cols-[0.95fr_1.2fr_0.72fr]">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">{example.type} source</CardTitle>
              <CardDescription>{example.helper}</CardDescription>
            </div>
            <Badge variant="outline">{matchedCount}/{example.slots.length} matched</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {example.slots.map((slot) => (
            <div
              key={slot.id}
              className={cn(
                "rounded-[22px] border px-4 py-4 transition-colors",
                showHint
                  ? APA_SLOT_STYLES[slot.id]
                  : "border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--ink)] ring-1 ring-transparent",
              )}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-current/70">
                {slot.sourceLabel}
              </p>
              <p className="mt-1 font-semibold text-current">{slot.value}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="h-full">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">Build the APA citation</CardTitle>
              <CardDescription>Place each colored part in the correct order.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setShowHint((current) => !current)}>
              {showHint ? "Hide hint" : "Show hint"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-[28px] bg-[color:var(--panel)] px-5 py-5">
            <div className="text-center text-sm font-semibold uppercase tracking-[0.32em] text-[color:var(--muted-ink)]">
              References
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-base leading-8 text-[color:var(--ink)] sm:text-lg">
              {renderApaBuilderSlot({
                slot: example.slots.find((item) => item.id === "author"),
                selectedId: selections.author,
                activeSlot,
                setActiveSlot,
                example,
              })}
              <span>(</span>
              {renderApaBuilderSlot({
                slot: example.slots.find((item) => item.id === "year"),
                selectedId: selections.year,
                activeSlot,
                setActiveSlot,
                example,
              })}
              <span>).</span>
              {renderApaBuilderSlot({
                slot: example.slots.find((item) => item.id === "title"),
                selectedId: selections.title,
                activeSlot,
                setActiveSlot,
                example,
              })}
              <span>.</span>
              {renderApaBuilderSlot({
                slot: example.slots.find((item) => item.id === "source"),
                selectedId: selections.source,
                activeSlot,
                setActiveSlot,
                example,
              })}
              <span>.</span>
              {example.slots.some((item) => item.id === "detail") ? (
                <>
                  {renderApaBuilderSlot({
                    slot: example.slots.find((item) => item.id === "detail"),
                    selectedId: selections.detail,
                    activeSlot,
                    setActiveSlot,
                    example,
                  })}
                  <span>.</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-[color:var(--muted-ink)]">Source parts</p>
            <div className="flex flex-wrap gap-3">
              {example.choiceOrder.map((choiceId) => {
                const choice = example.slots.find((slot) => slot.id === choiceId);

                if (!choice) {
                  return null;
                }

                return (
                  <button
                    key={choiceId}
                    type="button"
                    onClick={() => handleChoice(choiceId)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-all hover:-translate-y-0.5",
                      APA_SLOT_STYLES[choiceId],
                      usedChoices.has(choiceId) && "opacity-50",
                    )}
                  >
                    {choice.value}
                  </button>
                );
              })}
            </div>
          </div>

          {allFilled ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "rounded-[24px] border px-5 py-4",
                allCorrect ? surfaceToneClasses("credible") : surfaceToneClasses("destructive"),
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                  <p className={cn("font-semibold", textToneClasses(allCorrect ? "credible" : "destructive"))}>
                    {allCorrect ? "Perfect order." : "A few parts are out of order."}
                  </p>
                  <p className="text-sm text-[color:var(--muted-ink)]">Corrected APA citation</p>
                  <p className="font-semibold text-[color:var(--ink)]">{example.citation}</p>
                </div>
                <Badge variant={allCorrect ? "credible" : "destructive"}>
                  {allCorrect ? "Fully correct" : "Needs revision"}
                </Badge>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-[24px] border border-[color:var(--accent-blue)]/20 bg-[color:var(--badge-blue)] px-5 py-4 text-sm text-[color:var(--badge-blue-ink)]">
              Click a placeholder, then click the matching source part to fill it.
            </div>
          )}

          <ModuleActions onReset={resetExample} onNext={onNext} />
        </CardContent>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-2xl">APA Formatting Rules</CardTitle>
          <CardDescription>Keep these reference-page details visible while you build.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            "Title “References” is centered",
            "Entries are in alphabetical order",
            "Double spacing is used",
            "A hanging indent is used",
          ].map((rule) => (
            <div
              key={rule}
              className="flex items-start gap-3 rounded-[22px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-4"
            >
              <div className="mt-1 flex size-7 items-center justify-center rounded-full bg-white text-[color:var(--accent-blue-strong)] shadow-[0_8px_16px_rgba(35,53,90,0.08)]">
                <Check className="size-4" />
              </div>
              <p className="text-sm font-medium text-[color:var(--ink)]">{rule}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function renderApaBuilderSlot({
  slot,
  selectedId,
  activeSlot,
  setActiveSlot,
  example,
}: {
  slot?: ApaSlot;
  selectedId: ApaSlotId | null;
  activeSlot: ApaSlotId | null;
  setActiveSlot: (slotId: ApaSlotId) => void;
  example: ApaExample;
}) {
  if (!slot) {
    return null;
  }

  const selectedValue = selectedId
    ? example.slots.find((item) => item.id === selectedId)?.value ?? slot.label
    : slot.label;
  const status =
    selectedId === null ? "idle" : selectedId === slot.id ? "correct" : "incorrect";

  return (
    <motion.button
      type="button"
      onClick={() => setActiveSlot(slot.id)}
      animate={status === "incorrect" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "rounded-full px-4 py-2 text-left font-bold ring-1 transition-all",
        status === "correct"
          ? "bg-[color:var(--badge-green)] text-[color:var(--badge-green-ink)] ring-[color:var(--success)]/25"
          : status === "incorrect"
            ? "bg-[color:var(--badge-red)] text-[color:var(--badge-red-ink)] ring-[color:var(--danger)]/28"
            : APA_SLOT_STYLES[slot.id],
        activeSlot === slot.id && "scale-[1.01] ring-2 ring-[color:var(--ink)]",
      )}
    >
      {selectedValue}
    </motion.button>
  );
}

function SourceTypesGame() {
  const [setIndex, setSetIndex] = useState(0);
  const currentSet = SOURCE_TYPE_SETS[setIndex];

  return (
    <SectionShell
      id="source-types"
      title="Source Types Classification Game"
      instruction="Can you sort these sources correctly? Drag each card into the right evidence bucket."
      icon={Tags}
      progressValue={((setIndex + 1) / SOURCE_TYPE_SETS.length) * 100}
      progressLabel={`Set ${setIndex + 1} of ${SOURCE_TYPE_SETS.length}`}
    >
      <div className="space-y-6">
        <WorkedExampleCard
          eyebrow="Worked example"
          title={currentSet.workedExample}
          description="Primary sources give original material, while secondary and tertiary sources add interpretation or summaries."
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={currentSet.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
          >
            <SourceTypesExercise
              currentSet={currentSet}
              onNext={() => setSetIndex((current) => (current + 1) % SOURCE_TYPE_SETS.length)}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </SectionShell>
  );
}

function SourceTypesExercise({
  currentSet,
  onNext,
}: {
  currentSet: SourceTypeSet;
  onNext: () => void;
}) {
  const [placements, setPlacements] = useState<Record<string, SourceKind>>({});
  const [attempted, setAttempted] = useState<string[]>([]);
  const [firstTryCorrect, setFirstTryCorrect] = useState<string[]>([]);
  const [rejectedCardId, setRejectedCardId] = useState<string | null>(null);

  const placedCount = Object.keys(placements).length;
  const allPlaced = placedCount === currentSet.cards.length;

  function resetSet() {
    setPlacements({});
    setAttempted([]);
    setFirstTryCorrect([]);
    setRejectedCardId(null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const cardId = String(event.active.id);
    const overKind = event.over?.id as SourceKind | undefined;

    if (!overKind || placements[cardId]) {
      return;
    }

    const card = currentSet.cards.find((item) => item.id === cardId);

    if (!card) {
      return;
    }

    const isCorrect = card.kind === overKind;
    const isFirstAttempt = !attempted.includes(cardId);
    const nextAttempted = isFirstAttempt ? [...attempted, cardId] : attempted;
    const nextFirstTryCorrect =
      isFirstAttempt && isCorrect ? [...firstTryCorrect, cardId] : firstTryCorrect;

    if (isFirstAttempt) {
      setAttempted(nextAttempted);
    }

    if (isFirstAttempt && isCorrect) {
      setFirstTryCorrect(nextFirstTryCorrect);
    }

    if (isCorrect) {
      const nextPlacements = { ...placements, [cardId]: overKind };
      setPlacements(nextPlacements);

      if (
        Object.keys(nextPlacements).length === currentSet.cards.length &&
        nextFirstTryCorrect.length === currentSet.cards.length
      ) {
        celebrate();
      }
      return;
    }

    setRejectedCardId(cardId);
    window.setTimeout(() => {
      setRejectedCardId((current) => (current === cardId ? null : current));
    }, 700);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-2xl">{currentSet.title}</CardTitle>
                <CardDescription>Drag from the card tray into the matching zone.</CardDescription>
              </div>
              <Badge variant="outline">{placedCount}/{currentSet.cards.length} placed</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentSet.cards
              .filter((card) => !placements[card.id])
              .map((card) => (
                <DraggableSourceCard
                  key={card.id}
                  card={card}
                  isRejected={rejectedCardId === card.id}
                />
              ))}
            {allPlaced ? (
              <div className="rounded-[22px] border border-dashed border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-10 text-center text-sm text-[color:var(--muted-ink)]">
                All cards sorted. Check your score below.
              </div>
            ) : null}
          </CardContent>
        </Card>

        <DndContext onDragEnd={handleDragEnd}>
          <div className="grid gap-4 xl:grid-cols-3">
            {(["Primary", "Secondary", "Tertiary"] as SourceKind[]).map((kind) => (
              <DropZone
                key={kind}
                kind={kind}
                assignedCard={currentSet.cards.find((card) => placements[card.id] === kind)}
              />
            ))}
          </div>
        </DndContext>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className={cn(
            "rounded-[24px] border px-5 py-4",
            allPlaced ? surfaceToneClasses("credible") : surfaceToneClasses("default"),
          )}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
            First-try score
          </p>
          <div className="mt-2 flex items-end gap-3">
            <p className="text-3xl font-semibold text-[color:var(--ink)]">
              {firstTryCorrect.length}/{currentSet.cards.length}
            </p>
            <p className="pb-1 text-sm text-[color:var(--muted-ink)]">
              {allPlaced ? getSourceMasterMessage(firstTryCorrect.length) : "Sort all three to finish."}
            </p>
          </div>
        </div>
        <ModuleActions onReset={resetSet} onNext={onNext} />
      </div>
    </div>
  );
}

function CredibilityChecker() {
  const [exampleIndex, setExampleIndex] = useState(0);
  const example = CREDIBILITY_EXAMPLES[exampleIndex];

  return (
    <SectionShell
      id="credibility-checker"
      title="Credible Source Checker"
      instruction="Use the preview card to answer each yes-or-no checkpoint and unlock the credibility meter."
      icon={ShieldCheck}
      progressValue={((exampleIndex + 1) / CREDIBILITY_EXAMPLES.length) * 100}
      progressLabel={`Example ${exampleIndex + 1} of ${CREDIBILITY_EXAMPLES.length}`}
    >
      <div className="space-y-6">
        <WorkedExampleCard
          eyebrow={CREDIBILITY_WORKED_EXAMPLE.label}
          title={CREDIBILITY_WORKED_EXAMPLE.result}
          description={CREDIBILITY_WORKED_EXAMPLE.why}
          tone="credible"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={example.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
          >
            <CredibilityExercise
              example={example}
              onNext={() =>
                setExampleIndex((current) => (current + 1) % CREDIBILITY_EXAMPLES.length)
              }
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </SectionShell>
  );
}

function CredibilityExercise({
  example,
  onNext,
}: {
  example: CredibilityExample;
  onNext: () => void;
}) {
  const [answers, setAnswers] = useState<Record<CredibilityQuestionId, boolean | null>>(
    buildEmptyCredibilityAnswers,
  );
  const [flashedQuestion, setFlashedQuestion] = useState<CredibilityQuestionId | null>(null);

  const solvedCount = CREDIBILITY_QUESTIONS.filter((question) => answers[question.id] !== null).length;
  const yesCount = CREDIBILITY_QUESTIONS.filter((question) => answers[question.id] === true).length;
  const allSolved = solvedCount === CREDIBILITY_QUESTIONS.length;
  const result = getCredibilityResult(yesCount);

  function handleAnswer(id: CredibilityQuestionId, answer: boolean) {
    if (answer === example.answers[id]) {
      const nextAnswers = { ...answers, [id]: answer };
      const nextSolvedCount = CREDIBILITY_QUESTIONS.filter(
        (question) => nextAnswers[question.id] !== null,
      ).length;
      setAnswers(nextAnswers);

      if (nextSolvedCount === CREDIBILITY_QUESTIONS.length && !allSolved) {
        celebrate();
      }
      return;
    }

    setFlashedQuestion(id);
    window.setTimeout(() => {
      setFlashedQuestion((current) => (current === id ? null : current));
    }, 700);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.88fr_1.12fr]">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">{example.label}</CardTitle>
              <CardDescription>{example.description}</CardDescription>
            </div>
            <Badge variant="outline">{solvedCount}/5 solved</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            ["Source", example.preview.source],
            ["Author / org", example.preview.author],
            ["Date", example.preview.date],
            ["References", example.preview.references],
            ["Purpose", example.preview.purpose],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-[22px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                {label}
              </p>
              <p className="mt-1 font-semibold text-[color:var(--ink)]">{value}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-2xl">Checklist</CardTitle>
            <CardDescription>Choose the answer that matches the preview card.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {CREDIBILITY_QUESTIONS.map((question) => {
              const isSolved = answers[question.id] !== null;
              const isFlashing = flashedQuestion === question.id;

              return (
                <motion.div
                  key={question.id}
                  animate={isFlashing ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                  transition={{ duration: 0.35 }}
                  className={cn(
                    "rounded-[22px] border px-4 py-4",
                    isSolved
                      ? "border-[color:var(--success)]/28 bg-[color:var(--badge-green)]"
                      : isFlashing
                        ? "border-[color:var(--danger)]/28 bg-[color:var(--badge-red)]"
                        : "border-[color:var(--line)] bg-white",
                  )}
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <p className="max-w-lg font-medium text-[color:var(--ink)]">{question.text}</p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant={isSolved && answers[question.id] === true ? "credible" : "secondary"}
                        size="sm"
                        onClick={() => handleAnswer(question.id, true)}
                      >
                        YES
                      </Button>
                      <Button
                        variant={isSolved && answers[question.id] === false ? "destructive" : "secondary"}
                        size="sm"
                        onClick={() => handleAnswer(question.id, false)}
                      >
                        NO
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-2xl">Credibility meter</CardTitle>
            <CardDescription>
              Green means credible, yellow means caution, red means unreliable.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Meter
              value={yesCount}
              max={5}
              tone={allSolved ? result.tone : "default"}
              label={allSolved ? result.label : "Solve the checklist"}
            />
            <div
              className={cn(
                "rounded-[24px] border px-5 py-4",
                allSolved ? surfaceToneClasses(result.tone) : surfaceToneClasses("default"),
              )}
            >
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                Why?
              </p>
              <p className="mt-2 text-sm text-[color:var(--ink)]">
                {allSolved
                  ? example.explanation
                  : "Answer all five questions to reveal the explanation."}
              </p>
            </div>
            <ModuleActions
              onReset={() => {
                setAnswers(buildEmptyCredibilityAnswers());
                setFlashedQuestion(null);
              }}
              onNext={onNext}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CraapRadarTest() {
  const [exampleIndex, setExampleIndex] = useState(0);
  const example = CRAAP_EXAMPLES[exampleIndex];

  return (
    <SectionShell
      id="craap-test"
      title="CRAAP Radar Evaluation"
      instruction="Rate each CRAAP category from 1 to 5. The radar chart redraws instantly as your source profile changes."
      icon={Radar}
      progressValue={((exampleIndex + 1) / CRAAP_EXAMPLES.length) * 100}
      progressLabel={`Example ${exampleIndex + 1} of ${CRAAP_EXAMPLES.length}`}
    >
      <div className="space-y-6">
        <WorkedExampleCard
          eyebrow={CRAAP_WORKED_EXAMPLE.title}
          title="Reliability Shape"
          description={CRAAP_WORKED_EXAMPLE.summary}
          tone="default"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={example.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
          >
            <CraapExercise
              example={example}
              onNext={() => setExampleIndex((current) => (current + 1) % CRAAP_EXAMPLES.length)}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </SectionShell>
  );
}

function CraapExercise({
  example,
  onNext,
}: {
  example: CraapExample;
  onNext: () => void;
}) {
  const [ratings, setRatings] = useState<Record<CraapCriterionId, number | null>>(
    buildEmptyCraapRatings,
  );

  const completedCount = CRAAP_CRITERIA.filter((criterion) => ratings[criterion.id] !== null).length;
  const matchedCount = CRAAP_CRITERIA.filter(
    (criterion) => ratings[criterion.id] === example.scores[criterion.id],
  ).length;
  const hasAllRatings = completedCount === CRAAP_CRITERIA.length;
  const average =
    CRAAP_CRITERIA.reduce((total, criterion) => total + (ratings[criterion.id] ?? 0), 0) /
    CRAAP_CRITERIA.length;
  const overallTone = completedCount === 0 ? "default" : getCraapTone(average);
  const radarData: ReliabilityRadarPoint[] = CRAAP_CRITERIA.map((criterion) => ({
    criterion: criterion.short,
    student: ratings[criterion.id] ?? 0,
    target: example.scores[criterion.id],
  }));

  function handleRating(criterionId: CraapCriterionId, value: number) {
    const nextRatings = { ...ratings, [criterionId]: value };
    const nextCompletedCount = CRAAP_CRITERIA.filter(
      (criterion) => nextRatings[criterion.id] !== null,
    ).length;
    const nextMatchedCount = CRAAP_CRITERIA.filter(
      (criterion) => nextRatings[criterion.id] === example.scores[criterion.id],
    ).length;
    const wasPerfect = hasAllRatings && matchedCount === CRAAP_CRITERIA.length;

    setRatings(nextRatings);

    if (
      nextCompletedCount === CRAAP_CRITERIA.length &&
      nextMatchedCount === CRAAP_CRITERIA.length &&
      !wasPerfect
    ) {
      celebrate();
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.8fr_1.05fr_0.95fr]">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">{example.label}</CardTitle>
              <CardDescription>{example.description}</CardDescription>
            </div>
            <Badge variant="outline">{matchedCount}/5 matched</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {example.notes.map((note) => (
            <div
              key={note}
              className="rounded-[22px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-4"
            >
              <div className="flex items-start gap-3">
                <div className="mt-1 flex size-8 items-center justify-center rounded-full bg-white text-[color:var(--accent-blue-strong)] shadow-[0_8px_16px_rgba(35,53,90,0.08)]">
                  <Sparkles className="size-4" />
                </div>
                <p className="text-sm font-medium text-[color:var(--ink)]">{note}</p>
              </div>
            </div>
          ))}
          <div className="rounded-[24px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-4">
            <p className="font-semibold text-[color:var(--ink)]">Interpretation</p>
            <p className="mt-2 text-sm text-[color:var(--muted-ink)]">
              A bigger, more balanced shape usually means a better source.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-2xl">CRAAP controls</CardTitle>
          <CardDescription>Choose a score from 1 to 5 for each category.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {CRAAP_CRITERIA.map((criterion) => {
            const selected = ratings[criterion.id];
            const target = example.scores[criterion.id];
            const rowTone =
              selected === null
                ? "default"
                : selected === target
                  ? "credible"
                  : Math.abs(selected - target) === 1
                    ? "caution"
                    : "destructive";

            return (
              <div
                key={criterion.id}
                className={cn("rounded-[24px] border px-4 py-4", surfaceToneClasses(rowTone))}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[color:var(--ink)]">{criterion.label}</p>
                      <p className="text-sm text-[color:var(--muted-ink)]">
                        1 = {criterion.low} · 5 = {criterion.high}
                      </p>
                    </div>
                    <Badge variant={rowTone === "default" ? "outline" : rowTone}>
                      Key: {target}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => handleRating(criterion.id, value)}
                        className={cn(
                          "flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition-all hover:-translate-y-0.5",
                          selected === value
                            ? "border-[color:var(--ink)] bg-[color:var(--ink)] text-white"
                            : "border-[color:var(--line)] bg-white text-[color:var(--ink)]",
                        )}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-2xl">Reliability Shape</CardTitle>
          <CardDescription>
            Your ratings appear in blue. The suggested profile appears in gold.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-[310px] rounded-[26px] bg-[color:var(--panel)] p-3">
            <ReliabilityRadar data={radarData} />
          </div>

          <div className={cn("rounded-[24px] border px-5 py-4", surfaceToneClasses(overallTone))}>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
              Radar takeaway
            </p>
            <p className="mt-2 font-semibold text-[color:var(--ink)]">
              {hasAllRatings
                ? `${matchedCount}/5 ratings match the suggested evaluation.`
                : "Fill all five criteria to compare your shape with the suggested profile."}
            </p>
            <p className="mt-2 text-sm text-[color:var(--muted-ink)]">{example.explanation}</p>
          </div>

          <ModuleActions onReset={() => setRatings(buildEmptyCraapRatings())} onNext={onNext} />
        </CardContent>
      </Card>
    </div>
  );
}

function WebsiteDecisionTree() {
  const [exampleIndex, setExampleIndex] = useState(0);
  const example = DECISION_TREE_EXAMPLES[exampleIndex];

  return (
    <SectionShell
      id="website-evaluation"
      title="Website Credibility Decision Tree"
      instruction="Move through the flowchart one question at a time to decide whether a website belongs in a school project."
      icon={Waypoints}
      progressValue={((exampleIndex + 1) / DECISION_TREE_EXAMPLES.length) * 100}
      progressLabel={`Example ${exampleIndex + 1} of ${DECISION_TREE_EXAMPLES.length}`}
    >
      <div className="space-y-6">
        <WorkedExampleCard
          eyebrow={DECISION_TREE_WORKED_EXAMPLE.label}
          title={DECISION_TREE_WORKED_EXAMPLE.path}
          description={DECISION_TREE_WORKED_EXAMPLE.result}
          tone="weak"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={example.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
          >
            <DecisionTreeExercise
              example={example}
              onNext={() =>
                setExampleIndex((current) => (current + 1) % DECISION_TREE_EXAMPLES.length)
              }
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </SectionShell>
  );
}

function DecisionTreeExercise({
  example,
  onNext,
}: {
  example: DecisionTreeExample;
  onNext: () => void;
}) {
  const [started, setStarted] = useState(false);
  const [path, setPath] = useState<boolean[]>([]);
  const [wrongStep, setWrongStep] = useState<number | null>(null);
  const outcome = getDecisionOutcome(path);
  const currentQuestion = started && !outcome ? TREE_QUESTIONS[path.length] : null;
  const answeredCount = path.length;

  function handleDecision(answer: boolean) {
    const step = path.length;
    const correctAnswer = example.answers[step];

    if (answer !== correctAnswer) {
      setWrongStep(step);
      window.setTimeout(() => {
        setWrongStep((current) => (current === step ? null : current));
      }, 700);
      return;
    }

    const nextPath = [...path, answer];
    const nextOutcome = getDecisionOutcome(nextPath);
    setPath(nextPath);

    if (nextOutcome && !outcome) {
      celebrate();
    }
  }

  function resetTree() {
    setStarted(false);
    setPath([]);
    setWrongStep(null);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.82fr_1.18fr]">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">{example.label}</CardTitle>
              <CardDescription>{example.description}</CardDescription>
            </div>
            <Badge variant="outline">{answeredCount}/5 checks</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            ["Author identified", example.preview.author],
            ["Credentials", example.preview.credentials],
            ["Sources cited", example.preview.citations],
            ["Recent and relevant", example.preview.recency],
            ["Purpose", example.preview.purpose],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-[22px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                {label}
              </p>
              <p className="mt-1 font-semibold text-[color:var(--ink)]">{value}</p>
            </div>
          ))}
          <div className="rounded-[24px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-4">
            <p className="font-semibold text-[color:var(--ink)]">Result colors</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="credible">Acceptable</Badge>
              <Badge variant="caution">Caution</Badge>
              <Badge variant="weak">Weak</Badge>
              <Badge variant="destructive">Low</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-2xl">Live decision tree</CardTitle>
          <CardDescription>Click YES or NO to follow the flowchart.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mx-auto flex max-w-xl flex-col items-center">
            <Card className="w-full max-w-sm border-[color:var(--accent-blue)]/18 bg-[color:var(--badge-blue)] px-5 py-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                    Start
                  </p>
                  <p className="mt-1 font-semibold text-[color:var(--ink)]">Start evaluation</p>
                </div>
                <Button onClick={() => setStarted(true)}>Start Evaluation</Button>
              </div>
            </Card>

            {started ? <AnimatedConnector /> : null}

            {path.map((answer, index) => (
              <div key={`${TREE_QUESTIONS[index]}-${index}`} className="w-full max-w-sm">
                <TreeNode question={TREE_QUESTIONS[index]} answer={answer} resolved />
                {index < path.length - 1 || !outcome ? <AnimatedConnector /> : null}
              </div>
            ))}

            {currentQuestion ? (
              <div className="w-full max-w-sm">
                <TreeNode
                  question={currentQuestion}
                  error={wrongStep === path.length}
                  onAnswer={handleDecision}
                />
              </div>
            ) : null}

            {outcome ? (
              <>
                <AnimatedConnector />
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full max-w-sm"
                >
                  <Card className={cn("border px-5 py-5", surfaceToneClasses(outcomeBadgeVariant(outcome)))}>
                    <div className="space-y-3">
                      <Badge variant={outcomeBadgeVariant(outcome)}>
                        {getDecisionBadge(outcome)}
                      </Badge>
                      <p className="font-semibold text-[color:var(--ink)]">
                        {outcome === "acceptable"
                          ? "Acceptable academic source"
                          : outcome === "caution"
                            ? "Use with caution"
                            : outcome === "weak"
                              ? "Weak academic source"
                              : "Low credibility"}
                      </p>
                      <p className="text-sm text-[color:var(--muted-ink)]">{example.explanation}</p>
                    </div>
                  </Card>
                </motion.div>
              </>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className={cn("rounded-[24px] border px-5 py-4", surfaceToneClasses(outcome ? outcomeBadgeVariant(outcome) : "default"))}>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                Completion
              </p>
              <p className="mt-2 font-semibold text-[color:var(--ink)]">
                {outcome
                  ? `${answeredCount} clues used to reach a verdict.`
                  : started
                    ? "Keep answering the next question in the tree."
                    : "Start the flowchart to begin."}
              </p>
            </div>
            <ModuleActions onReset={resetTree} onNext={onNext} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AnimatedConnector() {
  return (
    <motion.div
      initial={{ scaleY: 0, opacity: 0 }}
      animate={{ scaleY: 1, opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="origin-top py-2"
    >
      <div className="mx-auto h-8 w-px rounded-full bg-[linear-gradient(180deg,var(--accent-blue),var(--accent-green))]" />
    </motion.div>
  );
}

function TreeNode({
  question,
  resolved = false,
  answer,
  error = false,
  onAnswer,
}: {
  question: string;
  resolved?: boolean;
  answer?: boolean;
  error?: boolean;
  onAnswer?: (answer: boolean) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={error ? { opacity: 1, y: 0, x: [0, -8, 8, -6, 6, 0] } : { opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.32 }}
    >
      <Card
        className={cn(
          "px-5 py-5",
          resolved
            ? "border-[color:var(--success)]/25 bg-[color:var(--badge-green)]"
            : error
              ? "border-[color:var(--danger)]/28 bg-[color:var(--badge-red)]"
              : "border-[color:var(--line)] bg-white",
        )}
      >
        <div className="space-y-4">
          <p className="font-semibold text-[color:var(--ink)]">{question}</p>
          {resolved ? (
            <Badge variant={answer ? "credible" : "destructive"}>{answer ? "YES" : "NO"}</Badge>
          ) : (
            <div className="flex gap-2">
              <Button variant="credible" size="sm" onClick={() => onAnswer?.(true)}>
                YES
              </Button>
              <Button variant="destructive" size="sm" onClick={() => onAnswer?.(false)}>
                NO
              </Button>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
