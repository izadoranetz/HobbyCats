import { Injectable, signal, computed } from '@angular/core';

export interface HobbyData {
  name: string;
  icon: string;
  color: string;
  checkins: string[];
  totalCheckins: number;
}

export interface UserData {
  name: string;
  city: string;
  birthYear: string;
  email: string;
  joinedYear: number;
}

export interface GroupPost {
  author: string;
  text: string;
  date: string;
}

export interface MockGroup {
  id: number;
  name: string;
  category: string;
  icon: string;
  color: string;
  city: string;
  members: number;
}

export interface AppState {
  user: UserData | null;
  hobbies: HobbyData[];
  joinedGroups: number[];
  posts: Record<string, GroupPost[]>;
  totalScreenTimeSaved: number;
}

export const HOBBY_CONFIG: Record<string, { icon: string; color: string }> = {
  Art: { icon: '🎨', color: '#C8EEFF' },
  Music: { icon: '🎸', color: '#FF9090' },
  Literature: { icon: '📚', color: '#D4F5E0' },
  Culinary: { icon: '🍳', color: '#FFF3C8' },
  Gardening: { icon: '🌿', color: '#C8F5D4' },
  Dancing: { icon: '💃', color: '#F5C8F5' },
  Photography: { icon: '📷', color: '#C8D4F5' },
  Meditation: { icon: '🧘', color: '#D4C8F5' },
  Writting: { icon: '✏️', color: '#F5E8C8' },
  Crochet: { icon: '🧶', color: '#F5C8D4' },
};

export const MOCK_GROUPS: MockGroup[] = [
  { id: 1, name: 'Aquarelists from New Jersey', category: 'Art', icon: '🎨', color: '#C8EEFF', city: 'New Jersey', members: 47 },
  { id: 2, name: 'Night Readers Club', category: 'Literature', icon: '📚', color: '#D4F5E0', city: 'New York', members: 83 },
  { id: 3, name: 'Urban Gardeners', category: 'Gardening', icon: '🌿', color: '#C8F5D4', city: 'Chicago', members: 31 },
  { id: 4, name: 'Foodies United', category: 'Culinary', icon: '🍳', color: '#FFF3C8', city: 'Boston', members: 29 },
  { id: 5, name: 'Daily Meditation Circle', category: 'Meditation', icon: '🧘', color: '#D4C8F5', city: 'Miami', members: 62 },
  { id: 6, name: 'Guitar & Soul', category: 'Music', icon: '🎸', color: '#FF9090', city: 'Austin', members: 38 },
];

export const MOCK_POSTS: Record<number, GroupPost[]> = {
  1: [
    { author: 'Ana', text: 'Just finished my first watercolor! 🎨', date: '2 days ago' },
    { author: 'Carlos', text: '300g paper makes such a difference. Try it!', date: '4 days ago' },
    { author: 'Beatriz', text: 'Anyone want to meet this weekend to paint together?', date: '1 week ago' },
  ],
  2: [
    { author: 'Diego', text: 'Finished "The Alchemist" in 3 days. Who has read it?', date: '1 day ago' },
    { author: 'Ana', text: 'I recommend "One Hundred Years of Solitude" for our next read!', date: '3 days ago' },
  ],
};

const DEFAULT_STATE: AppState = {
  user: null,
  hobbies: [],
  joinedGroups: [],
  posts: {},
  totalScreenTimeSaved: 0,
};

@Injectable({ providedIn: 'root' })
export class StateService {
  private readonly KEY = 'hobbycats_v1';
  private _state = signal<AppState>(this.load());

  readonly isLoggedIn = computed(() => this._state().user !== null);
  readonly user = computed(() => this._state().user);
  readonly hobbies = computed(() => this._state().hobbies);
  readonly joinedGroups = computed(() => this._state().joinedGroups);
  readonly totalSaved = computed(() => this._state().totalScreenTimeSaved);

  private load(): AppState {
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? JSON.parse(raw) : { ...DEFAULT_STATE };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  private save() {
    localStorage.setItem(this.KEY, JSON.stringify(this._state()));
  }

  private update(fn: (s: AppState) => AppState) {
    this._state.update(fn);
    this.save();
  }

  setUser(user: UserData) {
    this.update(s => ({ ...s, user }));
  }

  setHobbies(names: string[]) {
    const hobbies: HobbyData[] = names.map(name => ({
      name,
      icon: HOBBY_CONFIG[name]?.icon ?? '⭐',
      color: HOBBY_CONFIG[name]?.color ?? '#E8E8F5',
      checkins: [],
      totalCheckins: 0,
    }));
    this.update(s => ({ ...s, hobbies }));
  }

  doCheckin(hobbyName: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    const hobby = this._state().hobbies.find(h => h.name === hobbyName);
    if (hobby?.checkins.includes(today)) return false;
    this.update(s => ({
      ...s,
      hobbies: s.hobbies.map(h =>
        h.name === hobbyName
          ? { ...h, checkins: [...h.checkins, today], totalCheckins: h.totalCheckins + 1 }
          : h
      ),
      totalScreenTimeSaved: s.totalScreenTimeSaved + 15,
    }));
    return true;
  }

  hasDoneCheckinToday(hobbyName: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    return this._state().hobbies.find(h => h.name === hobbyName)?.checkins.includes(today) ?? false;
  }

  todayScreenTimeSaved(): number {
    const today = new Date().toISOString().split('T')[0];
    return this._state().hobbies.reduce(
      (sum, h) => sum + (h.checkins.includes(today) ? 15 : 0),
      0
    );
  }

  toggleJoinGroup(id: number) {
    this.update(s => ({
      ...s,
      joinedGroups: s.joinedGroups.includes(id)
        ? s.joinedGroups.filter(g => g !== id)
        : [...s.joinedGroups, id],
    }));
  }

  addPost(groupId: number, text: string, authorName: string) {
    this.update(s => ({
      ...s,
      posts: {
        ...s.posts,
        [groupId]: [...(s.posts[groupId] ?? []), { author: authorName, text, date: 'just now' }],
      },
    }));
  }

  getPostsForGroup(groupId: number): GroupPost[] {
    const mock = MOCK_POSTS[groupId] ?? [];
    const user = this._state().posts[groupId] ?? [];
    return [...mock, ...user];
  }

  getLast20DaysDots(hobby: HobbyData): boolean[] {
    return Array.from({ length: 20 }, (_, i) => i < hobby.totalCheckins);
  }

  getFirstUnlockedBadge(): { icon: string; name: string } | null {
    const total = this._state().hobbies.reduce((s, h) => s + h.totalCheckins, 0);
    if (total >= 10) return { icon: '⭐', name: '10 Check-ins' };
    if (total >= 3) return { icon: '🔥', name: '3-Day Streak' };
    if (total >= 1) return { icon: '🌱', name: 'First Seed' };
    return null;
  }

  clearState() {
    this._state.set({ ...DEFAULT_STATE });
    localStorage.removeItem(this.KEY);
  }
}
