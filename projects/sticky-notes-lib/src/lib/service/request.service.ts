import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

/**
 * Configuration options for HTTP requests
 */
export interface RequestOptions {
  headers?: HttpHeaders | { [header: string]: string | string[] };
  params?: HttpParams | { [param: string]: string | string[] };
  observe?: 'body' | 'response';
  responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
  reportProgress?: boolean;
  withCredentials?: boolean;
}

/**
 * Central HTTP Request Service
 * Provides a unified interface for all HTTP operations
 */
@Injectable({
  providedIn: 'root'
})
export class RequestService {
  private baseUrl: string = '';

  constructor(private http: HttpClient) {
    // You can set baseUrl from environment or config
    // this.baseUrl = environment.apiUrl || '';
  }

  /**
   * Set the base URL for all requests
   */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }

  /**
   * Generic request method supporting all HTTP methods
   * @param method - HTTP method (GET, POST, PUT, DELETE, PATCH)
   * @param endpoint - API endpoint
   * @param data - Request body (optional)
   * @param options - Request options (optional)
   */
  request<T = any>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    endpoint: string,
    data?: any,
    options?: RequestOptions
  ): Observable<T> {
    const url = this.buildUrl(endpoint);
    const httpOptions = this.buildHttpOptions(options);

    let request$: Observable<any>;

    switch (method) {
      case 'GET':
        request$ = this.http.get<T>(url, httpOptions);
        break;
      case 'POST':
        request$ = this.http.post<T>(url, data, httpOptions);
        break;
      case 'PUT':
        request$ = this.http.put<T>(url, data, httpOptions);
        break;
      case 'DELETE':
        request$ = this.http.delete<T>(url, httpOptions);
        break;
      case 'PATCH':
        request$ = this.http.patch<T>(url, data, httpOptions);
        break;
      default:
        return throwError(() => new Error(`Unsupported HTTP method: ${method}`));
    }

    return request$.pipe(
      catchError(this.handleError)
    );
  }

  /**
   * GET request with query parameters
   * @param endpoint - API endpoint
   * @param params - Query parameters object
   * @param options - Request options (optional)
   */
  get<T = any>(
    endpoint: string,
    params?: any,
    options?: RequestOptions
  ): Observable<HttpResponse<T[]>> {
    const url = this.buildUrl(endpoint);
    const httpOptions: any = {
      ...this.buildHttpOptions(options),
      params: this.buildHttpParams(params),
      observe: 'response'
    };

    return this.http.get<T[]>(url, httpOptions) as Observable<HttpResponse<T[]>>;
  }

  /**
   * POST request
   */
  post<T = any>(endpoint: string, data: any, options?: RequestOptions): Observable<T> {
    return this.request<T>('POST', endpoint, data, options);
  }

  /**
   * PUT request
   */
  put<T = any>(endpoint: string, data: any, options?: RequestOptions): Observable<T> {
    return this.request<T>('PUT', endpoint, data, options);
  }

  /**
   * DELETE request
   */
  delete<T = any>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.request<T>('DELETE', endpoint, null, options);
  }

  /**
   * PATCH request
   */
  patch<T = any>(endpoint: string, data: any, options?: RequestOptions): Observable<T> {
    return this.request<T>('PATCH', endpoint, data, options);
  }

  /**
   * Build full URL from endpoint
   */
  private buildUrl(endpoint: string): string {
    if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
      return endpoint;
    }
    return `${this.baseUrl}${endpoint}`;
  }

  /**
   * Build HTTP options from request options
   */
  private buildHttpOptions(options?: RequestOptions): any {
    return options || {};
  }

  /**
   * Build HttpParams from object
   */
  private buildHttpParams(params?: any): HttpParams {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key];
        if (value !== null && value !== undefined) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    
    return httpParams;
  }

  /**
   * Error handler
   */
  private handleError(error: any): Observable<never> {
    console.error('HTTP Error:', error);
    return throwError(() => error);
  }
}
