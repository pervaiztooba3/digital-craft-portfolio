import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SkinProfileResult } from '../../services/skin-profile.service';
import { AuthService } from '../../services/auth.service';
import { SkinProfileService } from '../../services/skin-profile.service';

const SKIN_INFO: Record<string, { emoji: string; title: string; desc: string; color: string }> = {
  oily: { emoji: '✨', title: 'Oily Skin', desc: 'Your skin produces excess sebum, giving a shiny appearance especially in the T-zone. Focus on oil control, pore minimizing, and non-comedogenic products.', color: '#c93b58' },
  dry: { emoji: '🌸', title: 'Dry Skin', desc: 'Your skin lacks moisture and natural oils, which can lead to flakiness and tightness. Focus on rich hydration, barrier repair, and ceramide-rich formulas.', color: '#3b7ac9' },
  combination: { emoji: '🌿', title: 'Combination Skin', desc: 'Your T-zone tends to be oily while cheeks may be normal or dry. Balance is key — use lightweight formulas that won\'t overload oily areas.', color: '#8b4dc9' },
  sensitive: { emoji: '🌷', title: 'Sensitive Skin', desc: 'Your skin reacts easily to ingredients and environmental factors. Prioritize fragrance-free, minimal-ingredient formulas with soothing actives.', color: '#c96a1a' },
  normal: { emoji: '💎', title: 'Normal Skin', desc: 'Lucky you! Your skin has a balanced oil-moisture ratio with minimal concerns. Focus on maintenance, prevention, and keeping your glow going.', color: '#2b995e' },
};

@Component({
  selector: 'app-quiz-results',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="results-page">
      <div class="results-bg">
        <div class="r-shape r1"></div>
        <div class="r-shape r2"></div>
      </div>

      @if (!result()) {
        <div class="no-result card-glass">
          <p>No quiz result found. <a routerLink="/quiz">Take the quiz →</a></p>
        </div>
      } @else {
        <div class="results-wrapper">
          <!-- Skin Type Result -->
          <div class="result-hero card-glass">
            <div class="result-badge">✦ Your Skin Type</div>
            <div class="skin-emoji">{{ skinInfo()?.emoji }}</div>
            <h1 class="skin-type-title" [style.color]="skinInfo()?.color">{{ skinInfo()?.title }}</h1>
            <p class="skin-type-desc">{{ skinInfo()?.desc }}</p>

            <div class="result-chips">
              @if (result()!.budget) {
                <span class="chip"><i class="bi bi-tag"></i> {{ result()!.budget }}</span>
              }
              @if (result()!.routine_level) {
                <span class="chip"><i class="bi bi-list-check"></i> {{ result()!.routine_level }} routine</span>
              }
              @for (concern of result()!.concerns?.slice(0, 3); track concern) {
                <span class="chip concern-chip">{{ concern }}</span>
              }
            </div>

            <div class="result-actions">
              <a [routerLink]="['/products']" [queryParams]="{skin_type: result()!.skin_type}" class="btn-primary-glow">
                <i class="bi bi-bag"></i> Shop for {{ skinInfo()?.title }}
              </a>
              @if (!authService.isAuthenticated()) {
                <a routerLink="/register" class="btn-outline-rose">
                  <i class="bi bi-person-plus"></i> Save My Profile
                </a>
              } @else {
                <button class="btn-outline-rose" (click)="saveProfile()" [disabled]="saving()">
                  @if (saving()) { Saving... } @else { <i class="bi bi-bookmark-check"></i> Save Profile }
                </button>
              }
            </div>
            @if (saved()) {
              <p class="save-success">✅ Profile saved to your account!</p>
            }
          </div>

          <!-- AM Routine -->
          <div class="routine-section">
            <div class="routine-header">
              <div class="routine-icon am-icon">☀️</div>
              <div>
                <h2>Morning Routine (AM)</h2>
                <p>{{ result()!.am_routine?.length }} steps to start your day glowing</p>
              </div>
            </div>
            <div class="routine-steps">
              @for (step of result()!.am_routine; track step.step) {
                <div class="routine-step card-glass">
                  <div class="step-num-badge">{{ step.step }}</div>
                  <div class="step-content">
                    <h4>{{ step.name }}</h4>
                    <p>{{ step.tip }}</p>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- PM Routine -->
          <div class="routine-section">
            <div class="routine-header">
              <div class="routine-icon pm-icon">🌙</div>
              <div>
                <h2>Night Routine (PM)</h2>
                <p>{{ result()!.pm_routine?.length }} steps for overnight recovery</p>
              </div>
            </div>
            <div class="routine-steps">
              @for (step of result()!.pm_routine; track step.step) {
                <div class="routine-step card-glass">
                  <div class="step-num-badge pm-badge">{{ step.step }}</div>
                  <div class="step-content">
                    <h4>{{ step.name }}</h4>
                    <p>{{ step.tip }}</p>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- CTA -->
          <div class="results-cta card-glass">
            <h3>Ready to start your routine?</h3>
            <p>Browse products perfectly matched to your {{ skinInfo()?.title?.toLowerCase() }}</p>
            <div class="cta-actions">
              <a [routerLink]="['/products']" [queryParams]="{skin_type: result()!.skin_type}" class="btn-primary-glow">
                <i class="bi bi-bag-heart"></i> Browse Matched Products
              </a>
              <a routerLink="/quiz" class="btn-outline-rose">Retake Quiz</a>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .results-page {
      min-height: 100vh;
      padding: 3rem 1.5rem 5rem;
      position: relative;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
    }
    .results-bg { position: absolute; inset: 0; pointer-events: none; }
    .r-shape {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.4;
    }
    .r1 {
      width: 600px; height: 400px;
      background: radial-gradient(circle, rgba(248,200,212,0.5) 0%, transparent 70%);
      top: -100px; left: 50%; transform: translateX(-50%);
    }
    .r2 {
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(201,123,158,0.3) 0%, transparent 70%);
      bottom: 0; right: 0;
    }
    .no-result {
      max-width: 400px;
      margin: 5rem auto;
      padding: 2.5rem;
      text-align: center;
    }
    .results-wrapper {
      max-width: 760px;
      margin: 0 auto;
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .result-hero {
      text-align: center;
      padding: 3rem 2.5rem;
    }
    .result-badge {
      display: inline-block;
      background: rgba(201,123,158,0.12);
      color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3);
      padding: 0.35rem 0.9rem;
      border-radius: 50px;
      font-size: 0.82rem;
      font-weight: 600;
      margin-bottom: 1.25rem;
    }
    .skin-emoji {
      font-size: 4rem;
      margin-bottom: 0.75rem;
      animation: float 4s ease-in-out infinite;
    }
    .skin-type-title {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.75rem;
    }
    .skin-type-desc {
      color: #6c5a66;
      font-size: 0.98rem;
      line-height: 1.7;
      max-width: 560px;
      margin: 0 auto 1.5rem;
    }
    .result-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      justify-content: center;
      margin-bottom: 1.75rem;
    }
    .chip {
      background: rgba(201,123,158,0.1);
      border: 1px solid rgba(201,123,158,0.25);
      color: #8b2252;
      padding: 0.3rem 0.8rem;
      border-radius: 50px;
      font-size: 0.82rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .concern-chip {
      background: rgba(139,34,82,0.07);
      text-transform: capitalize;
    }
    .result-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    .save-success {
      margin-top: 0.75rem;
      color: #2b995e;
      font-weight: 600;
      font-size: 0.9rem;
    }

    /* Routine */
    .routine-section { }
    .routine-header {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      margin-bottom: 1.25rem;
    }
    .routine-icon {
      width: 52px; height: 52px;
      border-radius: 16px;
      font-size: 1.8rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .am-icon { background: linear-gradient(135deg, #fae08c, #d4af37); }
    .pm-icon { background: linear-gradient(135deg, #3b4bc9, #1a1a2e); }
    .routine-header h2 {
      font-size: 1.4rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 0.25rem;
    }
    .routine-header p { color: #6c5a66; font-size: 0.88rem; margin: 0; }
    .routine-steps { display: flex; flex-direction: column; gap: 0.75rem; }
    .routine-step {
      display: flex;
      align-items: flex-start;
      gap: 1.25rem;
      padding: 1.25rem 1.5rem;
    }
    .step-num-badge {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f8c8d4, #c97b9e);
      color: #8b2252;
      font-weight: 700;
      font-size: 0.9rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .pm-badge { background: linear-gradient(135deg, #3b4bc9, #1a1a2e); color: #fff; }
    .step-content h4 {
      font-size: 1rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 0.35rem;
    }
    .step-content p { color: #6c5a66; font-size: 0.88rem; line-height: 1.6; margin: 0; }

    /* CTA */
    .results-cta {
      text-align: center;
      padding: 2.5rem;
      background: linear-gradient(135deg, rgba(248,200,212,0.25) 0%, rgba(255,255,255,0.9) 100%);
    }
    .results-cta h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
      color: #1a1a2e;
    }
    .results-cta p { color: #6c5a66; margin-bottom: 1.5rem; }
    .cta-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    @media (max-width: 600px) {
      .result-hero { padding: 2rem 1.5rem; }
      .routine-step { flex-direction: column; gap: 0.75rem; }
      .results-wrapper { padding: 0 0.25rem; }
    }
  `]
})
export class QuizResultsComponent implements OnInit {
  authService = inject(AuthService);
  private skinService = inject(SkinProfileService);

  result = signal<SkinProfileResult | null>(null);
  saving = signal(false);
  saved = signal(false);

  ngOnInit() {
    const stored = sessionStorage.getItem('quiz_result');
    if (stored) {
      try { this.result.set(JSON.parse(stored)); } catch {}
    }
  }

  skinInfo() {
    const type = this.result()?.skin_type || 'normal';
    return SKIN_INFO[type] || SKIN_INFO['normal'];
  }

  saveProfile() {
    const r = this.result();
    if (!r) return;
    this.saving.set(true);
    this.skinService.saveProfile({
      skin_type: r.skin_type,
      concerns: r.concerns,
      budget: r.budget,
      routine_level: r.routine_level,
      quiz_answers: r.quiz_answers,
    }).subscribe({
      next: () => { this.saving.set(false); this.saved.set(true); },
      error: () => this.saving.set(false),
    });
  }
}
