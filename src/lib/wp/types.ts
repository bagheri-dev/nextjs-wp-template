export interface WpRendered {
    rendered: string;
}

export interface WpImage {
    id: number;
    url: string;
    width: number;
    height: number;
    alt: string;
}

export interface WpTerm {
    id: number;
    name: string;
    slug: string;
}

export interface WpSeo {
    title: string;
    description: string;
    canonical: string;
    ogImage: string | null;
}

export interface WpBaseItem<TAcf = Record<string, unknown>> {
    id: number;
    slug: string;
    status: string;
    type: string;
    date: string;
    modified: string;
    title: WpRendered;
    content: WpRendered;
    excerpt: WpRendered;
    featured_image_data: WpImage | null;
    acf_fields: TAcf | null;
    taxonomies_data: Record<string, WpTerm[]>;
    seo_data: WpSeo;
}

export interface WpMenuItem {
    id: number;
    title: string;
    url: string;
    target: string;
    children: WpMenuItem[];
}

export interface WpSiteConfig<TOptions = Record<string, unknown>> {
    site: {
        name: string;
        description: string;
        url: string;
        logo: string | null;
    };
    menus: Record<string, WpMenuItem[]>;
    options: TOptions | null;
}

export interface WpListResponse<T> {
    data: T[];
    total: number;
    totalPages: number;
}