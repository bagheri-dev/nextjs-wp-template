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

export interface WpCategory extends WpTerm {
    description: string;
    parent: number;
    count: number;
}

export interface WpTag extends WpTerm {
    description: string;
    count: number;
}

export interface WpAuthor {
    id: number;
    name: string;
    slug: string;
    description: string;
    url: string;
    avatar_urls?: Record<string, string>;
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
    author?: number;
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

export interface WpQueryParams {
    page?: number;
    per_page?: number;
    search?: string;
    slug?: string;
    categories?: number | string;
    tags?: number | string;
    author?: number | string;
    order?: "asc" | "desc";
    orderby?: "date" | "id" | "include" | "title" | "slug" | "modified";
    [key: string]: string | number | boolean | undefined;
}

export interface WpListResponse<T> {
    data: T[];
    total: number;
    totalPages: number;
}