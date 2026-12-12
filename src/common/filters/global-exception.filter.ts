import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';

import type { Request, Response } from 'express';

import type { ApiErrorResponse } from '../interfaces/api-error-response.interface';
import { DomainException } from '../exceptions/domain.exception';
import { DOMAIN_EXCEPTION_STATUS } from '../exceptions/domain-exception-status';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(
        GlobalExceptionFilter.name,
    );

    catch(exception: unknown, host: ArgumentsHost): void {
        const context = host.switchToHttp();

        const request = context.getRequest<Request>();
        const response = context.getResponse<Response>();

        const requestIdHeader = response.getHeader('X-Request-ID');

        const requestId =
            typeof requestIdHeader === 'string'
                ? requestIdHeader
                : null;

        const statusCode =
            exception instanceof DomainException
                ? (DOMAIN_EXCEPTION_STATUS[exception.code] ??
                    HttpStatus.INTERNAL_SERVER_ERROR)
                : exception instanceof HttpException
                    ? exception.getStatus()
                    : HttpStatus.INTERNAL_SERVER_ERROR;

        let message = 'Internal server error';
        let errors: string[] = [];
        let code = `HTTP_${statusCode}`;

        if (
            exception instanceof DomainException &&
            statusCode < HttpStatus.INTERNAL_SERVER_ERROR
        ) {
            code = exception.code;
            message = exception.message;
        }

        if (
            exception instanceof HttpException &&
            statusCode < HttpStatus.INTERNAL_SERVER_ERROR
        ) {
            const exceptionResponse = exception.getResponse();

            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse;
            } else if ('message' in exceptionResponse) {
                const details = exceptionResponse.message;

                if (Array.isArray(details)) {
                    message = 'Validation failed';

                    errors = details.filter(
                        (item: unknown): item is string =>
                            typeof item === 'string',
                    );
                } else if (typeof details === 'string') {
                    message = details;
                }
            }
        }

        if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error({
                event: 'http.request.failed',
                requestId,
                method: request.method,
                statusCode,
                code,
                errorType:
                    exception instanceof Error
                        ? exception.name
                        : 'UnknownError',
            });
        }

        const errorResponse: ApiErrorResponse = {
            success: false,
            statusCode,
            code,
            message,
            errors,
            path: request.path,
            requestId,
            timestamp: new Date().toISOString(),
        };

        response.status(statusCode).json(errorResponse);
    }
}