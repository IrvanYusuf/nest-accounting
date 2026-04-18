import { BadRequestException, ValidationPipeOptions } from '@nestjs/common';

function formatErrors(errors: any[]) {
    const result: Record<string, any> = {};

    errors.forEach((err) => {
        if (err.constraints) {
            result[err.property] = Object.values(err.constraints);
        }

        if (err.children && err.children.length > 0) {
            result[err.property] = formatErrors(err.children);
        }
    });

    return result;
}

export const validationOptions: ValidationPipeOptions = {
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) => {
        return new BadRequestException({
            statusCode: 400,
            message: 'Validation failed',
            errors: formatErrors(errors),
        });
    },
};