import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
  HttpResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

/**
 * HTTP Interceptor for handling common concerns:
 * - Adding authentication headers
 * - Logging requests/responses
 * - Global error handling
 * - Adding common headers
 */
@Injectable()
export class HttpRequestInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Clone the request to add common headers
    let modifiedRequest = request.clone({
      setHeaders: {
        'Content-Type': 'application/json',
        // Add authorization token if available
        // 'Authorization': `Bearer ${this.getAuthToken()}`
      }
    });

    // Log the outgoing request
    console.log('HTTP Request:', {
      method: modifiedRequest.method,
      url: modifiedRequest.url,
      headers: modifiedRequest.headers,
      body: modifiedRequest.body
    });

    return next.handle(modifiedRequest).pipe(
      tap(event => {
        // Log successful responses
        if (event instanceof HttpResponse) {
          console.log('HTTP Response:', {
            url: event.url,
            status: event.status,
            body: event.body
          });
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return this.handleError(error);
      })
    );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
      console.error('Client-side error:', error.error.message);
    } else {
      // Server-side error
      errorMessage = `Server Error: ${error.status} - ${error.message}`;
      console.error(`Server-side error: Status ${error.status}`, error.error);

      // Handle specific error codes
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request: Please check your input';
          break;
        case 401:
          errorMessage = 'Unauthorized: Please login again';
          // Optionally redirect to login
          // this.router.navigate(['/login']);
          break;
        case 403:
          errorMessage = 'Forbidden: You do not have permission';
          break;
        case 404:
          errorMessage = 'Not Found: Resource not found';
          break;
        case 500:
          errorMessage = 'Internal Server Error: Please try again later';
          break;
        case 503:
          errorMessage = 'Service Unavailable: Please try again later';
          break;
        default:
          errorMessage = error.error?.message || errorMessage;
      }
    }

    // You can integrate with message service here
    // this.messageService.error('Error', errorMessage);

    return throwError(() => ({
      ...error,
      message: errorMessage
    }));
  }

  /**
   * Get authentication token from storage
   * Implement your token retrieval logic here
   */
  private getAuthToken(): string | null {
    // Example: return localStorage.getItem('auth_token');
    return null;
  }
}
