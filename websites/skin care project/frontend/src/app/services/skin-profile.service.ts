import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface QuizAnswers {
  post_cleansing?: string;
  oiliness_level?: number;
  dryness_level?: number;
  sensitivity_level?: number;
  concerns?: string[];
  budget?: string;
  routine_level?: string;
  texture_pref?: string[];
}

export interface RoutineStep {
  step: number;
  name: string;
  tip: string;
}

export interface SkinProfileResult {
  skin_type: string;
  concerns: string[];
  budget: string;
  routine_level: string;
  texture_pref: string[];
  quiz_answers: QuizAnswers;
  am_routine: RoutineStep[];
  pm_routine: RoutineStep[];
}

export interface SkinProfile {
  id?: number;
  user_id?: number;
  skin_type: string;
  concerns?: string[];
  budget?: string;
  routine_level?: string;
  texture_pref?: string[];
  quiz_answers?: QuizAnswers;
}

@Injectable({ providedIn: 'root' })
export class SkinProfileService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  calculateGuest(quizAnswers: QuizAnswers): Observable<SkinProfileResult> {
    return this.http.post<SkinProfileResult>(`${this.base}/skin-profile/calculate`, {
      quiz_answers: quizAnswers,
    });
  }

  getProfile(): Observable<SkinProfile> {
    return this.http.get<SkinProfile>(`${this.base}/skin-profile`);
  }

  saveProfile(profile: Partial<SkinProfile>): Observable<SkinProfile> {
    return this.http.post<SkinProfile>(`${this.base}/skin-profile`, profile);
  }
}
