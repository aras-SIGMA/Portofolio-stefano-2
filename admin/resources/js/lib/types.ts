export type Profile = {
    id: number;
    name: string;
    username: string | null;
    roles: string[];
    tagline: string | null;
    location: string | null;
    status: string | null;
    about: string[];
    email: string | null;
    github: string | null;
    linkedin: string | null;
    whatsapp: string | null;
    photo: string | null;
};

export type Project = {
    id: number;
    name: string;
    description: string | null;
    language: string | null;
    demo: string | null;
    repo: string | null;
    featured: boolean;
    sort_order: number;
    thumbnail: string | null;
};

export type SkillGroup = {
    id: number;
    category: string;
    skills: string[];
    sort_order: number;
};

export type Certification = {
    id: number;
    title: string;
    issuer: string | null;
    year: string | null;
    category: string | null;
    link: string | null;
    image: string | null;
    sort_order: number;
};

export type CopyEntry = {
    id: number;
    key: string;
    group: string;
    id_text: string;
    en_text: string;
};
