import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { ErrorHandlerService } from '../services/error-handler.service';
import { LoaderService } from '../services/loader.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private errorHandler: ErrorHandlerService,
    private loader: LoaderService
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Hide loader on error
        this.loader.hide();
        
        // Handle the error
        return this.errorHandler.handleError(error);
      }),
      finalize(() => {
        // Ensure loader is hidden after request completes
        // (with a small delay to prevent flickering)
        setTimeout(() => {
          if (!this.loader.isLoading()) {
            this.loader.hide();
          }
        }, 100);
      })
    );
  }
}
