import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BirthDetails } from '../../shared/models/birth-details.model';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.css']
})
export class FormComponent {
  @Output() generatePdf = new EventEmitter<{ birthDetails: BirthDetails; pdfType: string }>();

  birthForm: FormGroup;
  selectedPdfType: string = 'small';

  pdfTypes = [
    { value: 'small', label: 'சிறிய PDF', description: 'அடிப்படை விவரங்கள்' },
    { value: 'medium', label: 'நடுத்தர PDF', description: 'விரிவான விவரங்கள்' },
    { value: 'large', label: 'பெரிய PDF', description: 'முழு அறிக்கை' }
  ];

  constructor(private fb: FormBuilder) {
    this.birthForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      dob: ['', Validators.required],
      tob: ['', Validators.required],
      lat: ['', [Validators.required, Validators.min(-90), Validators.max(90)]],
      lon: ['', [Validators.required, Validators.min(-180), Validators.max(180)]],
      tz: ['5.5', [Validators.required, Validators.min(-12), Validators.max(14)]]
    });
  }

  onSubmit(): void {
    if (this.birthForm.valid) {
      // Convert date from YYYY-MM-DD to DD/MM/YYYY format
      const dateValue = this.birthForm.value.dob;
      const [year, month, day] = dateValue.split('-');
      const formattedDate = `${day}/${month}/${year}`;

      const birthDetails: BirthDetails = {
        name: this.birthForm.value.name,
        dob: formattedDate, // Use formatted date
        tob: this.birthForm.value.tob, // Time is already in HH:MM format
        lat: parseFloat(this.birthForm.value.lat),
        lon: parseFloat(this.birthForm.value.lon),
        tz: parseFloat(this.birthForm.value.tz)
      };

      this.generatePdf.emit({
        birthDetails,
        pdfType: this.selectedPdfType
      });
    } else {
      this.markFormGroupTouched(this.birthForm);
      alert('தயவுசெய்து அனைத்து புலங்களையும் சரியாக நிரப்பவும்');
    }
  }

  selectPdfType(type: string): void {
    this.selectedPdfType = type;
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  // Helper methods for validation
  isFieldInvalid(fieldName: string): boolean {
    const field = this.birthForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.birthForm.get(fieldName);
    if (field?.hasError('required')) {
      return 'இந்த புலம் தேவை';
    }
    if (field?.hasError('minlength')) {
      return 'குறைந்தபட்சம் 2 எழுத்துக்கள் தேவை';
    }
    if (field?.hasError('min') || field?.hasError('max')) {
      return 'தவறான மதிப்பு';
    }
    return '';
  }
}
