export interface WcImage {
    id: number;
    src: string;
    thumbnail: string;
    name: string;
    alt: string;
}

export interface WcCategory {
    id: number;
    name: string;
    slug: string;
    description?: string;
    parent?: number;
    count?: number;
    image?: WcImage | null;
}

export interface WcAttributeTerm {
    id: number;
    name: string;
    slug: string;
}

export interface WcAttribute {
    id: number;
    name: string;
    taxonomy: string;
    has_variations: boolean;
    terms: WcAttributeTerm[];
}

export interface WcTag {
    id: number;
    name: string;
    slug: string;
}

export interface WcPrices {
    price: string;
    regular_price: string;
    sale_price: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
}

export interface WcProduct {
    id: number;
    name: string;
    slug: string;
    type: string;
    short_description: string;
    description: string;
    sku: string;
    prices: WcPrices;
    images: WcImage[];
    categories: WcCategory[];
    tags?: WcTag[];
    attributes?: WcAttribute[];
    is_in_stock: boolean;
    is_purchasable: boolean;
    on_sale: boolean;
    average_rating: string;
    review_count: number;
}

export interface WcCartItem {
    key: string;
    id: number;
    quantity: number;
    name: string;
    images: WcImage[];
    prices: WcPrices;
    totals: {
        line_subtotal: string;
        line_total: string;
        currency_code: string;
        currency_symbol: string;
    };
}

export interface WcCart {
    items: WcCartItem[];
    items_count: number;
    totals: {
        total_items: string;
        total_discount: string;
        total_shipping: string;
        total_price: string;
        currency_code: string;
        currency_symbol: string;
    };
    coupons: Array<{
        code: string;
        totals: {
            total_discount: string;
        };
    }>;
}

export interface WcListResponse<T> {
    data: T[];
    total: number;
    totalPages: number;
}