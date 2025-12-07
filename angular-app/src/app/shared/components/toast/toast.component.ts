import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {
  toast$!: Observable<Toast | null>;

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.toast$ = this.toastService.toast$;
  }

  close(): void {
    this.toastService.hide();
  }
}
