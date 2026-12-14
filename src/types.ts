export type Link = { label: string; url: string };
export type CardItem = { icon: string; title: string; sub: string };

export type Profile = {
  name: string; degreeLabel: string; tagline: string; headline: string; intro: string;
  roles: string[]; cardItems: CardItem[]; location: string; email: string; phone: string;
  languages: string; avatar: string; cvUrl: string; availability: string;
};
export type Highlight = { value: string; label: string; sub: string };
export type Detail = { title: string; body: string };
export type ResearchSection = { id: string; title: string; body: string };
export type Figure = { src: string; caption: string };
export type Research = {
  eyebrow: string; title: string; summary: string; status: string; topics: string[]; tools: string[];
  sections: ResearchSection[]; figures: Figure[]; documents: Link[];
};
export type Project = {
  slug: string; title: string; category: string; year: string; summary: string; description: string;
  tools: string[]; thumbnail: string; links: Link[];
};
export type Experience = {
  role: string; org: string; location: string; period: string; type: string; summary: string;
  responsibilities: string[]; skills: string[]; achievements: string[];
};
export type SkillItem = { name: string; level: string; note: string };
export type SkillGroup = { category: string; description: string; items: SkillItem[] };
export type Education = { type: string; title: string; institution: string; period: string; detail: string };
export type Publication = { type: string; title: string; authors: string; venue: string; year: string; status: string; url: string };

export type Content = {
  site: { title: string; description: string; url: string; keywords: string; showPlaceholders?: boolean };
  profile: Profile;
  highlights: Highlight[];
  about: { bio: string[]; details: Detail[] };
  interests: string[];
  research: Research;
  projectCategories: string[];
  projects: Project[];
  experience: Experience[];
  skills: SkillGroup[];
  education: Education[];
  publications: Publication[];
  contact: { heading: string; note: string; links: Link[] };
  builtAt: string;
};
