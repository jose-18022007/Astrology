import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoaderService } from '../services/loader.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  private activeRequests = 0;

  constructor(private loader: LoaderService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Increment active requests and show loader
    if (this.activeRequests === 0) {
      this.loader.show();
    }
    this.activeRequests++;

    return next.handle(request).pipe(
      finalize(() => {
        // Decrement active requests
        this.activeRequests--;
        
        // Hide loader when no active requests
        if (this.activeRequests === 0) {
          this.loader.hide();
        }
      })
    );
  }
}
