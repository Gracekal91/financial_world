import {
    getPaginationOffset,
    createPaginationMeta,
} from './pagination.util';

describe('Pagination utilities', () => {
    describe('getPaginationOffset', () => {
        it('should return zero for the first page', () => {
            expect(getPaginationOffset(1, 20)).toBe(0);
        });

        it('should calculate the correct offset', () => {
            expect(getPaginationOffset(3, 20)).toBe(40);
        });
    });

    describe('createPaginationMeta', () => {
        it('should calculate pagination metadata', () => {
            expect(createPaginationMeta(2, 20, 100)).toEqual({
                page: 2,
                limit: 20,
                totalItems: 100,
                totalPages: 5,
                hasNextPage: true,
                hasPreviousPage: true,
            });
        });
    });
});