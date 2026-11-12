import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ChecklistField,
  ChecklistService,
  DailyChecklist,
} from '../../services/checklist.service';

@Component({
  selector: 'app-checklist',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-hero">
      <div class="hero-shapes"><div class="hs hs1"></div><div class="hs hs2"></div></div>
      <div class="container">
        <span class="page-badge">✦ Daily Glow</span>
        <h1 class="page-title">My <span class="heading-gradient">Checklist</span></h1>
        <p class="page-sub">Tick off each step as you go — small habits build glowing skin.</p>
      </div>
    </section>

    <div class="container checklist-body">
      @if (!checklist()) {
        <div class="loading-state card-glass">
          <div class="spinner-glow"></div>
          <p>Loading today's routine...</p>
        </div>
      } @else {
        <div class="date-bar card-glass">
          <div>
            <span class="date-label">Today</span>
            <strong class="date-value">{{ checklist()!.date | date:'fullDate' }}</strong>
          </div>
          <div class="overall-progress">
            <div class="ring" [style.background]="ringBackground()">
              <span>{{ overallPercent() }}%</span>
            </div>
            <span class="overall-text">{{ totalDone() }}/{{ allFields.length }} complete</span>
          </div>
        </div>

        <div class="routine-grid">
          <section class="routine-card card-glass">
            <div class="routine-head am-head">
              <span class="routine-icon">☀️</span>
              <div>
                <h2>Morning Routine</h2>
                <p>{{ amDone() }}/{{ amFields.length }} steps done</p>
              </div>
              <span class="routine-pct">{{ amPercent() }}%</span>
            </div>

            <div class="progress-bar slim">
              <div class="progress-fill am-fill" [style.width.%]="amPercent()"></div>
            </div>

            <div class="steps">
              @for (field of amFields; track field.key) {
                <button
                  type="button"
                  class="step-row"
                  [class.done]="isOn(field.key)"
                  (click)="toggle(field)"
                >
                  <span class="check-box">
                    @if (isOn(field.key)) { <i class="bi bi-check-lg"></i> }
                  </span>
                  <i class="bi step-icon" [ngClass]="field.icon"></i>
                  <span class="step-label">{{ field.label }}</span>
                </button>
              }
            </div>
          </section>

          <section class="routine-card card-glass">
            <div class="routine-head pm-head">
              <span class="routine-icon">🌙</span>
              <div>
                <h2>Night Routine</h2>
                <p>{{ pmDone() }}/{{ pmFields.length }} steps done</p>
              </div>
              <span class="routine-pct">{{ pmPercent() }}%</span>
            </div>

            <div class="progress-bar slim">
              <div class="progress-fill pm-fill" [style.width.%]="pmPercent()"></div>
            </div>

            <div class="steps">
              @for (field of pmFields; track field.key) {
                <button
                  type="button"
                  class="step-row"
                  [class.done]="isOn(field.key)"
                  (click)="toggle(field)"
                >
                  <span class="check-box">
                    @if (isOn(field.key)) { <i class="bi bi-check-lg"></i> }
                  </span>
                  <i class="bi step-icon" [ngClass]="field.icon"></i>
                  <span class="step-label">{{ field.label }}</span>
                </button>
              }
            </div>
          </section>
        </div>

        <section class="notes-card card-glass">
          <div class="notes-head">
            <h2><i class="bi bi-journal-text"></i> Notes</h2>
            <span class="notes-hint">How did your skin feel today?</span>
          </div>
          <textarea
            class="form-control-glow notes-input"
            rows="3"
            placeholder="Add a note about irritation, breakouts, glow, products used..."
            [(ngModel)]="notes"
          ></textarea>
          <div class="notes-actions">
            @if (saved()) {
              <span class="save-msg"><i class="bi bi-check-circle"></i> Saved</span>
            }
            <button class="btn-primary-glow" (click)="saveNotes()" [disabled]="saving()">
              @if (saving()) { Saving... } @else { <i class="bi bi-save"></i> Save Notes }
            </button>
          </div>
        </section>

        <div class="tip-banner card-glass">
          <i class="bi bi-lightbulb"></i>
          <p><strong>Consistency tip:</strong> Complete your AM routine every morning and PM routine before bed. Even 70% consistency beats a perfect routine done occasionally.</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-hero {
      position: relative; padding: 6rem 0 2.5rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden; text-align: center;
    }
    .hero-shapes { position: absolute; inset: 0; pointer-events: none; }
    .hs { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.45; }
    .hs1 { width: 420px; height: 420px; background: radial-gradient(circle, rgba(248,200,212,0.55), transparent 70%); top: -120px; right: 8%; }
    .hs2 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(201,123,158,0.3), transparent 70%); bottom: -80px; left: 5%; }
    .container { max-width: 1080px; margin: 0 auto; padding: 0 2rem; position: relative; z-index: 1; }
    .page-badge {
      display: inline-block; background: rgba(201,123,158,0.12); color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3); padding: 0.35rem 0.9rem;
      border-radius: 50px; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.9rem;
    }
    .page-title { font-size: clamp(1.9rem, 4vw, 2.8rem); font-weight: 700; margin-bottom: 0.5rem; }
    .page-sub { color: #6c5a66; font-size: 1rem; }

    .checklist-body { padding: 2.5rem 2rem 5rem; }
    .loading-state { text-align: center; padding: 4rem 2rem; color: #6c5a66; display: flex; flex-direction: column; gap: 1rem; align-items: center; }

    .date-bar { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.75rem; margin-bottom: 1.5rem; }
    .date-label { display: block; font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: #9b8a95; font-weight: 600; }
    .date-value { font-size: 1.1rem; color: #1a1a2e; }
    .overall-progress { display: flex; align-items: center; gap: 0.9rem; }
    .ring {
      width: 58px; height: 58px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 700; font-size: 0.82rem;
      box-shadow: inset 0 0 0 6px rgba(255,255,255,0.45);
    }
    .overall-text { font-size: 0.82rem; color: #6c5a66; font-weight: 600; }

    .routine-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
    .routine-card { padding: 1.5rem; }
    .routine-head { display: flex; align-items: center; gap: 0.9rem; margin-bottom: 1rem; }
    .routine-icon { width: 46px; height: 46px; border-radius: 14px; background: #fdf5f7; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .routine-head h2 { font-size: 1.1rem; margin: 0; color: #1a1a2e; }
    .routine-head p { margin: 0; font-size: 0.8rem; color: #9b8a95; }
    .routine-pct { margin-left: auto; font-size: 0.9rem; font-weight: 700; color: #8b2252; }

    .progress-bar { height: 9px; border-radius: 50px; background: rgba(201,123,158,0.15); overflow: hidden; }
    .progress-bar.slim { margin-bottom: 1.1rem; }
    .progress-fill { height: 100%; border-radius: 50px; transition: width 0.35s ease; }
    .am-fill { background: linear-gradient(135deg, #f6d365, #d4af37); }
    .pm-fill { background: linear-gradient(135deg, #6a7de0, #1a1a2e); }

    .steps { display: flex; flex-direction: column; gap: 0.5rem; }
    .step-row {
      display: flex; align-items: center; gap: 0.75rem; width: 100%;
      padding: 0.7rem 0.8rem; border-radius: 12px;
      border: 1px solid rgba(201,123,158,0.15); background: rgba(255,255,255,0.7);
      cursor: pointer; text-align: left; color: #6c5a66;
      transition: all 0.2s ease;
    }
    .step-row:hover { border-color: rgba(201,123,158,0.4); background: #fff; }
    .step-row.done { background: rgba(201,123,158,0.08); border-color: rgba(201,123,158,0.35); color: #8b2252; }
    .check-box {
      width: 22px; height: 22px; border-radius: 7px; flex-shrink: 0;
      border: 1.5px solid rgba(201,123,158,0.4); background: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.8rem; color: #fff;
    }
    .step-row.done .check-box { background: linear-gradient(135deg, #c97b9e, #8b2252); border-color: transparent; }
    .step-icon { font-size: 1rem; color: #c97b9e; }
    .step-label { font-size: 0.88rem; font-weight: 600; }
    .step-row.done .step-label { text-decoration: line-through; text-decoration-color: rgba(139,34,82,0.4); }

    .notes-card { padding: 1.5rem; margin-bottom: 1.5rem; }
    .notes-head { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
    .notes-head h2 { font-size: 1.1rem; margin: 0; color: #1a1a2e; display: flex; align-items: center; gap: 0.5rem; }
    .notes-hint { font-size: 0.8rem; color: #9b8a95; }
    .notes-input { resize: vertical; }
    .notes-actions { display: flex; align-items: center; justify-content: flex-end; gap: 1rem; margin-top: 0.9rem; }
    .save-msg { color: #2b995e; font-size: 0.85rem; font-weight: 600; }

    .tip-banner { display: flex; gap: 0.9rem; padding: 1.1rem 1.4rem; align-items: flex-start; background: linear-gradient(135deg, rgba(248,200,212,0.22), rgba(255,255,255,0.85)); }
    .tip-banner i { color: #d4af37; font-size: 1.15rem; margin-top: 0.1rem; }
    .tip-banner p { margin: 0; font-size: 0.85rem; line-height: 1.6; color: #6c5a66; }

    @media (max-width: 820px) {
      .routine-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 560px) {
      .checklist-body { padding: 1.5rem 1rem 3rem; }
      .container { padding: 0 1rem; }
      .date-bar { flex-direction: column; align-items: flex-start; gap: 1rem; }
    }
  `]
})
export class ChecklistComponent implements OnInit {
  private service = inject(ChecklistService);

  checklist = signal<DailyChecklist | null>(null);
  saving = signal(false);
  saved = signal(false);
  notes = '';

  readonly amFields: ChecklistField[] = [
    { key: 'am_cleanser', label: 'Cleanser', icon: 'bi-droplet', routine: 'am' },
    { key: 'am_toner', label: 'Toner', icon: 'bi-water', routine: 'am' },
    { key: 'am_serum', label: 'Vitamin C Serum', icon: 'bi-stars', routine: 'am' },
    { key: 'am_moisturizer', label: 'Moisturizer', icon: 'bi-moisture', routine: 'am' },
    { key: 'am_sunscreen', label: 'Sunscreen SPF 50+', icon: 'bi-brightness-high', routine: 'am' },
  ];

  readonly pmFields: ChecklistField[] = [
    { key: 'pm_cleanse', label: 'Double Cleanse', icon: 'bi-droplet-half', routine: 'pm' },
    { key: 'pm_treatment', label: 'Treatment / Serum', icon: 'bi-moon-stars', routine: 'pm' },
    { key: 'pm_night_cream', label: 'Night Cream', icon: 'bi-moon', routine: 'pm' },
  ];

  get allFields(): ChecklistField[] {
    return [...this.amFields, ...this.pmFields];
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getToday().subscribe({
      next: (c) => {
        this.checklist.set(c);
        this.notes = c.notes ?? '';
      },
      error: () => this.checklist.set(null),
    });
  }

  isOn(key: keyof DailyChecklist): boolean {
    return this.checklist()?.[key] === true;
  }

  toggle(field: ChecklistField) {
    const current = this.checklist();
    if (!current) return;

    const value = current[field.key] !== true;
    const patch = { [field.key]: value } as Partial<DailyChecklist>;

    this.checklist.set({ ...current, ...patch });

    this.service.update(patch).subscribe({
      next: (c) => this.checklist.set(c),
      error: () => this.load(),
    });
  }

  saveNotes() {
    this.saving.set(true);
    this.service.update({ notes: this.notes }).subscribe({
      next: (c) => {
        this.checklist.set(c);
        this.notes = c.notes ?? '';
        this.saving.set(false);
        this.saved.set(true);
        setTimeout(() => this.saved.set(false), 2000);
      },
      error: () => this.saving.set(false),
    });
  }

  amDone(): number {
    return this.doneIn(this.amFields);
  }

  pmDone(): number {
    return this.doneIn(this.pmFields);
  }

  totalDone(): number {
    return this.doneIn(this.allFields);
  }

  amPercent(): number {
    return Math.round((this.amDone() / this.amFields.length) * 100);
  }

  pmPercent(): number {
    return Math.round((this.pmDone() / this.pmFields.length) * 100);
  }

  overallPercent(): number {
    return Math.round((this.totalDone() / this.allFields.length) * 100);
  }

  ringBackground(): string {
    const pct = this.overallPercent();
    return `conic-gradient(#8b2252 ${pct}%, rgba(201,123,158,0.28) ${pct}% 100%)`;
  }

  private doneIn(fields: ChecklistField[]): number {
    const c = this.checklist();
    if (!c) return 0;
    return fields.filter((f) => c[f.key] === true).length;
  }
}
