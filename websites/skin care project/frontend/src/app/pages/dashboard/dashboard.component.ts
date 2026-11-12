import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { SkinProfile, SkinProfileService } from '../../services/skin-profile.service';
import { ChecklistService, DailyChecklist } from '../../services/checklist.service';
import { FavoriteService } from '../../services/favorite.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <section class="dash-hero">
      <div class="hero-shapes"><div class="hs hs1"></div><div class="hs hs2"></div></div>
      <div class="container">
        <span class="page-badge">✦ Your Space</span>
        <h1 class="page-title">Welcome back, <span class="heading-gradient">{{ displayName() }}</span></h1>
        <p class="page-sub">Track your routine, revisit your skin profile, and keep your glow on schedule.</p>
      </div>
    </section>

    <div class="container dash-body">
      <div class="stat-grid">
        <a routerLink="/quiz" class="stat-card card-glass">
          <div class="stat-icon">🌿</div>
          <div class="stat-info">
            <span class="stat-label">Skin Type</span>
            <strong class="stat-value">{{ profile()?.skin_type || 'Not set' }}</strong>
          </div>
          <span class="stat-link">{{ profile() ? 'Retake quiz' : 'Take quiz' }} →</span>
        </a>

        <a routerLink="/checklist" class="stat-card card-glass">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <span class="stat-label">Today's Routine</span>
            <strong class="stat-value">{{ progress() }}%</strong>
          </div>
          <span class="stat-link">Open checklist →</span>
        </a>

        <a routerLink="/favorites" class="stat-card card-glass">
          <div class="stat-icon">💗</div>
          <div class="stat-info">
            <span class="stat-label">Saved Products</span>
            <strong class="stat-value">{{ favoritesCount() }}</strong>
          </div>
          <span class="stat-link">View favorites →</span>
        </a>

        <a routerLink="/products" class="stat-card card-glass">
          <div class="stat-icon">🛍️</div>
          <div class="stat-info">
            <span class="stat-label">Discover</span>
            <strong class="stat-value">Shop</strong>
          </div>
          <span class="stat-link">Browse products →</span>
        </a>
      </div>

      <div class="panel-grid">
        <section class="panel card-glass">
          <div class="panel-head">
            <h2>Your Skin Profile</h2>
            <a routerLink="/quiz" class="panel-link">Edit →</a>
          </div>

          @if (profile()) {
            <div class="profile-chips">
              <span class="chip chip-primary">{{ profile()!.skin_type | titlecase }}</span>
              @for (concern of profile()!.concerns || []; track concern) {
                <span class="chip">{{ concern }}</span>
              }
              @if (profile()!.budget) {
                <span class="chip"><i class="bi bi-tag"></i> {{ profile()!.budget }}</span>
              }
              @if (profile()!.routine_level) {
                <span class="chip"><i class="bi bi-list-check"></i> {{ profile()!.routine_level }}</span>
              }
            </div>
          } @else {
            <div class="panel-empty">
              <div class="empty-icon">🌸</div>
              <p>You have not completed the skin quiz yet. Take it to unlock personalised routines and product matches.</p>
              <a routerLink="/quiz" class="btn-primary-glow">Take the Skin Quiz</a>
            </div>
          }
        </section>

        <section class="panel card-glass">
          <div class="panel-head">
            <h2>Today's Progress</h2>
            <a routerLink="/checklist" class="panel-link">Checklist →</a>
          </div>

          <div class="progress-wrap">
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="progress()"></div>
            </div>
            <span class="progress-text">{{ doneCount() }} of {{ routineFields.length }} steps complete</span>
          </div>

          <div class="mini-routines">
            <div class="mini-routine">
              <span class="mini-icon am">☀️</span>
              <div>
                <strong>Morning</strong>
                <span>{{ amDone() }}/5 done</span>
              </div>
            </div>
            <div class="mini-routine">
              <span class="mini-icon pm">🌙</span>
              <div>
                <strong>Night</strong>
                <span>{{ pmDone() }}/3 done</span>
              </div>
            </div>
          </div>

          <a routerLink="/checklist" class="btn-outline-rose full-btn">Update My Checklist</a>
        </section>
      </div>

      <section class="panel card-glass quick-panel">
        <h2>Quick Actions</h2>
        <div class="quick-grid">
          <a routerLink="/quiz" class="quick-card"><i class="bi bi-magic"></i><span>Skin Quiz</span></a>
          <a routerLink="/checklist" class="quick-card"><i class="bi bi-check2-square"></i><span>Daily Checklist</span></a>
          <a routerLink="/favorites" class="quick-card"><i class="bi bi-heart"></i><span>Favorites</span></a>
          <a routerLink="/products" class="quick-card"><i class="bi bi-bag"></i><span>Shop Products</span></a>
          <a routerLink="/articles" class="quick-card"><i class="bi bi-journal-text"></i><span>Read Articles</span></a>
          <a routerLink="/contact" class="quick-card"><i class="bi bi-envelope"></i><span>Contact Us</span></a>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dash-hero {
      position: relative;
      padding: 6rem 0 2.5rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden;
      text-align: center;
    }
    .hero-shapes { position: absolute; inset: 0; pointer-events: none; }
    .hs { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.45; }
    .hs1 { width: 420px; height: 420px; background: radial-gradient(circle, rgba(248,200,212,0.55), transparent 70%); top: -120px; right: 8%; }
    .hs2 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(201,123,158,0.3), transparent 70%); bottom: -80px; left: 5%; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 2rem; position: relative; z-index: 1; }
    .page-badge {
      display: inline-block; background: rgba(201,123,158,0.12); color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3); padding: 0.35rem 0.9rem;
      border-radius: 50px; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.9rem;
    }
    .page-title { font-size: clamp(1.9rem, 4vw, 2.8rem); font-weight: 700; margin-bottom: 0.5rem; }
    .page-sub { color: #6c5a66; font-size: 1rem; }

    .dash-body { padding: 2.5rem 2rem 5rem; }
    .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; margin-bottom: 1.75rem; }
    .stat-card {
      display: flex; flex-direction: column; gap: 0.75rem;
      padding: 1.4rem; text-decoration: none; color: inherit;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .stat-card:hover { transform: translateY(-4px); }
    .stat-icon { font-size: 1.7rem; }
    .stat-info { display: flex; flex-direction: column; gap: 0.15rem; }
    .stat-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: #9b8a95; font-weight: 600; }
    .stat-value { font-size: 1.35rem; color: #1a1a2e; text-transform: capitalize; }
    .stat-link { font-size: 0.82rem; font-weight: 600; color: #8b2252; margin-top: auto; }

    .panel-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
    .panel { padding: 1.75rem; }
    .panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
    .panel-head h2 { font-size: 1.15rem; color: #1a1a2e; margin: 0; }
    .panel-link { font-size: 0.82rem; font-weight: 600; color: #8b2252; text-decoration: none; }
    .profile-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .chip {
      display: inline-flex; align-items: center; gap: 0.35rem;
      background: rgba(201,123,158,0.1); border: 1px solid rgba(201,123,158,0.25);
      color: #8b2252; padding: 0.35rem 0.8rem; border-radius: 50px;
      font-size: 0.82rem; font-weight: 600; text-transform: capitalize;
    }
    .chip-primary { background: linear-gradient(135deg, #c97b9e, #8b2252); color: #fff; border-color: transparent; }
    .panel-empty { text-align: center; color: #6c5a66; }
    .panel-empty p { font-size: 0.9rem; line-height: 1.6; margin: 0.5rem 0 1.25rem; }
    .empty-icon { font-size: 2.4rem; }

    .progress-wrap { margin-bottom: 1.25rem; }
    .progress-bar { height: 10px; border-radius: 50px; background: rgba(201,123,158,0.15); overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 50px; background: linear-gradient(135deg, #c97b9e, #8b2252); transition: width 0.4s ease; }
    .progress-text { display: block; margin-top: 0.6rem; font-size: 0.82rem; color: #6c5a66; font-weight: 500; }
    .mini-routines { display: flex; gap: 1rem; margin-bottom: 1.25rem; }
    .mini-routine { flex: 1; display: flex; align-items: center; gap: 0.7rem; padding: 0.8rem; border-radius: 14px; background: rgba(253,245,247,0.8); }
    .mini-icon { width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 12px; background: #fff; }
    .mini-routine strong { display: block; font-size: 0.85rem; color: #1a1a2e; }
    .mini-routine span { font-size: 0.78rem; color: #9b8a95; }
    .full-btn { width: 100%; text-align: center; }

    .quick-panel h2 { font-size: 1.15rem; color: #1a1a2e; margin: 0 0 1.25rem; }
    .quick-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 0.9rem; }
    .quick-card {
      display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
      padding: 1rem 0.5rem; border-radius: 14px; background: rgba(253,245,247,0.8);
      text-decoration: none; color: #6c5a66; font-size: 0.8rem; font-weight: 600;
      transition: all 0.25s ease; text-align: center;
    }
    .quick-card i { font-size: 1.25rem; color: #8b2252; }
    .quick-card:hover { background: #fff; color: #8b2252; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(201,123,158,0.18); }

    @media (max-width: 991px) {
      .stat-grid { grid-template-columns: repeat(2, 1fr); }
      .panel-grid { grid-template-columns: 1fr; }
      .quick-grid { grid-template-columns: repeat(3, 1fr); }
    }
    @media (max-width: 560px) {
      .stat-grid { grid-template-columns: 1fr; }
      .quick-grid { grid-template-columns: repeat(2, 1fr); }
      .dash-body { padding: 1.5rem 1rem 3rem; }
      .container { padding: 0 1rem; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  private skinService = inject(SkinProfileService);
  private checklistService = inject(ChecklistService);
  private favoriteService = inject(FavoriteService);

  profile = signal<SkinProfile | null>(null);
  checklist = signal<DailyChecklist | null>(null);
  favoritesCount = signal(0);

  readonly routineFields: { key: keyof DailyChecklist }[] = [
    { key: 'am_cleanser' },
    { key: 'am_toner' },
    { key: 'am_serum' },
    { key: 'am_moisturizer' },
    { key: 'am_sunscreen' },
    { key: 'pm_cleanse' },
    { key: 'pm_treatment' },
    { key: 'pm_night_cream' },
  ];

  progress = computed(() => {
    const c = this.checklist();
    if (!c) return 0;
    const done = this.routineFields.filter((f) => c[f.key] === true).length;
    return Math.round((done / this.routineFields.length) * 100);
  });

  ngOnInit() {
    this.authService.loadCurrentUser().subscribe();

    this.skinService.getProfile().subscribe({
      next: (p) => this.profile.set(p),
      error: () => this.profile.set(null),
    });

    this.checklistService.getToday().subscribe({
      next: (c) => this.checklist.set(c),
      error: () => this.checklist.set(null),
    });

    this.favoriteService.getFavorites().subscribe({
      next: (f) => this.favoritesCount.set(f.length),
      error: () => this.favoritesCount.set(0),
    });
  }

  displayName(): string {
    return this.authService.userSignal()?.name?.split(' ')[0] || 'Glow Lover';
  }

  doneCount(): number {
    const c = this.checklist();
    if (!c) return 0;
    return this.routineFields.filter((f) => c[f.key] === true).length;
  }

  amDone(): number {
    return this.doneIn(['am_cleanser', 'am_toner', 'am_serum', 'am_moisturizer', 'am_sunscreen']);
  }

  pmDone(): number {
    return this.doneIn(['pm_cleanse', 'pm_treatment', 'pm_night_cream']);
  }

  private doneIn(keys: (keyof DailyChecklist)[]): number {
    const c = this.checklist();
    if (!c) return 0;
    return keys.filter((k) => c[k] === true).length;
  }
}
