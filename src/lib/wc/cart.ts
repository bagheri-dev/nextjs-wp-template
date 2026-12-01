import { wcFetch } from "./client";
import type { WcCart } from "./types";

export interface WcCartResponse {
    cart: WcCart;
    cartToken: string | null;
}

export const wcCart = {
    get: async (cartToken?: string): Promise<WcCartResponse> => {
        const { data, cartToken: newToken } = await wcFetch<WcCart>("cart", {
            cartToken,
            noStore: true,
        });

        return { cart: data, cartToken: newToken };
    },

    addItem: async (
        productId: number,
        quantity = 1,
        cartToken?: string
    ): Promise<WcCartResponse> => {
        const { data, cartToken: newToken } = await wcFetch<WcCart>(
            "cart/add-item",
            {
                method: "POST",
                cartToken,
                body: { id: productId, quantity },
                noStore: true,
            }
        );

        return { cart: data, cartToken: newToken };
    },

    updateItem: async (
        itemKey: string,
        quantity: number,
        cartToken: string
    ): Promise<WcCartResponse> => {
        const { data, cartToken: newToken } = await wcFetch<WcCart>(
            "cart/update-item",
            {
                method: "POST",
                cartToken,
                body: { key: itemKey, quantity },
                noStore: true,
            }
        );

        return { cart: data, cartToken: newToken };
    },

    removeItem: async (
        itemKey: string,
        cartToken: string
    ): Promise<WcCartResponse> => {
        const { data, cartToken: newToken } = await wcFetch<WcCart>(
            "cart/remove-item",
            {
                method: "POST",
                cartToken,
                body: { key: itemKey },
                noStore: true,
            }
        );

        return { cart: data, cartToken: newToken };
    },
};