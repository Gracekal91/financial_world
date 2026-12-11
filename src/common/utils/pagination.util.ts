import type {
    PaginationMeta,
} from '../interfaces/paginated-response.interface';

export function getPaginationOffset(
    page: number,
    limit: number,
): number {
    const offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset) || offset < 0) {
        throw new RangeError('Invalid pagination offset');
    }

    return offset;
}

export function createPaginationMeta(
    page: number,
    limit: number,
    totalItems: number,
): PaginationMeta {
    const totalPages = Math.ceil(totalItems / limit);

    return {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
    };
}