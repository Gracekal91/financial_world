export interface ApiErrorResponse {
    success: false;
    statusCode: number;
    message: string;
    errors: string[];
    path: string;
    timestamp: string;
}

export interface ApiErrorResponse {
    success: false;
    statusCode: number;
    code: string;
    message: string;
    errors: string[];
    path: string;
    timestamp: string;
}