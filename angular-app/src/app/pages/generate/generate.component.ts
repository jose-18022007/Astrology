import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormComponent } from '../../features/form/form.component';
import { PdfService } from '../../core/services/pdf.service';
import { LoaderService } from '../../core/services/loader.service';
import { ToastService } from '../../core/services/toast.service';
import { BirthDetails } from '../../shared/models/birth-details.model';

@Component({
  selector: 'app-generate',
  standalone: true,
  imports: [CommonModule, FormComponent],
  templateUrl: './generate.component.html',
  styleUrls: ['./generate.component.css']
})
export class GenerateComponent {
  
  constructor(
    private pdfService: PdfService,
    private loaderService: LoaderService,
    private toastService: ToastService,
    private router: Router
  ) {}

  onGeneratePdf(data: { birthDetails: BirthDetails; pdfType: string }): void {
    this.loaderService.show('PDF உருவாக்குகிறது...');

    let pdfObservable;
    
    switch (data.pdfType) {
      case 'small':
        pdfObservable = this.pdfService.generateSmallPdf(data.birthDetails);
        break;
      case 'medium':
        pdfObservable = this.pdfService.generateMediumPdf(data.birthDetails);
        break;
      case 'large':
        pdfObservable = this.pdfService.generateLargePdf(data.birthDetails);
        break;
      default:
        pdfObservable = this.pdfService.generateSmallPdf(data.birthDetails);
    }

    pdfObservable.subscribe({
      next: (blob: Blob) => {
        this.loaderService.hide();
        
        // Generate filename
        const filename = `${data.birthDetails.name}_ஜாதகம்_${new Date().getTime()}.pdf`;
        
        // Download PDF directly
        this.pdfService.downloadPdf(blob, filename);
        
        // Show success message
        this.toastService.success(`PDF வெற்றிகரமாக உருவாக்கப்பட்டது! பதிவிறக்கம் தொடங்கியது...`, 5000);
      },
      error: (error) => {
        this.loaderService.hide();
        console.error('PDF generation error:', error);
        this.toastService.error('PDF உருவாக்குவதில் பிழை ஏற்பட்டது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்', 5000);
      }
    });
  }
}
