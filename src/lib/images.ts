export const IMAGES = {
  heroMountains: "/images/hero-mountains.jpg",
  closingSea: "/images/closing-sea.jpg",
  journalBrands: "/images/journal-brands.jpg",
  journalCreators: "/images/journal-creators.jpg",
  journalEditors: "/images/journal-editors.jpg",
  journalCompliance: "/images/journal-compliance.jpg",
} as const;

export function getJournalCover(category: string): string {
  switch (category) {
    case "Brands":
      return IMAGES.journalBrands;
    case "Creators":
      return IMAGES.journalCreators;
    case "Editors":
      return IMAGES.journalEditors;
    case "Compliance":
      return IMAGES.journalCompliance;
    default:
      return IMAGES.journalBrands;
  }
}
