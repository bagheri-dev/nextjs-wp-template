import { wpFetch } from "@/lib/wp/client";
import { wcFetch } from "./client";

export interface WcCheckoutAddress {
    first_name: string;
    last_name: string;
    address_1: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
    email?: string;
    phone?: string;
}

export interface WcCheckoutPayload {
    billing_address: WcCheckoutAddress;
    shipping_address: Omit<WcCheckoutAddress, "email">;
    payment_method: string;
    customer_note?: string;
}

export interface WcCheckoutResponse {
    order_id: number;
    order_number: string;
    order_key: string;
    status: string;
    payment_method: string;
    payment_result: {
        payment_status: "success" | "failure" | "pending" | "error";
        payment_details: Array<{ key: string; value: string }>;
        redirect_url: string;
    };
}

export interface CardToCardConfig {
    success: boolean;
    enabled: boolean;
    title: string;
    description: string;
    card_number: string;
    account_holder: string;
}

export interface ZarinpalConfig {
    success: boolean;
    enabled: boolean;
    title: string;
    description: string;
    callback_url: string;
}

export const wcCheckout = {
    placeOrder: async (
        payload: WcCheckoutPayload,
        cartToken: string,
    ): Promise<WcCheckoutResponse> => {
        const { data } = await wcFetch<WcCheckoutResponse>("checkout", {
            method: "POST",
            cartToken,
            body: payload,
            noStore: true,
        });

        return data;
    },

    getCardToCardConfig: async (): Promise<CardToCardConfig | null> => {
        try {
            const { data } = await wpFetch<CardToCardConfig>(
                "primer-card-to-card/v1/payment-method",
                {
                    tags: ["wc", "payment-method"],
                    revalidate: 300,
                },
            );
            return data?.success ? data : null;
        } catch {
            return null;
        }
    },

    getZarinpalConfig: async (): Promise<ZarinpalConfig | null> => {
        try {
            const { data } = await wpFetch<ZarinpalConfig>(
                "primer-zarinpal/v1/payment-method",
                {
                    tags: ["wc", "payment-method"],
                    revalidate: 300,
                },
            );
            return data?.success ? data : null;
        } catch {
            return null;
        }
    },
};