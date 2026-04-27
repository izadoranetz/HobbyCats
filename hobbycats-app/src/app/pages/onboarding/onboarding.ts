import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StateService, HOBBY_CONFIG } from '../../services/state.service';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './onboarding.html',
})
export class OnboardingComponent {
  private router = inject(Router);
  private state = inject(StateService);

  step = signal(1);

  name = '';
  city = '';
  birthYear = 0;
  email = '';
  password = '';
  repeatPassword = '';
  selectedHobbies: string[] = [];
  validationError = signal('');

  readonly hobbies = Object.keys(HOBBY_CONFIG);

  goStep2() {
    if (!this.name.trim() || !this.city.trim() || !this.birthYear) {
      this.validationError.set('Please fill in all fields.');
      return;
    }
    this.validationError.set('');
    this.step.set(2);
  }

  goStep3() {
    if (!this.email.trim() || !this.password.trim()) {
      this.validationError.set('Please fill in all fields.');
      return;
    }
    if (this.password !== this.repeatPassword) {
      this.validationError.set('Passwords do not match.');
      return;
    }
    this.validationError.set('');
    this.step.set(3);
  }

  toggleHobby(hobby: string) {
    const idx = this.selectedHobbies.indexOf(hobby);
    if (idx > -1) {
      this.selectedHobbies = this.selectedHobbies.filter(h => h !== hobby);
    } else {
      this.selectedHobbies = [...this.selectedHobbies, hobby];
    }
  }

  isSelected(hobby: string): boolean {
    return this.selectedHobbies.includes(hobby);
  }

  finish() {
    if (this.selectedHobbies.length < 3) {
      this.validationError.set('Please pick at least 3 hobbies.');
      return;
    }
    this.state.setUser({
      name: this.name.trim(),
      city: this.city.trim(),
      birthYear: String(this.birthYear),
      email: this.email.trim(),
      joinedYear: new Date().getFullYear(),
    });
    this.state.setHobbies(this.selectedHobbies);
    this.router.navigate(['/home']);
  }
}
