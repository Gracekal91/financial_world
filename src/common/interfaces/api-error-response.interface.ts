export interface ApiErrorResponse {
    success: false;
    statusCode: number;
    code: string;
    message: string;
    errors: string[];
    path: string;
    requestId: string | null;
    timestamp: string;
}