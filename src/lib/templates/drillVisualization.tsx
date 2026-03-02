import Link from "next/link";
import * as React from "react";
import { CmsInlineText, CmsSelectable } from "./cmsPreviewBridge";
import {
  orderSectionsByContainers,
  type TemplateContainerDefinition,
  type TemplateDefinition,
  type TemplateSectionContainer,
  type TemplateSectionDefinition,
} from "./types";

export type DrillHeroContent = {
  kicker: string;
  headline: string;
  blurb: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
  quickLink1Text: string;
  quickLink1Href: string;
  quickLink2Text: string;
  quickLink2Href: string;
  quickLink3Text: string;
  quickLink3Href: string;
  visualMainImageUrl: string;
  visualFloatImageUrl: string;
  visualCaption: string;
};

export type DrillTruthCardsContent = {
  heading: string;
  subheading: string;
  card1Title: string;
  card1Body: string;
  card2Title: string;
  card2Body: string;
  card3Title: string;
  card3Body: string;
};

export type DrillStructuralContent = {
  badge: string;
  leftTitle: string;
  leftBody: string;
  leftBullets: string[];
  rightTitle: string;
  rightBody: string;
  rightLink1Text: string;
  rightLink1Href: string;
  rightLink2Text: string;
  rightLink2Href: string;
  rightLink3Text: string;
  rightLink3Href: string;
};

export type DrillProofContent = {
  badge: string;
  title: string;
  body: string;
  outcome1Title: string;
  outcome1Body: string;
  outcome2Title: string;
  outcome2Body: string;
  quote: string;
  quoteAttribution: string;
};

export type DrillHistoryContent = {
  leftBadge: string;
  leftTitle: string;
  leftBody: string;
  leftBullets: string[];
  rightBadge: string;
  rightTitle: string;
  rightBody: string;
  rightCtaText: string;
  rightCtaHref: string;
};

export type DrillResourcesContent = {
  heading: string;
  subheading: string;
  resource1Title: string;
  resource1Body: string;
  resource2Title: string;
  resource2Body: string;
  resource3Title: string;
  resource3Body: string;
  objection1Title: string;
  objection1Body: string;
  objection2Title: string;
  objection2Body: string;
};

export type DrillCtaContent = {
  heading: string;
  body: string;
  buttonText: string;
  buttonHref: string;
};

export type DrillFooterContent = {
  brandTitle: string;
  brandBody: string;
  stubNote: string;
  featuresTitle: string;
  featureLinks: string[];
  useCasesTitle: string;
  useCaseLinks: string[];
  resourcesTitle: string;
  resourceLinks: string[];
  bottomLeft: string;
  bottomMiddle: string;
  bottomRight: string;
};

export type DrillThemePreset = "casefleet";

export type DrillTheme = {
  preset: DrillThemePreset;
  fontFamily: string;
  baseFontSize: string;
  primaryColor: string;
  primaryHoverColor: string;
  primaryLightColor: string;
  secondaryColor: string;
  midnightColor: string;
  orangeColor: string;
  greenColor: string;
  backgroundColor: string;
  softBackgroundColor: string;
  panelBackgroundColor: string;
  borderColor: string;
  textColor: string;
  textMutedColor: string;
  textSoftColor: string;
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  shadowSm: string;
  shadowMd: string;
  sectionPadding: string;
  heroGradientStart: string;
  heroGradientEnd: string;
  ctaGradientStart: string;
  ctaGradientEnd: string;
};

export const drillDefaultTheme: DrillTheme = {
  preset: "casefleet",
  fontFamily: '"Geist", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  baseFontSize: "16px",
  primaryColor: "#4f48e4",
  primaryHoverColor: "#362de1",
  primaryLightColor: "#e8e7fc",
  secondaryColor: "#6962e8",
  midnightColor: "#010816",
  orangeColor: "#e14e15",
  greenColor: "#03cfaa",
  backgroundColor: "#ffffff",
  softBackgroundColor: "#f7f8ff",
  panelBackgroundColor: "#eef0ff",
  borderColor: "#dde1fb",
  textColor: "#111827",
  textMutedColor: "#5b6474",
  textSoftColor: "#7a8599",
  radiusSm: "10px",
  radiusMd: "14px",
  radiusLg: "22px",
  shadowSm: "0 2px 10px rgba(17, 24, 39, 0.05)",
  shadowMd: "0 8px 28px rgba(79, 72, 228, 0.14)",
  sectionPadding: "72px",
  heroGradientStart: "rgba(128, 202, 255, 0.15)",
  heroGradientEnd: "#ffffff",
  ctaGradientStart: "#ff80b5",
  ctaGradientEnd: "#9089fc",
};

export type DrillSectionType =
  | "hero"
  | "truthCards"
  | "structuralProblem"
  | "proofQuote"
  | "historyShift"
  | "resourcesAndObjections"
  | "finalCta"
  | "footer";

type DrillSectionBase = {
  id: string;
  label?: string;
};

export type DrillSectionInstance =
  | (DrillSectionBase & { type: "hero"; data: DrillHeroContent })
  | (DrillSectionBase & { type: "truthCards"; data: DrillTruthCardsContent })
  | (DrillSectionBase & { type: "structuralProblem"; data: DrillStructuralContent })
  | (DrillSectionBase & { type: "proofQuote"; data: DrillProofContent })
  | (DrillSectionBase & { type: "historyShift"; data: DrillHistoryContent })
  | (DrillSectionBase & { type: "resourcesAndObjections"; data: DrillResourcesContent })
  | (DrillSectionBase & { type: "finalCta"; data: DrillCtaContent })
  | (DrillSectionBase & { type: "footer"; data: DrillFooterContent });

export type DrillVisualizationTemplateContent = {
  _sections: DrillSectionInstance[];
  _containers: TemplateSectionContainer[];
  _theme: DrillTheme;
};

const heroSection: TemplateSectionDefinition<DrillHeroContent> = {
  key: "hero",
  label: "Hero",
  fieldGroups: [
    { key: "intro", label: "Intro", fieldKeys: ["kicker", "headline", "blurb"] },
    {
      key: "cta",
      label: "Calls to Action",
      fieldKeys: ["primaryCtaText", "primaryCtaHref", "secondaryCtaText", "secondaryCtaHref"],
    },
    {
      key: "quick-links",
      label: "Quick Links",
      fieldKeys: [
        "quickLink1Text",
        "quickLink1Href",
        "quickLink2Text",
        "quickLink2Href",
        "quickLink3Text",
        "quickLink3Href",
      ],
    },
    {
      key: "visual",
      label: "Visual",
      fieldKeys: ["visualMainImageUrl", "visualFloatImageUrl", "visualCaption"],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "kicker", label: "Kicker", type: "string", placeholder: "Feature: 3D Drill Visualization" },
    { key: "headline", label: "Headline", type: "string" },
    { key: "blurb", label: "Body", type: "text" },
    { key: "primaryCtaText", label: "Primary CTA text", type: "string" },
    { key: "primaryCtaHref", label: "Primary CTA href", type: "url", placeholder: "https://www.canetoad.ai/sign-in" },
    { key: "secondaryCtaText", label: "Secondary CTA text", type: "string" },
    { key: "secondaryCtaHref", label: "Secondary CTA href", type: "url" },
    { key: "quickLink1Text", label: "Quick link 1 text", type: "string" },
    { key: "quickLink1Href", label: "Quick link 1 href", type: "url" },
    { key: "quickLink2Text", label: "Quick link 2 text", type: "string" },
    { key: "quickLink2Href", label: "Quick link 2 href", type: "url" },
    { key: "quickLink3Text", label: "Quick link 3 text", type: "string" },
    { key: "quickLink3Href", label: "Quick link 3 href", type: "url" },
    { key: "visualMainImageUrl", label: "Main hero image", type: "image" },
    { key: "visualFloatImageUrl", label: "Floating card image", type: "image" },
    { key: "visualCaption", label: "Visual caption", type: "string" },
  ],
  defaultContent: {
    kicker: "Feature: 3D Drill Visualization",
    headline: "Stop reading drill claims in isolation. Verify geometry directly.",
    blurb:
      "Announcements present selected intersections. Decisions require spatial continuity, orientation, and historical campaign context.",
    primaryCtaText: "Get Early Access",
    primaryCtaHref: "https://www.canetoad.ai/sign-in",
    secondaryCtaText: "View Investor Use Case",
    secondaryCtaHref: "/use-cases/mining-investors",
    quickLink1Text: "Armchair Prospecting",
    quickLink1Href: "/features/tenement-tracking",
    quickLink2Text: "Automated ASX Ingestion",
    quickLink2Href: "/features/company-intelligence",
    quickLink3Text: "Time Slider",
    quickLink3Href: "/features/timeline-maker",
    visualMainImageUrl: "/yolo-1.png",
    visualFloatImageUrl: "/yolo-1.png",
    visualCaption: "Rotate, sequence, and inspect drill arrays linked to source announcements",
  },
};

const truthCardsSection: TemplateSectionDefinition<DrillTruthCardsContent> = {
  key: "truthCards",
  label: "Truth Cards",
  fieldGroups: [
    { key: "intro", label: "Intro", fieldKeys: ["heading", "subheading"] },
    {
      key: "card-1",
      label: "Card 1",
      fieldKeys: ["card1Title", "card1Body"],
      allowImageComponents: true,
    },
    {
      key: "card-2",
      label: "Card 2",
      fieldKeys: ["card2Title", "card2Body"],
      allowImageComponents: true,
    },
    {
      key: "card-3",
      label: "Card 3",
      fieldKeys: ["card3Title", "card3Body"],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "heading", label: "Section heading", type: "string" },
    { key: "subheading", label: "Section subheading", type: "text" },
    { key: "card1Title", label: "Card 1 title", type: "string" },
    { key: "card1Body", label: "Card 1 body", type: "text" },
    { key: "card2Title", label: "Card 2 title", type: "string" },
    { key: "card2Body", label: "Card 2 body", type: "text" },
    { key: "card3Title", label: "Card 3 title", type: "string" },
    { key: "card3Body", label: "Card 3 body", type: "text" },
  ],
  defaultContent: {
    heading: "Geometry over narratives. Truth over spin.",
    subheading:
      "This section establishes the shift from promotional snippets to structural verification.",
    card1Title: "Spatial truth first",
    card1Body:
      "Geology exists in 3D, but market participants are asked to trust 2D snippets and promotional language.",
    card2Title: "Precise verification",
    card2Body: "Measure strike, plunge, and continuity to test whether intercepts are coherent.",
    card3Title: "Pull-model diligence",
    card3Body: "Stop consuming curated narratives. Pull raw context and challenge every claim directly.",
  },
};

const structuralProblemSection: TemplateSectionDefinition<DrillStructuralContent> = {
  key: "structuralProblem",
  label: "Structural Problem",
  fieldGroups: [
    { key: "intro", label: "Intro", fieldKeys: ["badge"] },
    {
      key: "left",
      label: "Left Panel",
      fieldKeys: ["leftTitle", "leftBody", "leftBullets"],
      allowImageComponents: true,
    },
    {
      key: "right",
      label: "Right Panel",
      fieldKeys: [
        "rightTitle",
        "rightBody",
        "rightLink1Text",
        "rightLink1Href",
        "rightLink2Text",
        "rightLink2Href",
        "rightLink3Text",
        "rightLink3Href",
      ],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "badge", label: "Badge", type: "string" },
    { key: "leftTitle", label: "Left title", type: "string" },
    { key: "leftBody", label: "Left body", type: "text" },
    { key: "leftBullets", label: "Left bullets (one per line)", type: "stringList" },
    { key: "rightTitle", label: "Right title", type: "string" },
    { key: "rightBody", label: "Right body", type: "text" },
    { key: "rightLink1Text", label: "Right link 1 text", type: "string" },
    { key: "rightLink1Href", label: "Right link 1 href", type: "url" },
    { key: "rightLink2Text", label: "Right link 2 text", type: "string" },
    { key: "rightLink2Href", label: "Right link 2 href", type: "url" },
    { key: "rightLink3Text", label: "Right link 3 text", type: "string" },
    { key: "rightLink3Href", label: "Right link 3 href", type: "url" },
  ],
  defaultContent: {
    badge: "Structural Problem",
    leftTitle: "Mining intelligence is trapped in PDFs, not geometry",
    leftBody:
      "CaneToad's 3D viewer counters high-variance interpretation risk by preserving context and continuity.",
    leftBullets: [
      "Test whether high-grade intercepts align on a defensible plane.",
      "Check true width versus down-dip reporting distortion.",
      "Distinguish repeated vein intersections from unrelated structures.",
      "Retain historical campaign context while new holes arrive.",
    ],
    rightTitle: "Independent geometry checks in minutes",
    rightBody:
      "Canetoad removes extraction friction by converting announcement tables into a live model connected to source documents.",
    rightLink1Text: "Timeline Context",
    rightLink1Href: "/features/timeline-maker",
    rightLink2Text: "Company Context",
    rightLink2Href: "/features/company-intelligence",
    rightLink3Text: "Investor Workflow",
    rightLink3Href: "/use-cases/mining-investors",
  },
};

const proofQuoteSection: TemplateSectionDefinition<DrillProofContent> = {
  key: "proofQuote",
  label: "Proof and Quote",
  fieldGroups: [
    { key: "intro", label: "Intro", fieldKeys: ["badge", "title", "body"] },
    {
      key: "outcome-1",
      label: "Outcome 1",
      fieldKeys: ["outcome1Title", "outcome1Body"],
      allowImageComponents: true,
    },
    {
      key: "outcome-2",
      label: "Outcome 2",
      fieldKeys: ["outcome2Title", "outcome2Body"],
      allowImageComponents: true,
    },
    {
      key: "quote",
      label: "Quote",
      fieldKeys: ["quote", "quoteAttribution"],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "badge", label: "Badge", type: "string" },
    { key: "title", label: "Title", type: "string" },
    { key: "body", label: "Body", type: "text" },
    { key: "outcome1Title", label: "Outcome 1 title", type: "string" },
    { key: "outcome1Body", label: "Outcome 1 body", type: "text" },
    { key: "outcome2Title", label: "Outcome 2 title", type: "string" },
    { key: "outcome2Body", label: "Outcome 2 body", type: "text" },
    { key: "quote", label: "Quote", type: "text" },
    { key: "quoteAttribution", label: "Quote attribution", type: "string" },
  ],
  defaultContent: {
    badge: "Proof",
    title: "The coherency test beats headline grades",
    body:
      "In high-variance terrain, statistical reliability is the core risk. Confirm or invalidate coherency before narrative consensus forms.",
    outcome1Title: "Earlier invalidation",
    outcome1Body: "Reject weak campaigns when geometry fails to support the promoted story.",
    outcome2Title: "Faster conviction",
    outcome2Body: "Commit capital sooner when structure and sequence confirm each other.",
    quote:
      "In nuggety terrain, statistical reliability is the enemy. I rotate the model to see whether intersections actually line up.",
    quoteAttribution: "Mining Analyst - Western Australia",
  },
};

const historyShiftSection: TemplateSectionDefinition<DrillHistoryContent> = {
  key: "historyShift",
  label: "History and Strategic Shift",
  fieldGroups: [
    {
      key: "left",
      label: "Left Panel",
      fieldKeys: ["leftBadge", "leftTitle", "leftBody", "leftBullets"],
      allowImageComponents: true,
    },
    {
      key: "right",
      label: "Right Panel",
      fieldKeys: ["rightBadge", "rightTitle", "rightBody", "rightCtaText", "rightCtaHref"],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "leftBadge", label: "Left badge", type: "string" },
    { key: "leftTitle", label: "Left title", type: "string" },
    { key: "leftBody", label: "Left body", type: "text" },
    { key: "leftBullets", label: "Left bullets (one per line)", type: "stringList" },
    { key: "rightBadge", label: "Right badge", type: "string" },
    { key: "rightTitle", label: "Right title", type: "string" },
    { key: "rightBody", label: "Right body", type: "text" },
    { key: "rightCtaText", label: "Right CTA text", type: "string" },
    { key: "rightCtaHref", label: "Right CTA href", type: "url" },
  ],
  defaultContent: {
    leftBadge: "Historical Context",
    leftTitle: "Bridge the Sunset Clause with live reconstruction",
    leftBody:
      "While open-file datasets lag, Canetoad rebuilds campaign reality from ongoing disclosures so you can evaluate trend development now.",
    leftBullets: [
      "Watch campaigns accumulate over time in spatial context.",
      "Compare current holes against legacy trend direction quickly.",
      "Spot when new drilling extends toward strategic boundaries.",
    ],
    rightBadge: "Strategic Shift",
    rightTitle: "From push marketing to pull diligence",
    rightBody:
      "Canetoad is built for skeptical operators who want to check the math directly, not consume polished promotion.",
    rightCtaText: "See Analyst Use Case",
    rightCtaHref: "/use-cases/analysts",
  },
};

const resourcesSection: TemplateSectionDefinition<DrillResourcesContent> = {
  key: "resourcesAndObjections",
  label: "Resources and Objections",
  fieldGroups: [
    { key: "intro", label: "Intro", fieldKeys: ["heading", "subheading"] },
    {
      key: "resource-1",
      label: "Resource 1",
      fieldKeys: ["resource1Title", "resource1Body"],
      allowImageComponents: true,
    },
    {
      key: "resource-2",
      label: "Resource 2",
      fieldKeys: ["resource2Title", "resource2Body"],
      allowImageComponents: true,
    },
    {
      key: "resource-3",
      label: "Resource 3",
      fieldKeys: ["resource3Title", "resource3Body"],
      allowImageComponents: true,
    },
    {
      key: "objection-1",
      label: "Objection 1",
      fieldKeys: ["objection1Title", "objection1Body"],
      allowImageComponents: true,
    },
    {
      key: "objection-2",
      label: "Objection 2",
      fieldKeys: ["objection2Title", "objection2Body"],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "heading", label: "Heading", type: "string" },
    { key: "subheading", label: "Subheading", type: "text" },
    { key: "resource1Title", label: "Resource 1 title", type: "string" },
    { key: "resource1Body", label: "Resource 1 body", type: "text" },
    { key: "resource2Title", label: "Resource 2 title", type: "string" },
    { key: "resource2Body", label: "Resource 2 body", type: "text" },
    { key: "resource3Title", label: "Resource 3 title", type: "string" },
    { key: "resource3Body", label: "Resource 3 body", type: "text" },
    { key: "objection1Title", label: "Objection 1 title", type: "string" },
    { key: "objection1Body", label: "Objection 1 body", type: "text" },
    { key: "objection2Title", label: "Objection 2 title", type: "string" },
    { key: "objection2Body", label: "Objection 2 body", type: "text" },
  ],
  defaultContent: {
    heading: "Resources and objections handled",
    subheading: "Key questions a serious buyer asks before trusting a 3D intelligence workflow.",
    resource1Title: "Resource: Epistemology of exploration",
    resource1Body: "Why 2D disclosures are deceptively dangerous for high-risk exploration decisions.",
    resource2Title: "Resource: Infrastructure optionality",
    resource2Body: "How road access and development geometry can reprice discovery value.",
    resource3Title: "Resource: Coordinate normalization",
    resource3Body: "How AGD66, GDA94, and GDA2020 transforms are handled for reliable plotting.",
    objection1Title: "How is this different from marketing-first 3D tools?",
    objection1Body:
      "Canetoad operates on a pull model: it ingests what the ASX discloses whether or not a company wants a polished package.",
    objection2Title: "What about AI extraction risk?",
    objection2Body:
      "Outputs are designed for rapid diligence, with source-linked verification so users can apply trust-but-verify discipline.",
  },
};

const finalCtaSection: TemplateSectionDefinition<DrillCtaContent> = {
  key: "finalCta",
  label: "Final CTA",
  fieldGroups: [
    {
      key: "content",
      label: "Content",
      fieldKeys: ["heading", "body", "buttonText", "buttonHref"],
      allowImageComponents: true,
    },
  ],
  fields: [
    { key: "heading", label: "Heading", type: "string" },
    { key: "body", label: "Body", type: "text" },
    { key: "buttonText", label: "Button text", type: "string" },
    { key: "buttonHref", label: "Button href", type: "url" },
  ],
  defaultContent: {
    heading: "Verify structure before market narrative hardens",
    body: "Use this page as the feature messaging baseline for 3D verification flows.",
    buttonText: "Get Early Access",
    buttonHref: "https://www.canetoad.ai/sign-in",
  },
};

const footerSection: TemplateSectionDefinition<DrillFooterContent> = {
  key: "footer",
  label: "Footer",
  fieldGroups: [
    { key: "brand", label: "Brand", fieldKeys: ["brandTitle", "brandBody", "stubNote"] },
    { key: "features", label: "Features Column", fieldKeys: ["featuresTitle", "featureLinks"] },
    { key: "use-cases", label: "Use Cases Column", fieldKeys: ["useCasesTitle", "useCaseLinks"] },
    { key: "resources", label: "Resources Column", fieldKeys: ["resourcesTitle", "resourceLinks"] },
    { key: "footer-bar", label: "Footer Bar", fieldKeys: ["bottomLeft", "bottomMiddle", "bottomRight"] },
  ],
  fields: [
    { key: "brandTitle", label: "Brand title", type: "string" },
    { key: "brandBody", label: "Brand body", type: "text" },
    { key: "stubNote", label: "Stub note", type: "text" },
    { key: "featuresTitle", label: "Features column title", type: "string" },
    {
      key: "featureLinks",
      label: "Feature links (Label | URL or text only)",
      type: "stringList",
      placeholder: "3D Drill Visualization | /features/drill-visualization",
    },
    { key: "useCasesTitle", label: "Use cases column title", type: "string" },
    {
      key: "useCaseLinks",
      label: "Use-case links (Label | URL or text only)",
      type: "stringList",
      placeholder: "Mining Investors | /use-cases/mining-investors",
    },
    { key: "resourcesTitle", label: "Resources column title", type: "string" },
    {
      key: "resourceLinks",
      label: "Resource links (Label | URL or text only)",
      type: "stringList",
      placeholder: "Blog Stub",
    },
    { key: "bottomLeft", label: "Bottom line left", type: "string" },
    { key: "bottomMiddle", label: "Bottom line middle", type: "string" },
    { key: "bottomRight", label: "Bottom line right", type: "string" },
  ],
  defaultContent: {
    brandTitle: "Canetoad",
    brandBody: "Template set for conversion architecture review and copy iteration.",
    stubNote: "Items marked as Stub are placeholders and intentionally disabled.",
    featuresTitle: "Features",
    featureLinks: [
      "3D Drill Visualization | /features/drill-visualization",
      "Armchair Prospecting | /features/tenement-tracking",
      "Automated ASX Ingestion | /features/company-intelligence",
      "Time Slider | /features/timeline-maker",
      "Cross-Section and Polygon | /features/cross-section-polygon",
      "Geophysical Magnetics | /features/geophysical-magnetics",
    ],
    useCasesTitle: "Use Cases",
    useCaseLinks: [
      "Mining Investors | /use-cases/mining-investors",
      "Geologists | /use-cases/geologists",
      "Fund Managers | /use-cases/fund-managers",
      "Analysts | /use-cases/analysts",
      "Compliance Teams | /use-cases/compliance-teams",
    ],
    resourcesTitle: "Resources",
    resourceLinks: [
      "Casefleet Use-Case Reference | https://www.casefleet.com/use-cases/family-law-case-management",
      "Blog Stub",
      "Case Studies Stub",
      "Pricing Calculator Stub",
      "Contact | mailto:hello@canetoad.ai",
    ],
    bottomLeft: "Made with purpose in Australia",
    bottomMiddle: "Copyright 2026 Canetoad",
    bottomRight: "Facts in the ground. Not stories in a PDF.",
  },
};

export const drillVisualizationSections = [
  heroSection,
  truthCardsSection,
  structuralProblemSection,
  proofQuoteSection,
  historyShiftSection,
  resourcesSection,
  finalCtaSection,
  footerSection,
] as const;

export const drillVisualizationContainerDefinitions: readonly TemplateContainerDefinition[] = [
  { key: "hero", label: "Hero", description: "Top-of-page entry block", allowedSectionTypes: ["hero"] },
  {
    key: "narrative",
    label: "Narrative",
    description: "Problem framing and context blocks",
    allowedSectionTypes: ["truthCards", "structuralProblem", "historyShift"],
  },
  {
    key: "proof",
    label: "Proof",
    description: "Evidence and objection handling blocks",
    allowedSectionTypes: ["proofQuote", "resourcesAndObjections"],
  },
  { key: "cta", label: "CTA", description: "Decision and conversion section", allowedSectionTypes: ["finalCta"] },
  { key: "footer", label: "Footer", description: "Navigation and legal blocks", allowedSectionTypes: ["footer"] },
];

export const drillVisualizationTemplate: TemplateDefinition<DrillVisualizationTemplateContent> = {
  key: "drillVisualization",
  label: "Drill Visualization",
  sections: drillVisualizationSections,
  containers: drillVisualizationContainerDefinitions,
  defaultContent: {
    _theme: drillDefaultTheme,
    _sections: [
      { id: "hero-1", type: "hero", data: heroSection.defaultContent },
      { id: "truth-cards-1", type: "truthCards", data: truthCardsSection.defaultContent },
      { id: "structural-problem-1", type: "structuralProblem", data: structuralProblemSection.defaultContent },
      { id: "proof-quote-1", type: "proofQuote", data: proofQuoteSection.defaultContent },
      { id: "history-shift-1", type: "historyShift", data: historyShiftSection.defaultContent },
      { id: "resources-1", type: "resourcesAndObjections", data: resourcesSection.defaultContent },
      { id: "final-cta-1", type: "finalCta", data: finalCtaSection.defaultContent },
      { id: "footer-1", type: "footer", data: footerSection.defaultContent },
    ],
    _containers: [
      { id: "hero", key: "hero", label: "Hero", sectionIds: ["hero-1"] },
      {
        id: "narrative",
        key: "narrative",
        label: "Narrative",
        sectionIds: ["truth-cards-1", "structural-problem-1", "history-shift-1"],
      },
      {
        id: "proof",
        key: "proof",
        label: "Proof",
        sectionIds: ["proof-quote-1", "resources-1"],
      },
      { id: "cta", key: "cta", label: "CTA", sectionIds: ["final-cta-1"] },
      { id: "footer", key: "footer", label: "Footer", sectionIds: ["footer-1"] },
    ],
  },
};

function coerceStringValue(x: unknown, fallback: string) {
  return typeof x === "string" && x.trim() ? x.trim() : fallback;
}

export function coerceDrillTheme(theme: unknown): DrillTheme {
  const t = theme && typeof theme === "object" ? (theme as Record<string, unknown>) : {};
  const preset = t.preset === "casefleet" ? "casefleet" : drillDefaultTheme.preset;
  return {
    preset,
    fontFamily: coerceStringValue(t.fontFamily, drillDefaultTheme.fontFamily),
    baseFontSize: coerceStringValue(t.baseFontSize, drillDefaultTheme.baseFontSize),
    primaryColor: coerceStringValue(t.primaryColor, drillDefaultTheme.primaryColor),
    primaryHoverColor: coerceStringValue(t.primaryHoverColor, drillDefaultTheme.primaryHoverColor),
    primaryLightColor: coerceStringValue(t.primaryLightColor, drillDefaultTheme.primaryLightColor),
    secondaryColor: coerceStringValue(t.secondaryColor, drillDefaultTheme.secondaryColor),
    midnightColor: coerceStringValue(t.midnightColor, drillDefaultTheme.midnightColor),
    orangeColor: coerceStringValue(t.orangeColor, drillDefaultTheme.orangeColor),
    greenColor: coerceStringValue(t.greenColor, drillDefaultTheme.greenColor),
    backgroundColor: coerceStringValue(t.backgroundColor, drillDefaultTheme.backgroundColor),
    softBackgroundColor: coerceStringValue(t.softBackgroundColor, drillDefaultTheme.softBackgroundColor),
    panelBackgroundColor: coerceStringValue(t.panelBackgroundColor, drillDefaultTheme.panelBackgroundColor),
    borderColor: coerceStringValue(t.borderColor, drillDefaultTheme.borderColor),
    textColor: coerceStringValue(t.textColor, drillDefaultTheme.textColor),
    textMutedColor: coerceStringValue(t.textMutedColor, drillDefaultTheme.textMutedColor),
    textSoftColor: coerceStringValue(t.textSoftColor, drillDefaultTheme.textSoftColor),
    radiusSm: coerceStringValue(t.radiusSm, drillDefaultTheme.radiusSm),
    radiusMd: coerceStringValue(t.radiusMd, drillDefaultTheme.radiusMd),
    radiusLg: coerceStringValue(t.radiusLg, drillDefaultTheme.radiusLg),
    shadowSm: coerceStringValue(t.shadowSm, drillDefaultTheme.shadowSm),
    shadowMd: coerceStringValue(t.shadowMd, drillDefaultTheme.shadowMd),
    sectionPadding: coerceStringValue(t.sectionPadding, drillDefaultTheme.sectionPadding),
    heroGradientStart: coerceStringValue(t.heroGradientStart, drillDefaultTheme.heroGradientStart),
    heroGradientEnd: coerceStringValue(t.heroGradientEnd, drillDefaultTheme.heroGradientEnd),
    ctaGradientStart: coerceStringValue(t.ctaGradientStart, drillDefaultTheme.ctaGradientStart),
    ctaGradientEnd: coerceStringValue(t.ctaGradientEnd, drillDefaultTheme.ctaGradientEnd),
  };
}

function toHref(value: string, fallback = "/") {
  const href = value.trim();
  return href || fallback;
}

function isExternalHref(href: string) {
  return !href.startsWith("/") && !href.startsWith("#");
}

function splitLinkLine(line: string): { label: string; href?: string } {
  const raw = line.trim();
  if (!raw) return { label: "" };
  const parts = raw.split("|").map((p) => p.trim());
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return { label: parts[0], href: parts[1] };
  }
  return { label: raw };
}

type DrillSectionMediaItem = {
  id: string;
  url: string;
  alt: string;
  caption: string;
};

function coerceSectionMediaMap(raw: unknown): Record<string, DrillSectionMediaItem[]> {
  if (!raw || typeof raw !== "object") return {};
  const obj = raw as Record<string, unknown>;
  const map: Record<string, DrillSectionMediaItem[]> = {};
  for (const [groupKey, value] of Object.entries(obj)) {
    if (!Array.isArray(value)) continue;
    map[groupKey] = value
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item, index) => ({
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `${groupKey}-${index + 1}`,
        url: typeof item.url === "string" ? item.url : "",
        alt: typeof item.alt === "string" ? item.alt : "",
        caption: typeof item.caption === "string" ? item.caption : "",
      }))
      .filter((item) => item.url.trim().length > 0);
  }
  return map;
}

function GroupMediaItems({
  items,
}: {
  items: DrillSectionMediaItem[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="drill-media-stack">
      {items.map((item) => (
        <figure key={item.id} className="drill-card drill-media-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.url.trim()} alt={item.alt.trim() || ""} className="drill-media-image" />
          {item.caption.trim() ? <figcaption className="drill-media-caption">{item.caption.trim()}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}

function LinkMaybe({
  label,
  href,
  preview = false,
  sectionId,
  fieldKey,
  itemIndex,
}: {
  label: string;
  href?: string;
  preview?: boolean;
  sectionId?: string;
  fieldKey?: string;
  itemIndex?: number;
}) {
  if (!label) return null;
  const isStub = !href && /stub/i.test(label);
  const labelNode =
    sectionId && fieldKey ? (
      <CmsSelectable
        enabled={preview}
        sectionId={sectionId}
        fieldKey={fieldKey}
        itemIndex={itemIndex}
      >
        {label}
      </CmsSelectable>
    ) : (
      label
    );
  if (!href) {
    return <span className={isStub ? "drill-stub-link" : "drill-muted-link"}>{labelNode}</span>;
  }
  if (isExternalHref(href)) {
    return (
      <a
        className="drill-link"
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={preview ? (e) => e.preventDefault() : undefined}
      >
        {labelNode}
      </a>
    );
  }
  return (
    <Link className="drill-link" href={href} onClick={preview ? (e) => e.preventDefault() : undefined}>
      {labelNode}
    </Link>
  );
}

function themeVars(theme: DrillTheme) {
  return {
    "--drill-font-family": theme.fontFamily,
    "--drill-font-size-base": theme.baseFontSize,
    "--drill-color-primary": theme.primaryColor,
    "--drill-color-primary-hover": theme.primaryHoverColor,
    "--drill-color-primary-light": theme.primaryLightColor,
    "--drill-color-secondary": theme.secondaryColor,
    "--drill-color-midnight": theme.midnightColor,
    "--drill-color-orange": theme.orangeColor,
    "--drill-color-green": theme.greenColor,
    "--drill-color-bg": theme.backgroundColor,
    "--drill-color-bg-soft": theme.softBackgroundColor,
    "--drill-color-bg-panel": theme.panelBackgroundColor,
    "--drill-color-border": theme.borderColor,
    "--drill-color-text": theme.textColor,
    "--drill-color-text-muted": theme.textMutedColor,
    "--drill-color-text-soft": theme.textSoftColor,
    "--drill-radius-sm": theme.radiusSm,
    "--drill-radius-md": theme.radiusMd,
    "--drill-radius-lg": theme.radiusLg,
    "--drill-shadow-sm": theme.shadowSm,
    "--drill-shadow-md": theme.shadowMd,
    "--drill-section-padding": theme.sectionPadding,
    "--drill-hero-gradient-start": theme.heroGradientStart,
    "--drill-hero-gradient-end": theme.heroGradientEnd,
    "--drill-cta-gradient-start": theme.ctaGradientStart,
    "--drill-cta-gradient-end": theme.ctaGradientEnd,
  } as React.CSSProperties;
}

export function DrillVisualizationTemplate({
  content,
  preview = false,
}: {
  content: DrillVisualizationTemplateContent;
  preview?: boolean;
}) {
  const theme = coerceDrillTheme(content._theme);
  const sections = orderSectionsByContainers(content._sections ?? [], content._containers ?? []);

  return (
    <div className={`drill-shell drill-theme-${theme.preset}`} style={themeVars(theme)}>
      {preview ? (
        <div className="drill-notice-bar">
          <div className="drill-container">
            <strong>Preview Mode:</strong> Editing in CMS with live design token simulation.
          </div>
        </div>
      ) : null}
      <main>
        {sections.map((s) => {
            if (s.type === "hero") return <HeroSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "truthCards") return <TruthCardsSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "structuralProblem") return <StructuralSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "proofQuote") return <ProofQuoteSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "historyShift") return <HistoryShiftSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "resourcesAndObjections") return <ResourcesSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "finalCta") return <FinalCtaSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            return <FooterSection key={s.id} id={s.id} content={s.data} preview={preview} />;
          })}
      </main>
    </div>
  );
}

function HeroSection({ id, content, preview }: { id: string; content: DrillHeroContent; preview: boolean }) {
  const quickLinks = [
    { text: content.quickLink1Text, href: content.quickLink1Href, fieldKey: "quickLink1Text" },
    { text: content.quickLink2Text, href: content.quickLink2Href, fieldKey: "quickLink2Text" },
    { text: content.quickLink3Text, href: content.quickLink3Href, fieldKey: "quickLink3Text" },
  ].filter((x) => x.text.trim());
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);

  return (
    <section className="drill-hero">
      <div className="drill-container drill-hero-grid">
        <div className="drill-hero-copy">
          <span className="drill-kicker">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="kicker" value={content.kicker} />
          </span>
          <h1>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="headline" value={content.headline} />
          </h1>
          <p>
            <CmsInlineText
              enabled={preview}
              sectionId={id}
              fieldKey="blurb"
              value={content.blurb}
              multiline
            />
          </p>
          <div className="drill-btn-group">
            <Link
              href={toHref(content.primaryCtaHref)}
              className="drill-btn drill-btn-primary"
              onClick={preview ? (e) => e.preventDefault() : undefined}
            >
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="primaryCtaText" value={content.primaryCtaText} />
            </Link>
            <Link
              href={toHref(content.secondaryCtaHref)}
              className="drill-btn drill-btn-outline"
              onClick={preview ? (e) => e.preventDefault() : undefined}
            >
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="secondaryCtaText" value={content.secondaryCtaText} />
            </Link>
          </div>
          {quickLinks.length > 0 ? (
            <div className="drill-page-links">
              {quickLinks.map((q, idx) => (
                <Link
                  key={`${q.href}-${idx}`}
                  href={toHref(q.href)}
                  onClick={preview ? (e) => e.preventDefault() : undefined}
                >
                  <CmsInlineText
                    enabled={preview}
                    sectionId={id}
                    fieldKey={q.fieldKey}
                    value={q.text}
                  />
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <div className="drill-hero-visual">
          <div className="drill-screen">
            <div className="drill-screen-stack">
            {content.visualMainImageUrl.trim() ? (
              // eslint-disable-next-line @next/next/no-img-element
                <img src={content.visualMainImageUrl.trim()} alt="" className="drill-screen-main-image" />
            ) : (
                <div className="drill-screen-placeholder">Main image</div>
            )}

            {content.visualFloatImageUrl.trim() ? (
                <div className="drill-screen-float-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={content.visualFloatImageUrl.trim()} alt="" />
              </div>
            ) : null}
            </div>
            <div className="drill-screen-label">
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="visualCaption" value={content.visualCaption} />
            </div>
          </div>
          <GroupMediaItems items={mediaByGroup.visual ?? []} />
        </div>
      </div>
    </section>
  );
}

function TruthCardsSection({ id, content, preview }: { id: string; content: DrillTruthCardsContent; preview: boolean }) {
  const cards = [
    { title: content.card1Title, body: content.card1Body, titleKey: "card1Title", bodyKey: "card1Body" },
    { title: content.card2Title, body: content.card2Body, titleKey: "card2Title", bodyKey: "card2Body" },
    { title: content.card3Title, body: content.card3Body, titleKey: "card3Title", bodyKey: "card3Body" },
  ];
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);

  return (
    <section className="drill-section drill-section-alt">
      <div className="drill-container">
        <div className="drill-section-head">
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="heading" value={content.heading} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="subheading" value={content.subheading} multiline />
          </p>
        </div>
        <div className="drill-grid drill-grid-3">
        {cards.map((card, idx) => (
            <article key={idx} className="drill-card">
              <h3>
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={card.titleKey} value={card.title} />
              </h3>
              <p>
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={card.bodyKey} value={card.body} multiline />
              </p>
              <GroupMediaItems items={mediaByGroup[`card-${idx + 1}`] ?? []} />
          </article>
        ))}
        </div>
      </div>
    </section>
  );
}

function StructuralSection({ id, content, preview }: { id: string; content: DrillStructuralContent; preview: boolean }) {
  const links = [
    { text: content.rightLink1Text, href: content.rightLink1Href, fieldKey: "rightLink1Text" },
    { text: content.rightLink2Text, href: content.rightLink2Href, fieldKey: "rightLink2Text" },
    { text: content.rightLink3Text, href: content.rightLink3Href, fieldKey: "rightLink3Text" },
  ].filter((x) => x.text.trim());
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);

  return (
    <section className="drill-section">
      <div className="drill-container drill-feature-row">
        <article className="drill-feature-panel">
          <span className="drill-badge">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="badge" value={content.badge} />
          </span>
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftTitle" value={content.leftTitle} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftBody" value={content.leftBody} multiline />
          </p>
          <ul className="drill-feature-list">
          {(content.leftBullets ?? []).map((item, idx) => (
            <li key={`${item}-${idx}`}>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftBullets" itemIndex={idx} value={item} />
            </li>
          ))}
        </ul>
          <GroupMediaItems items={mediaByGroup.left ?? []} />
      </article>

        <article className="drill-feature-panel">
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="rightTitle" value={content.rightTitle} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="rightBody" value={content.rightBody} multiline />
          </p>
        {links.length > 0 ? (
            <div className="drill-page-links">
            {links.map((item, idx) => (
                <Link
                  key={`${item.href}-${idx}`}
                  href={toHref(item.href)}
                  onClick={preview ? (e) => e.preventDefault() : undefined}
                >
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={item.fieldKey} value={item.text} />
              </Link>
            ))}
          </div>
        ) : null}
          <GroupMediaItems items={mediaByGroup.right ?? []} />
      </article>
      </div>
    </section>
  );
}

function ProofQuoteSection({ id, content, preview }: { id: string; content: DrillProofContent; preview: boolean }) {
  const outcomes = [
    { title: content.outcome1Title, body: content.outcome1Body, titleKey: "outcome1Title", bodyKey: "outcome1Body" },
    { title: content.outcome2Title, body: content.outcome2Body, titleKey: "outcome2Title", bodyKey: "outcome2Body" },
  ];
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);

  return (
    <section className="drill-section drill-section-alt">
      <div className="drill-container drill-feature-row drill-feature-row-reverse">
        <article className="drill-feature-panel">
          <span className="drill-badge">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="badge" value={content.badge} />
          </span>
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="title" value={content.title} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="body" value={content.body} multiline />
          </p>
          <div className="drill-grid drill-grid-2">
          {outcomes.map((o, idx) => (
              <div key={idx} className="drill-step-card">
                <div className="drill-step-num">Outcome {idx + 1}</div>
                <h3>
                  <CmsInlineText enabled={preview} sectionId={id} fieldKey={o.titleKey} value={o.title} />
                </h3>
                <p>
                  <CmsInlineText enabled={preview} sectionId={id} fieldKey={o.bodyKey} value={o.body} multiline />
                </p>
                <GroupMediaItems items={mediaByGroup[`outcome-${idx + 1}`] ?? []} />
            </div>
          ))}
        </div>
          <GroupMediaItems items={mediaByGroup.intro ?? []} />
      </article>

        <aside className="drill-pull-quote">
          <div className="drill-quote-icon">&quot;</div>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="quote" value={content.quote} multiline />
          </p>
          <div className="drill-quote-attribution">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="quoteAttribution" value={content.quoteAttribution} />
          </div>
          <GroupMediaItems items={mediaByGroup.quote ?? []} />
        </aside>
      </div>
    </section>
  );
}

function HistoryShiftSection({ id, content, preview }: { id: string; content: DrillHistoryContent; preview: boolean }) {
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);
  return (
    <section className="drill-section">
      <div className="drill-container drill-feature-row">
        <article className="drill-feature-panel">
          <span className="drill-badge">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftBadge" value={content.leftBadge} />
          </span>
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftTitle" value={content.leftTitle} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftBody" value={content.leftBody} multiline />
          </p>
          <ul className="drill-feature-list">
          {(content.leftBullets ?? []).map((item, idx) => (
            <li key={`${item}-${idx}`}>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftBullets" itemIndex={idx} value={item} />
            </li>
          ))}
        </ul>
          <GroupMediaItems items={mediaByGroup.left ?? []} />
      </article>

        <article className="drill-feature-panel">
          <span className="drill-badge">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="rightBadge" value={content.rightBadge} />
          </span>
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="rightTitle" value={content.rightTitle} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="rightBody" value={content.rightBody} multiline />
          </p>
        <Link
          href={toHref(content.rightCtaHref)}
            className="drill-btn drill-btn-outline"
            onClick={preview ? (e) => e.preventDefault() : undefined}
        >
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="rightCtaText" value={content.rightCtaText} />
        </Link>
          <GroupMediaItems items={mediaByGroup.right ?? []} />
      </article>
      </div>
    </section>
  );
}

function ResourcesSection({ id, content, preview }: { id: string; content: DrillResourcesContent; preview: boolean }) {
  const resourceCards = [
    { title: content.resource1Title, body: content.resource1Body, titleKey: "resource1Title", bodyKey: "resource1Body" },
    { title: content.resource2Title, body: content.resource2Body, titleKey: "resource2Title", bodyKey: "resource2Body" },
    { title: content.resource3Title, body: content.resource3Body, titleKey: "resource3Title", bodyKey: "resource3Body" },
  ];
  const objectionCards = [
    { title: content.objection1Title, body: content.objection1Body, titleKey: "objection1Title", bodyKey: "objection1Body" },
    { title: content.objection2Title, body: content.objection2Body, titleKey: "objection2Title", bodyKey: "objection2Body" },
  ];
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);

  return (
    <section className="drill-section drill-section-alt">
      <div className="drill-container">
        <div className="drill-section-head">
          <h2>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="heading" value={content.heading} />
          </h2>
          <p>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="subheading" value={content.subheading} multiline />
          </p>
        </div>
        <GroupMediaItems items={mediaByGroup.intro ?? []} />
        <div className="drill-grid drill-grid-3">
        {resourceCards.map((card, idx) => (
            <article key={idx} className="drill-card">
              <h3>
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={card.titleKey} value={card.title} />
              </h3>
              <p>
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={card.bodyKey} value={card.body} multiline />
              </p>
              <GroupMediaItems items={mediaByGroup[`resource-${idx + 1}`] ?? []} />
          </article>
        ))}
      </div>

        <div className="drill-grid drill-grid-2 drill-grid-top-gap">
        {objectionCards.map((card, idx) => (
            <article key={idx} className="drill-card">
              <h3>
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={card.titleKey} value={card.title} />
              </h3>
              <p>
                <CmsInlineText enabled={preview} sectionId={id} fieldKey={card.bodyKey} value={card.body} multiline />
              </p>
              <GroupMediaItems items={mediaByGroup[`objection-${idx + 1}`] ?? []} />
          </article>
        ))}
        </div>
      </div>
    </section>
  );
}

function FinalCtaSection({ id, content, preview }: { id: string; content: DrillCtaContent; preview: boolean }) {
  const mediaByGroup = coerceSectionMediaMap((content as unknown as Record<string, unknown>)._media);
  return (
    <section className="drill-cta-section">
      <div className="drill-container">
        <h2>
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="heading" value={content.heading} />
        </h2>
        <p>
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="body" value={content.body} multiline />
        </p>
        <Link
          href={toHref(content.buttonHref)}
          className="drill-btn drill-btn-primary"
          onClick={preview ? (e) => e.preventDefault() : undefined}
        >
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="buttonText" value={content.buttonText} />
        </Link>
        <GroupMediaItems items={mediaByGroup.content ?? []} />
      </div>
    </section>
  );
}

function FooterSection({ id, content, preview }: { id: string; content: DrillFooterContent; preview: boolean }) {
  const featureLinks = (content.featureLinks ?? []).map(splitLinkLine).filter((x) => x.label);
  const useCaseLinks = (content.useCaseLinks ?? []).map(splitLinkLine).filter((x) => x.label);
  const resourceLinks = (content.resourceLinks ?? []).map(splitLinkLine).filter((x) => x.label);

  return (
    <footer className="drill-footer">
      <div className="drill-container">
        <div className="drill-footer-grid">
          <div>
            <h4>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="brandTitle" value={content.brandTitle} />
            </h4>
            <p>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="brandBody" value={content.brandBody} multiline />
            </p>
            <p className="drill-stub-note">
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="stubNote" value={content.stubNote} multiline />
            </p>
        </div>

        <div>
            <h4>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="featuresTitle" value={content.featuresTitle} />
            </h4>
            <ul className="drill-footer-links">
            {featureLinks.map((item, idx) => (
                <li key={idx}>
                  <LinkMaybe
                    label={item.label}
                    href={item.href}
                    preview={preview}
                    sectionId={id}
                    fieldKey="featureLinks"
                    itemIndex={idx}
                  />
                </li>
            ))}
            </ul>
        </div>

        <div>
            <h4>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="useCasesTitle" value={content.useCasesTitle} />
            </h4>
            <ul className="drill-footer-links">
            {useCaseLinks.map((item, idx) => (
                <li key={idx}>
                  <LinkMaybe
                    label={item.label}
                    href={item.href}
                    preview={preview}
                    sectionId={id}
                    fieldKey="useCaseLinks"
                    itemIndex={idx}
                  />
                </li>
            ))}
            </ul>
        </div>

        <div>
            <h4>
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="resourcesTitle" value={content.resourcesTitle} />
            </h4>
            <ul className="drill-footer-links">
            {resourceLinks.map((item, idx) => (
                <li key={idx}>
                  <LinkMaybe
                    label={item.label}
                    href={item.href}
                    preview={preview}
                    sectionId={id}
                    fieldKey="resourceLinks"
                    itemIndex={idx}
                  />
                </li>
            ))}
            </ul>
          </div>
        </div>

        <div className="drill-footer-bottom">
          <span>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="bottomLeft" value={content.bottomLeft} />
          </span>
          <span>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="bottomMiddle" value={content.bottomMiddle} />
          </span>
          <span>
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="bottomRight" value={content.bottomRight} />
          </span>
        </div>
      </div>
    </footer>
  );
}
