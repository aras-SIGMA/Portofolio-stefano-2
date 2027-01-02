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
    problem: string | null;
    solution: string | null;
    result: string | null;
    language: string | null;
    demo: string | null;
    download_url: string | null;
    platform: 'web' | 'android' | 'desktop' | null;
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

export type AnalyticsData = {
    range: number;
    totals: {
        pageviews: number;
        clicks: number;
        fallbacks: number;
        visitors: number;
        open_errors: number;
        errors_in_range: number;
    };
    daily: Array<{
        date: string;
        pageviews: number;
        clicks: number;
        fallbacks: number;
    }>;
    topEvents: Array<{ event: string; total: number }>;
    topPaths: Array<{ path: string | null; total: number }>;
    fallbacks: Array<{ event: string; total: number }>;
    recentErrors: ErrorLog[];
    health: {
        status: string;
        database: string;
        content: { profile: number; projects: number; copy_entries: number };
        retention_days: number;
    };
};

export type ErrorLog = {
    id: number;
    source: string;
    message: string;
    path: string | null;
    context: Record<string, unknown> | null;
    occurrences: number;
    resolved_at: string | null;
    created_at: string;
    updated_at: string;
};

export type MonthlyReportSummary = {
    id: number;
    month: string;
    stats: {
        pageviews: number;
        clicks: number;
        fallbacks: number;
        visitors: number;
        active_days: number;
        errors_in_month: number;
        open_errors: number;
    };
    created_at: string;
};

export type MonthlyReportDetail = MonthlyReportSummary & {
    markdown: string;
    csv: string;
};
