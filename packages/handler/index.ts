export class AppError extends Error {
    public readonly statusCode: number;
    public readonly isOperational: boolean;
    public readonly details?: any;

    constructor(message: string, statusCode: number, isOperational = true, details?: any) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.details = details;
        Error.captureStackTrace(this, this.constructor);
    }
}

// Error handler : ex. not found 
export class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(message, 404);
    }
}

// Error handler : ex. validation error
export class ValidationError extends AppError {
    constructor(message = "Invalid request data", details?: any) {
        super(message, 400, true, details)
    }
}

// Error handler: Authentication error
export class AuthError extends AppError {
    constructor(message = "Unauthorized access") {
        super(message, 401);
    }
}

// Error handler: Forbidden access
export class ForbiddenError extends AppError {
    constructor(message = "Access forbidden") {
        super(message, 403);
    }
}

// Error in Database (For MongoDB/PostgreSQL)
export class DatabaseError extends AppError {
    constructor(message = "Database Operation Failed", details?: any) {
        super(message, 500, true, details);
    }
}

// Error handler: Rate limit error
export class RateLimitError extends AppError {
    constructor(message = "Too many requests, please try again later.") {
        super(message, 429);
    }   
}