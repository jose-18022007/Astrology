import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  features = [
    {
      icon: '📊',
      title: 'விரிவான ஜாதக அறிக்கை',
      description: 'உங்கள் முழு ஜாதக விவரங்களை தமிழில் பெறுங்கள்'
    },
    {
      icon: '🌙',
      title: 'கிரக நிலைகள்',
      description: 'அனைத்து கிரகங்களின் நிலைகளும் நட்சத்திரங்களும்'
    },
    {
      icon: '📈',
      title: 'தசா காலங்கள்',
      description: 'விம்சோத்தரி தசா மற்றும் புக்தி காலங்கள்'
    },
    {
      icon: '🎯',
      title: 'லக்னம் மற்றும் சார்ட்கள்',
      description: 'D1, D9 மற்றும் பிற பிரிவு சார்ட்கள்'
    },
    {
      icon: '📱',
      title: 'மொபைல் நட்பு',
      description: 'எந்த சாதனத்திலும் பயன்படுத்த எளிதானது'
    },
    {
      icon: '⚡',
      title: 'உடனடி PDF',
      description: 'சில நொடிகளில் PDF பதிவிறக்கம்'
    }
  ];
}
