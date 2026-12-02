export class WordPressAPIError extends Error {
    readonly status: number;
    readonly endpoint: string;
    readonly code?: string;

    constructor(
        message: string,
        status: number,
        endpoint: string,
        code?: string
    ) {
        super(message);
        this.name = "WordPressAPIError";
        this.status = status;
        this.endpoint = endpoint;
        this.code = code;
    }
}