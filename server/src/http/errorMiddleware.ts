import { type ErrorRequestHandler, type RequestHandler } from 'express';
import { reportServerError } from '../observability/errorReporting';
import { logger } from '../observability/logger';

const DEFAULT_SERVER_ERROR_MESSAGE = 'Something went wrong';

type ErrorWithStatus = Error & {
  status?: unknown;
  statusCode?: unknown;
  code?: unknown;
};

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
};

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const statusCode = getStatusCode(error);
  const isServerError = statusCode >= 500;

  const requestId = typeof req.id === 'string' ? req.id : undefined;

  if (isServerError) {
    (req.log ?? logger).error({ err: error }, 'Unhandled server error');
    reportServerError(error, requestId);
  }

  res.status(statusCode).json({
    error: {
      code: isServerError ? 'INTERNAL_SERVER_ERROR' : getPublicErrorCode(error),
      message: isServerError ? DEFAULT_SERVER_ERROR_MESSAGE : getPublicErrorMessage(error),
      ...(isServerError && requestId ? { requestId } : {}),
    },
  });
};

function getStatusCode(error: unknown): number {
  if (isErrorWithStatus(error)) {
    const status = Number(error.statusCode ?? error.status);

    if (Number.isInteger(status) && status >= 400 && status <= 599) {
      return status;
    }
  }

  return 500;
}

function getPublicErrorCode(error: unknown): string {
  if (isErrorWithStatus(error) && typeof error.code === 'string') {
    return error.code;
  }

  return 'REQUEST_ERROR';
}

function getPublicErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Request failed';
}

function isErrorWithStatus(error: unknown): error is ErrorWithStatus {
  return typeof error === 'object' && error !== null;
}
