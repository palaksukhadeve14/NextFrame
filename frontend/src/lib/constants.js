import {
  Code2, Briefcase, Presentation, Mic2, Trophy, Handshake,
  Music, Plane, Landmark, HeartHandshake, Sparkles,
} from "lucide-react";

export const EXPERIENCE_GROUPS = [
  {
    id: "academic",
    label: "Academic and professional",
    templates: [
      {
        id: "hackathon", label: "Hackathon", icon: Code2,
        blurb: "Team builds, late nights and demo-day wins.",
        prompts: {
          whatExperienced: "What did you build or work on?",
          whatLearned: "What technical or teamwork challenges did you face, and what did you learn?",
          people: "Who was on your team, or who did you meet?",
          moments: "Any moment you'll remember, such as a first deploy or a last-minute fix?",
          explore: "What would you like to build or explore further?",
        },
      },
      {
        id: "internship", label: "Internship", icon: Briefcase,
        blurb: "Work you did, people you worked with.",
        prompts: {
          whatExperienced: "What did you work on during the internship?",
          whatLearned: "Which skills or lessons will you carry forward?",
          people: "Who did you work with or learn from?",
          moments: "What was your proudest or toughest moment?",
          explore: "What would you like to go deeper into?",
        },
      },
      {
        id: "workshop", label: "Workshop", icon: Presentation,
        blurb: "Hands-on sessions and new skills.",
        prompts: {
          whatExperienced: "What did the workshop cover and what did you try?",
          whatLearned: "What new skill or idea did you take away?",
          people: "Who ran it or who did you attend with?",
          moments: "What was the best part?",
          explore: "What do you want to practise next?",
        },
      },
      {
        id: "conference", label: "Conference / Seminar", icon: Mic2,
        blurb: "Talks, panels and ideas worth keeping.",
        prompts: {
          whatExperienced: "Which talks or sessions did you attend?",
          whatLearned: "Which idea stayed with you?",
          people: "Who did you meet or go with?",
          moments: "Was there a talk or conversation that stood out?",
          explore: "What would you like to follow up on?",
        },
      },
      {
        id: "competition", label: "Competition", icon: Trophy,
        blurb: "Contests, rounds, results and growth.",
        prompts: {
          whatExperienced: "What was the competition and what did you take part in?",
          whatLearned: "What did the result teach you?",
          people: "Who competed with or against you?",
          moments: "Which round or moment do you remember most?",
          explore: "What would you like to improve before the next one?",
        },
      },
      {
        id: "networking", label: "Networking", icon: Handshake,
        blurb: "Conversations that opened doors.",
        prompts: {
          whatExperienced: "What was the event and who did you talk to?",
          whatLearned: "What did you learn from those conversations?",
          people: "Who did you meet?",
          moments: "Which conversation stood out?",
          explore: "Who or what would you like to follow up with?",
        },
      },
    ],
  },
  {
    id: "personal",
    label: "Personal and beyond academics",
    templates: [
      {
        id: "concert", label: "Concert / Festival", icon: Music,
        blurb: "Music, crowds and a night to remember.",
        prompts: {
          whatExperienced: "What did you experience?",
          whatLearned: "Did it change how you think or feel about anything?",
          people: "Who did you go with? You can write \"I went alone\".",
          moments: "What were your memorable moments?",
          explore: "Is there anything it made you want to try?",
        },
      },
      {
        id: "trip", label: "Travel / Trip", icon: Plane,
        blurb: "Places, plans that changed, new views.",
        prompts: {
          whatExperienced: "Where did you go and what did you do?",
          whatLearned: "What did the trip teach you about yourself or the place?",
          people: "Who travelled with you, or who did you meet?",
          moments: "What are the moments you'll tell people about?",
          explore: "Where or what would you like to explore next?",
        },
      },
      {
        id: "cultural", label: "Cultural Event", icon: Landmark,
        blurb: "Traditions, performances and community.",
        prompts: {
          whatExperienced: "What was the event and how did you take part?",
          whatLearned: "What did you learn about the culture or community?",
          people: "Who did you attend with or meet?",
          moments: "What was memorable?",
          explore: "What would you like to learn more about?",
        },
      },
      {
        id: "volunteering", label: "Volunteering", icon: HeartHandshake,
        blurb: "Time given, impact seen.",
        prompts: {
          whatExperienced: "What did you do as a volunteer?",
          whatLearned: "What did it teach you?",
          people: "Who did you work alongside or help?",
          moments: "Which moment mattered most?",
          explore: "How would you like to keep contributing?",
        },
      },
      {
        id: "other", label: "Other / Custom", icon: Sparkles,
        blurb: "Anything else worth remembering.",
        prompts: {
          whatExperienced: "What happened and what did you take part in?",
          whatLearned: "What did you learn?",
          people: "Who did you meet or go with?",
          moments: "What moments stand out?",
          explore: "What would you like to explore further?",
        },
      },
    ],
  },
];

/** Journal field labels exactly as written in the MVP (section 3.1). Template prompts appear as placeholders. */
export const FIELD_LABELS = {
  title: "Experience / Event Name",
  experienceType: "Experience Type",
  location: "Where was the event held?",
  whatExperienced: "What did you experience?",
  whatLearned: "What did you learn?",
  people: "People you met or went with",
  moments: "Memorable Moments",
  explore: "What would you like to implement or explore further?",
};

export const ALL_TEMPLATES = EXPERIENCE_GROUPS.flatMap((g) => g.templates);
export const getTemplate = (id) => ALL_TEMPLATES.find((t) => t.id === id) ?? ALL_TEMPLATES.at(-1);

export const PLAN_STATUS = {
  active: { label: "Active", tone: "frame" },
  completed: { label: "Completed", tone: "ok" },
  // Legacy states kept so an older saved record can still be displayed.
  pending_review: { label: "Awaiting review", tone: "warn" },
  rejected: { label: "Rejected", tone: "bad" },
};

/** Business rule: at most two saved action plans per experience, one of them AI. */
export const MAX_PLANS_PER_EXPERIENCE = 2;


export const INTEREST_SUGGESTIONS = [
  "Design",
  "Music",
  "Public Speaking",
  "Travel",
  "Writing",
  "Photography",
  "Volunteering",
];

