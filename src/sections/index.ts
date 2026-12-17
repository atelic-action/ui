/**
 * `@atelic-action/ui/sections`: the page scale sections a marketing site
 * composes, moved here from template-marketing in 0.19.0 (ATE-643), with the
 * `SiteConfig` contract they and `SiteShell` read. Their styles are
 * `@atelic-action/ui/styles/sections.css`; a section imports no stylesheet of
 * its own.
 */

export type {
	ScheduleConfig,
	ScheduleKind,
	ScheduleMaterial,
	ScheduleMode,
	ScheduleModeWords,
} from "../forms/scheduleConfig";
export type { Source, SourceDetail, SourceOption } from "../forms/source";
export {
	type BreadcrumbItem,
	type BreadcrumbListData,
	type BreadcrumbListElement,
	breadcrumbListJSONLD,
} from "../lib/breadcrumbList";
export {
	type ContactFormField,
	type ContactFormValues,
	isPhoneNumber,
	isZIP,
} from "../lib/contactForm";
export { isHoneypotFilled } from "../lib/honeypot";
export { type ClockOptions, formatClock, formatHoursRange, isClosed } from "../lib/hours";
export { type EventParams, trackEvent } from "../lib/trackEvent";
export type { Mark } from "../primitives/MarkRow";
export {
	SourceSelector,
	type SourceSelectorProps,
} from "../primitives/SourceSelector";
export type { ImageSet, ImageSource } from "../types";
export { BlogBrowser, type BlogBrowserProps } from "./BlogBrowser";
export { BlogIndex, type BlogIndexItem, type BlogIndexProps, relatedPosts } from "./BlogIndex";
export { BlogPost, type BlogPostDoc, type BlogPostProps } from "./BlogPost";
export { Breadcrumbs, type BreadcrumbsProps } from "./Breadcrumbs";
export {
	CalloutPanel,
	type CalloutPanelItem,
	type CalloutPanelProps,
} from "./CalloutPanel";
export {
	type ComparisonRow,
	type ComparisonState,
	ComparisonTable,
	type ComparisonTableProps,
} from "./ComparisonTable";
export {
	ContactForm,
	type ContactFormAddress,
	type ContactFormConsent,
	type ContactFormFailure,
	type ContactFormLabels,
	type ContactFormPlaceholders,
	type ContactFormProps,
	type ContactFormSent,
	type ContactFormThanks,
	type ContactThanksWords,
} from "./ContactForm";
export {
	ContactInfoCard,
	type ContactInfoCardProps,
	type ContactInfoCardSite,
	type ContactPhone,
} from "./ContactInfoCard";
export { ContactSection, type ContactSectionProps } from "./ContactSection";
export { type Credential, CredentialList, type CredentialListProps } from "./CredentialList";
export { CTASection, type CTASectionImage, type CTASectionProps } from "./CTASection";
export {
	EMBED_WAIT_MS,
	EmbeddedScriptFrame,
	type EmbeddedScriptFrameProps,
	type EmbedReadyMessage,
} from "./EmbeddedScriptFrame";
export { ExpandList, type ExpandListItem, type ExpandListProps } from "./ExpandList";
export {
	FAQBrowser,
	type FAQBrowserProps,
	type FAQCategory,
	type FAQCTA,
	type FAQEntry,
} from "./FAQBrowser";
export { FAQList, type FAQListItem, type FAQListProps, type FAQRowLabels } from "./FAQList";
export { FeatureDetail, type FeatureDetailLink, type FeatureDetailProps } from "./FeatureDetail";
export { type FeatureCard, FeatureGrid, type FeatureGridProps } from "./FeatureGrid";
export {
	FormThanks,
	type FormThanksAction,
	type FormThanksProps,
	type FormThanksRow,
} from "./FormThanks";
export { FullBleedVideo, type FullBleedVideoProps } from "./FullBleedVideo";
export { Gallery, type GalleryPhoto, type GalleryProps } from "./Gallery";
export { Hero, type HeroCTA, type HeroProps, type HeroTrustItem } from "./Hero";
export {
	HighlightGrid,
	type HighlightGridByColumns,
	type HighlightGridByWidth,
	type HighlightGridItem,
	type HighlightGridProps,
} from "./HighlightGrid";
export { HoursTable, type HoursTableProps } from "./HoursTable";
export {
	type InfoRow,
	type InfoRowAction,
	type InfoRowIcon,
	InfoRows,
	type InfoRowsProps,
} from "./InfoRows";
export { JumpRail, type JumpRailItem, type JumpRailProps } from "./JumpRail";
export { type LegalBlock, type LegalDoc, LegalPage, type LegalPageProps } from "./LegalPage";
export {
	type LinkColumn,
	type LinkColumnLink,
	type LinkColumnMore,
	LinkColumns,
	type LinkColumnsProps,
	LinkRow,
	type LinkRowProps,
} from "./LinkColumns";
export {
	LocationSection,
	type LocationSectionProps,
	type LocationSectionSite,
} from "./LocationSection";
export { type LocationEntry, Locations, type LocationsProps } from "./Locations";
export { LogoMarquee, type LogoMarqueeProps } from "./LogoMarquee";
export { MapEmbed, type MapEmbedProps, type MapEmbedSite } from "./MapEmbed";
export { Marquee, type MarqueeProps } from "./Marquee";
export { PageHero, type PageHeroProps } from "./PageHero";
export { PricingBand, type PricingBandProps } from "./PricingBand";
export { PricingCard, type PricingCardProps } from "./PricingCard";
export { type ProcessStep, ProcessSteps, type ProcessStepsProps } from "./ProcessSteps";
export { ProfileCards, type ProfileCardsProps, type ProfileItem } from "./ProfileCards";
export {
	ProofFact,
	type ProofFactProps,
	type ProofItem,
	ProofStrip,
	type ProofStripProps,
} from "./ProofStrip";
export {
	firstBandGround,
	ResourceBrowser,
	type ResourceBrowserHero,
	type ResourceBrowserProps,
} from "./ResourceBrowser";
export { type RevealSlide, RevealSlider, type RevealSliderProps } from "./RevealSlider";
export { ReviewCarousel, type ReviewCarouselProps, type ReviewStat } from "./ReviewCarousel";
export { type ReviewItem, ReviewWall, type ReviewWallProps } from "./ReviewWall";
export {
	type ScheduleRequestAddress,
	type ScheduleRequestConsent,
	type ScheduleRequestField,
	ScheduleRequestForm,
	type ScheduleRequestFormProps,
	type ScheduleRequestLabels,
	type ScheduleRequestValues,
} from "./ScheduleRequestForm";
export { SplitSection, type SplitSectionProps } from "./SplitSection";
export {
	StepForm,
	type StepFormLabels,
	type StepFormProps,
	type StepFormSummaryRow,
} from "./StepForm";
export type {
	Address,
	Clock,
	CTA,
	Density,
	Founder,
	GateConfig,
	NavItem,
	OpeningHours,
	SiteConfig,
	SiteLink,
	SocialLink,
	Surface,
} from "./siteConfig";
