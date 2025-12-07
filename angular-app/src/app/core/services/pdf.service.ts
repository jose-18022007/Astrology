import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BirthDetails } from '../../shared/models/birth-details.model';

@Injectable({
  providedIn: 'root'
})
export class PdfService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Generate Small PDF
   */
  generateSmallPdf(birthDetails: BirthDetails): Observable<Blob> {
    return this.http.post(
      `${this.apiUrl}/generate-small-pdf`,
      birthDetails,
      {
        responseType: 'blob',
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        })
      }
    );
  }

  /**
   * Generate Medium PDF
   */
  generateMediumPdf(birthDetails: BirthDetails): Observable<Blob> {
    return this.http.post(
      `${this.apiUrl}/generate-medium-pdf`,
      birthDetails,
      {
        responseType: 'blob',
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        })
      }
    );
  }

  /**
   * Generate Large PDF
   */
  generateLargePdf(birthDetails: BirthDetails): Observable<Blob> {
    return this.http.post(
      `${this.apiUrl}/generate-large-pdf`,
      birthDetails,
      {
        responseType: 'blob',
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        })
      }
    );
  }

  /**
   * Download PDF blob as file
   */
  downloadPdf(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Create object URL for PDF preview
   */
  createPdfUrl(blob: Blob): string {
    return window.URL.createObjectURL(blob);
  }

  /**
   * Revoke object URL
   */
  revokePdfUrl(url: string): void {
    window.URL.revokeObjectURL(url);
  }
}
