import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

export interface ErrorMessage {
  title: string;
  message: string;
  type: 'error' | 'warning' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {

  /**
   * Handle HTTP errors
   */
  handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage: ErrorMessage;

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = {
        title: 'கிளையன்ட் பிழை',
        message: `பிழை: ${error.error.message}`,
        type: 'error'
      };
    } else {
      // Server-side error
      errorMessage = this.getServerErrorMessage(error);
    }

    console.error('HTTP Error:', errorMessage);
    return throwError(() => errorMessage);
  }

  /**
   * Get user-friendly error message based on status code
   */
  private getServerErrorMessage(error: HttpErrorResponse): ErrorMessage {
    switch (error.status) {
      case 400:
        return {
          title: 'தவறான கோரிக்கை',
          message: 'தயவுசெய்து அனைத்து புலங்களையும் சரியாக நிரப்பவும்',
          type: 'warning'
        };
      case 401:
        return {
          title: 'அங்கீகரிக்கப்படவில்லை',
          message: 'தயவுசெய்து மீண்டும் உள்நுழையவும்',
          type: 'error'
        };
      case 403:
        return {
          title: 'அணுகல் மறுக்கப்பட்டது',
          message: 'இந்த வளத்தை அணுக உங்களுக்கு அனுமதி இல்லை',
          type: 'error'
        };
      case 404:
        return {
          title: 'கிடைக்கவில்லை',
          message: 'கோரப்பட்ட வளம் கிடைக்கவில்லை',
          type: 'warning'
        };
      case 500:
        return {
          title: 'சர்வர் பிழை',
          message: 'சர்வரில் பிழை ஏற்பட்டது. தயவுசெய்து பின்னர் முயற்சிக்கவும்',
          type: 'error'
        };
      case 503:
        return {
          title: 'சேவை கிடைக்கவில்லை',
          message: 'சேவை தற்காலிகமாக கிடைக்கவில்லை. தயவுசெய்து பின்னர் முயற்சிக்கவும்',
          type: 'error'
        };
      default:
        return {
          title: 'பிழை ஏற்பட்டது',
          message: error.error?.message || 'ஏதோ தவறு நடந்துவிட்டது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்',
          type: 'error'
        };
    }
  }

  /**
   * Log error to console (can be extended to send to logging service)
   */
  logError(error: any): void {
    console.error('Application Error:', error);
    // TODO: Send to logging service (e.g., Sentry, LogRocket)
  }
}
