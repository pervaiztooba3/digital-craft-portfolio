import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DailyChecklist {
  id?: number;
  user_id?: number;
  date: string;
  am_cleanser: boolean;
  am_toner: boolean;
  am_serum: boolean;
  am_moisturizer: boolean;
  am_sunscreen: boolean;
  pm_cleanse: boolean;
  pm_treatment: boolean;
  pm_night_cream: boolean;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ChecklistField {
  key: keyof DailyChecklist;
  label: string;
  icon: string;
  routine: 'am' | 'pm';
}

@Injectable({ providedIn: 'root' })
export class ChecklistService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getToday(): Observable<DailyChecklist> {
    return this.http.get<DailyChecklist>(`${this.base}/checklist/today`);
  }

  update(data: Partial<DailyChecklist>): Observable<DailyChecklist> {
    return this.http.put<DailyChecklist>(`${this.base}/checklist/today`, data);
  }
}
