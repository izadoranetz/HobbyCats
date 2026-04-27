import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { StateService, HobbyData } from '../../services/state.service';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './home.html',
})
export class HomeComponent implements OnDestroy {
  private state = inject(StateService);

  user = this.state.user;
  hobbies = this.state.hobbies;
  totalSaved = this.state.totalSaved;
  todaySaved = computed(() => this.state.todayScreenTimeSaved());
  badge = computed(() => this.state.getFirstUnlockedBadge());
  statsMessage = computed(() => this.todaySaved() > 0 ? 'You are absolutely crushing it!' : 'Let\'s get started');

  activeTimerHobby = signal<string | null>(null);
  timerSeconds = signal(0);
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  timerDisplay = computed(() => {
    const s = this.timerSeconds();
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  });

  dots(hobby: HobbyData): boolean[] {
    return this.state.getLast20DaysDots(hobby);
  }

  progress(hobby: HobbyData): number {
    return Math.min((hobby.totalCheckins / 20) * 100, 100);
  }

  isDoneToday(hobbyName: string): boolean {
    return this.state.hasDoneCheckinToday(hobbyName);
  }

  startCheckin(hobby: HobbyData) {
    if (this.activeTimerHobby() || this.isDoneToday(hobby.name)) return;
    this.activeTimerHobby.set(hobby.name);
    this.timerSeconds.set(15 * 60);
    this.timerInterval = setInterval(() => {
      const curr = this.timerSeconds();
      if (curr <= 1) {
        this.finishCheckin();
      } else {
        this.timerSeconds.set(curr - 1);
      }
    }, 1000);
  }

  finishCheckin() {
    const name = this.activeTimerHobby();
    if (name) this.state.doCheckin(name);
    this.activeTimerHobby.set(null);
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.timerSeconds.set(0);
  }

  ngOnDestroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
  }
}
