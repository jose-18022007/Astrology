export interface BirthDetails {
  name: string;
  dob: string;  // DD/MM/YYYY
  tob: string;  // HH:MM
  lat: number;
  lon: number;
  tz: number;
  email?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PdfResponse {
  blob: Blob;
  filename: string;
}
