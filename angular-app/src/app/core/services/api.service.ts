import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BirthDetails } from '../../shared/models/birth-details.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Generate Small PDF
   * POST /api/generate-small-pdf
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
   * Generate Medium PDF (if you add this endpoint later)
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
   * Generate Large PDF (if you add this endpoint later)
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
}
