import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastSubject = new BehaviorSubject<Toast | null>(null);
  public toast$: Observable<Toast | null> = this.toastSubject.asObservable();

  /**
   * Show success toast
   */
  success(message: string, duration: number = 3000): void {
    this.show({ message, type: 'success', duration });
  }

  /**
   * Show error toast
   */
  error(message: string, duration: number = 5000): void {
    this.show({ message, type: 'error', duration });
  }

  /**
   * Show info toast
   */
  info(message: string, duration: number = 3000): void {
    this.show({ message, type: 'info', duration });
  }

  /**
   * Show warning toast
   */
  warning(message: string, duration: number = 4000): void {
    this.show({ message, type: 'warning', duration });
  }

  /**
   * Show toast with custom configuration
   */
  private show(toast: Toast): void {
    this.toastSubject.next(toast);
    
    // Auto-hide after duration
    if (toast.duration) {
      setTimeout(() => {
        this.hide();
      }, toast.duration);
    }
  }

  /**
   * Hide current toast
   */
  hide(): void {
    this.toastSubject.next(null);
  }
}
