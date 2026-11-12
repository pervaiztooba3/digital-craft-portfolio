import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SkinProfileService } from '../../services/skin-profile.service';

interface QuizStep {
  id: string;
  question: string;
  subtitle?: string;
  type: 'single' | 'multi' | 'scale';
  options?: { label: string; value: string | number; emoji?: string }[];
  min?: number; max?: number; step?: number;
}

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  template: `
    <div class="quiz-page">
      <div class="quiz-bg-shapes">
        <div class="q-shape q1"></div>
        <div class="q-shape q2"></div>
      </div>

      <div class="quiz-wrapper">
        <!-- Header -->
        <div class="quiz-header">
          <span class="quiz-badge">✦ Skin Analysis Quiz</span>
          <h1 class="quiz-title">Discover Your <span class="gradient-text">Skin Type</span></h1>
          <p class="quiz-sub">Answer {{ steps.length }} quick questions for a personalized routine</p>
        </div>

        <!-- Progress -->
        <div class="progress-wrap">
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" [style.width]="progress() + '%'"></div>
          </div>
          <span class="progress-label">{{ currentStep() + 1 }} / {{ steps.length }}</span>
        </div>

        <!-- Question Card -->
        <div class="quiz-card card-glass">
          @if (!submitted()) {
            <div class="question-area">
              <div class="q-emoji">{{ currentQuestion().emoji || '🧴' }}</div>
              <h3 class="q-text">{{ currentQuestion().question }}</h3>
              @if (currentQuestion().subtitle) {
                <p class="q-sub">{{ currentQuestion().subtitle }}</p>
              }

              <!-- Single Choice -->
              @if (currentQuestion().type === 'single') {
                <div class="options-grid">
                  @for (opt of currentQuestion().options; track opt.value) {
                    <button
                      class="option-btn"
                      [class.selected]="answers[currentQuestion().id] === opt.value"
                      (click)="selectSingle(opt.value)"
                    >
                      @if (opt.emoji) { <span class="opt-emoji">{{ opt.emoji }}</span> }
                      {{ opt.label }}
                    </button>
                  }
                </div>
              }

              <!-- Multi Choice -->
              @if (currentQuestion().type === 'multi') {
                <p class="multi-hint">Select all that apply</p>
                <div class="options-grid">
                  @for (opt of currentQuestion().options; track opt.value) {
                    <button
                      class="option-btn"
                      [class.selected]="isMultiSelected(currentQuestion().id, opt.value)"
                      (click)="toggleMulti(currentQuestion().id, opt.value)"
                    >
                      @if (opt.emoji) { <span class="opt-emoji">{{ opt.emoji }}</span> }
                      {{ opt.label }}
                    </button>
                  }
                </div>
              }

              <!-- Scale -->
              @if (currentQuestion().type === 'scale') {
                <div class="scale-wrap">
                  <div class="scale-labels">
                    <span>Not at all</span>
                    <span>Extremely</span>
                  </div>
                  <input
                    type="range"
                    class="scale-input"
                    [min]="currentQuestion().min || 1"
                    [max]="currentQuestion().max || 5"
                    [step]="currentQuestion().step || 1"
                    [(ngModel)]="answers[currentQuestion().id]"
                    [name]="currentQuestion().id"
                  />
                  <div class="scale-value">
                    <span class="scale-num">{{ answers[currentQuestion().id] }}</span>
                    <span class="scale-dots">
                      @for (i of scaleRange(currentQuestion()); track i) {
                        <span class="scale-dot" [class.active]="i <= answers[currentQuestion().id]"></span>
                      }
                    </span>
                  </div>
                </div>
              }
            </div>

            <!-- Navigation -->
            <div class="quiz-nav">
              <button class="btn-outline-rose" (click)="prev()" [disabled]="currentStep() === 0">
                <i class="bi bi-arrow-left"></i> Back
              </button>
              <button class="btn-primary-glow" (click)="next()" [disabled]="!canProceed()">
                @if (currentStep() === steps.length - 1) {
                  <i class="bi bi-magic"></i> Analyze My Skin
                } @else {
                  Next <i class="bi bi-arrow-right"></i>
                }
              </button>
            </div>
          }

          @if (submitted()) {
            <div class="submitting">
              <div class="spinner-glow" style="width:56px; height:56px; border-width:5px;"></div>
              <p>Analyzing your skin profile...</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .quiz-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1.5rem;
      position: relative;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
    }
    .quiz-bg-shapes { position: absolute; inset: 0; pointer-events: none; }
    .q-shape {
      position: absolute;
      border-radius: 50%;
      filter: blur(70px);
      opacity: 0.45;
    }
    .q1 {
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(248,200,212,0.5) 0%, transparent 70%);
      top: -100px; right: 0;
    }
    .q2 {
      width: 350px; height: 350px;
      background: radial-gradient(circle, rgba(201,123,158,0.25) 0%, transparent 70%);
      bottom: -60px; left: -60px;
    }
    .quiz-wrapper {
      width: 100%;
      max-width: 620px;
      position: relative;
      z-index: 1;
    }
    .quiz-header { text-align: center; margin-bottom: 2rem; }
    .quiz-badge {
      display: inline-block;
      background: rgba(201,123,158,0.12);
      color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3);
      padding: 0.35rem 0.9rem;
      border-radius: 50px;
      font-size: 0.82rem;
      font-weight: 600;
      margin-bottom: 0.75rem;
    }
    .quiz-title {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 2.2rem;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 0.4rem;
    }
    .gradient-text {
      background: linear-gradient(135deg, #c97b9e, #8b2252);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .quiz-sub { color: #6c5a66; font-size: 0.92rem; }
    .progress-wrap {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .progress-bar-bg {
      flex: 1;
      height: 6px;
      background: rgba(201,123,158,0.15);
      border-radius: 6px;
      overflow: hidden;
    }
    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #f8c8d4, #8b2252);
      border-radius: 6px;
      transition: width 0.4s ease;
    }
    .progress-label { font-size: 0.82rem; font-weight: 600; color: #8b2252; white-space: nowrap; }
    .quiz-card { padding: 2.5rem; }
    .question-area { margin-bottom: 2rem; }
    .q-emoji { font-size: 2.5rem; margin-bottom: 0.75rem; }
    .q-text {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.55rem;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 0.5rem;
      line-height: 1.3;
    }
    .q-sub { color: #6c5a66; font-size: 0.88rem; margin-bottom: 1.25rem; }
    .multi-hint { color: #c97b9e; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.75rem; }
    .options-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }
    .option-btn {
      background: rgba(255,255,255,0.85);
      border: 1.5px solid rgba(201,123,158,0.2);
      border-radius: 12px;
      padding: 0.9rem 1rem;
      font-size: 0.9rem;
      font-weight: 500;
      color: #3d2b3a;
      cursor: pointer;
      text-align: left;
      transition: all 0.25s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .option-btn:hover {
      border-color: #c97b9e;
      background: rgba(201,123,158,0.06);
    }
    .option-btn.selected {
      background: rgba(201,123,158,0.12);
      border-color: #c97b9e;
      color: #8b2252;
      box-shadow: 0 0 0 3px rgba(201,123,158,0.15);
    }
    .opt-emoji { font-size: 1.2rem; }
    .scale-wrap { margin-top: 1rem; }
    .scale-labels {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      color: #9b8a95;
      margin-bottom: 0.5rem;
    }
    .scale-input {
      width: 100%;
      -webkit-appearance: none;
      height: 6px;
      border-radius: 6px;
      background: linear-gradient(90deg, #c97b9e, #f8c8d4);
      outline: none;
      cursor: pointer;
    }
    .scale-input::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 22px; height: 22px;
      border-radius: 50%;
      background: #8b2252;
      box-shadow: 0 2px 8px rgba(139,34,82,0.4);
      cursor: pointer;
    }
    .scale-value {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-top: 0.75rem;
    }
    .scale-num {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 2rem;
      font-weight: 700;
      color: #8b2252;
      min-width: 2rem;
    }
    .scale-dots { display: flex; gap: 0.4rem; }
    .scale-dot {
      width: 10px; height: 10px;
      border-radius: 50%;
      background: rgba(201,123,158,0.2);
      transition: background 0.2s;
    }
    .scale-dot.active { background: #c97b9e; }
    .quiz-nav {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
    }
    .quiz-nav button { min-width: 120px; }
    .submitting {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
      padding: 2rem;
      color: #6c5a66;
      font-size: 1rem;
    }
    @media (max-width: 480px) {
      .options-grid { grid-template-columns: 1fr; }
      .quiz-card { padding: 1.75rem 1.25rem; }
    }
  `]
})
export class QuizComponent {
  private skinService = inject(SkinProfileService);
  private router = inject(Router);

  currentStep = signal(0);
  submitted = signal(false);
  answers: Record<string, any> = {
    post_cleansing: '',
    oiliness_level: 2,
    dryness_level: 2,
    sensitivity_level: 2,
    concerns: [],
    budget: '',
    routine_level: '',
    texture_pref: [],
  };

  steps: (QuizStep & { emoji?: string })[] = [
    {
      id: 'post_cleansing',
      question: 'How does your skin feel after cleansing?',
      subtitle: 'Without applying any products afterward',
      type: 'single',
      emoji: '🧼',
      options: [
        { label: 'Tight & dry', value: 'tight_dry', emoji: '😣' },
        { label: 'Comfortable', value: 'normal', emoji: '😊' },
        { label: 'Slightly oily', value: 'slightly_oily', emoji: '✨' },
        { label: 'Very oily', value: 'very_oily', emoji: '💧' },
        { label: 'Irritated/red', value: 'irritated', emoji: '🌹' },
      ]
    },
    {
      id: 'oiliness_level',
      question: 'How oily does your skin get by midday?',
      type: 'scale',
      emoji: '☀️',
      min: 1, max: 5, step: 1
    },
    {
      id: 'dryness_level',
      question: 'How often do you experience dryness or flaking?',
      type: 'scale',
      emoji: '❄️',
      min: 1, max: 5, step: 1
    },
    {
      id: 'sensitivity_level',
      question: 'How sensitive is your skin to new products?',
      subtitle: 'Do you often get reactions, redness, or breakouts from new products?',
      type: 'scale',
      emoji: '🌸',
      min: 1, max: 5, step: 1
    },
    {
      id: 'concerns',
      question: 'What are your main skin concerns?',
      type: 'multi',
      emoji: '🔍',
      options: [
        { label: 'Acne & breakouts', value: 'acne', emoji: '⚡' },
        { label: 'Dark spots', value: 'dark_spots', emoji: '🌑' },
        { label: 'Wrinkles & fine lines', value: 'anti_aging', emoji: '⏳' },
        { label: 'Enlarged pores', value: 'pores', emoji: '🔬' },
        { label: 'Dullness & uneven tone', value: 'dullness', emoji: '🌥️' },
        { label: 'Redness & sensitivity', value: 'redness', emoji: '🌹' },
        { label: 'Dehydration', value: 'dehydration', emoji: '💦' },
        { label: 'None specific', value: 'none', emoji: '✅' },
      ]
    },
    {
      id: 'budget',
      question: 'What is your skincare budget?',
      type: 'single',
      emoji: '💰',
      options: [
        { label: 'Budget-friendly', value: 'budget', emoji: '💚' },
        { label: 'Mid-range', value: 'mid-range', emoji: '💛' },
        { label: 'Luxury / Premium', value: 'luxury', emoji: '🥇' },
        { label: 'Mix of all', value: 'mix', emoji: '🌈' },
      ]
    },
    {
      id: 'routine_level',
      question: 'How complex do you want your routine?',
      type: 'single',
      emoji: '📋',
      options: [
        { label: 'Minimal (2–3 steps)', value: 'minimal', emoji: '⚡' },
        { label: 'Basic (4–5 steps)', value: 'basic', emoji: '✅' },
        { label: 'Advanced (6+ steps)', value: 'advanced', emoji: '🌟' },
      ]
    },
    {
      id: 'texture_pref',
      question: 'What product textures do you prefer?',
      type: 'multi',
      emoji: '🧴',
      options: [
        { label: 'Gel / Water-based', value: 'gel', emoji: '💧' },
        { label: 'Cream / Rich', value: 'cream', emoji: '🥛' },
        { label: 'Oil / Serum', value: 'oil', emoji: '✨' },
        { label: 'Lightweight / Fluid', value: 'fluid', emoji: '🌬️' },
        { label: 'No preference', value: 'any', emoji: '🤷' },
      ]
    },
  ];

  progress() {
    return Math.round(((this.currentStep() + 1) / this.steps.length) * 100);
  }

  currentQuestion() {
    return this.steps[this.currentStep()];
  }

  canProceed() {
    const q = this.currentQuestion();
    const val = this.answers[q.id];
    if (q.type === 'single') return val !== '';
    if (q.type === 'multi') return Array.isArray(val) && val.length > 0;
    if (q.type === 'scale') return val !== undefined;
    return true;
  }

  selectSingle(value: any) {
    this.answers[this.currentQuestion().id] = value;
  }

  isMultiSelected(id: string, value: any) {
    return Array.isArray(this.answers[id]) && this.answers[id].includes(value);
  }

  toggleMulti(id: string, value: any) {
    if (!Array.isArray(this.answers[id])) this.answers[id] = [];
    const idx = this.answers[id].indexOf(value);
    if (idx === -1) this.answers[id].push(value);
    else this.answers[id].splice(idx, 1);
  }

  scaleRange(q: QuizStep) {
    const min = q.min || 1;
    const max = q.max || 5;
    return Array.from({ length: max - min + 1 }, (_, i) => i + min);
  }

  prev() {
    if (this.currentStep() > 0) this.currentStep.update(s => s - 1);
  }

  next() {
    if (this.currentStep() < this.steps.length - 1) {
      this.currentStep.update(s => s + 1);
    } else {
      this.submit();
    }
  }

  submit() {
    this.submitted.set(true);
    this.skinService.calculateGuest(this.answers as any).subscribe({
      next: (result) => {
        sessionStorage.setItem('quiz_result', JSON.stringify(result));
        this.router.navigate(['/quiz/results']);
      },
      error: () => {
        this.submitted.set(false);
      }
    });
  }
}
