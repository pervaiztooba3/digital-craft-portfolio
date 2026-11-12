import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-bg-shapes">
        <div class="auth-shape s1"></div>
        <div class="auth-shape s2"></div>
      </div>

      <div class="auth-card card-glass">
        <div class="auth-logo">
          <span class="brand-icon-lg">✦</span>
          <span class="brand-name-lg">Glowify</span>
        </div>
        <h2 class="auth-title">Start your glow journey 🌸</h2>
        <p class="auth-sub">Create a free account to save your skin profile, track routines & more</p>

        @if (error()) {
          <div class="auth-error">
            <i class="bi bi-exclamation-circle"></i> {{ error() }}
          </div>
        }

        <form class="auth-form" (submit)="register($event)">
          <div class="form-group">
            <label for="name">Full Name</label>
            <div class="input-wrap">
              <i class="bi bi-person input-icon"></i>
              <input id="name" type="text" class="form-control-glow" placeholder="Your name"
                [(ngModel)]="form.name" name="name" required />
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email Address</label>
            <div class="input-wrap">
              <i class="bi bi-envelope input-icon"></i>
              <input id="email" type="email" class="form-control-glow" placeholder="you@example.com"
                [(ngModel)]="form.email" name="email" required />
            </div>
          </div>

          <div class="form-group">
            <label for="dob">Date of Birth <span class="optional">(optional)</span></label>
            <div class="input-wrap">
              <i class="bi bi-calendar3 input-icon"></i>
              <input id="dob" type="date" class="form-control-glow"
                [(ngModel)]="form.dob" name="dob" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="password">Password</label>
              <div class="input-wrap">
                <i class="bi bi-lock input-icon"></i>
                <input id="password" [type]="showPw() ? 'text' : 'password'"
                  class="form-control-glow" placeholder="Min 8 characters"
                  [(ngModel)]="form.password" name="password" required />
                <button type="button" class="pw-toggle" (click)="showPw.update(v => !v)">
                  <i class="bi" [class.bi-eye]="!showPw()" [class.bi-eye-slash]="showPw()"></i>
                </button>
              </div>
            </div>

            <div class="form-group">
              <label for="password_confirmation">Confirm Password</label>
              <div class="input-wrap">
                <i class="bi bi-lock-fill input-icon"></i>
                <input id="password_confirmation" [type]="showPw() ? 'text' : 'password'"
                  class="form-control-glow" placeholder="Repeat password"
                  [(ngModel)]="form.password_confirmation" name="password_confirmation" required />
              </div>
            </div>
          </div>

          <div class="password-strength" [class.visible]="form.password.length > 0">
            <div class="strength-bar">
              <div class="strength-fill" [style.width]="strengthWidth()" [class]="strengthClass()"></div>
            </div>
            <span class="strength-label" [class]="strengthClass()">{{ strengthLabel() }}</span>
          </div>

          <button type="submit" class="btn-primary-glow w-full" [disabled]="loading()">
            @if (loading()) {
              <span class="btn-spinner"></span> Creating account...
            } @else {
              <i class="bi bi-sparkles"></i> Create My Account
            }
          </button>
        </form>

        <p class="auth-switch">
          Already have an account? <a routerLink="/login">Sign in →</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      padding: 2rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
    }
    .auth-bg-shapes { position: absolute; inset: 0; pointer-events: none; }
    .auth-shape {
      position: absolute;
      border-radius: 50%;
      filter: blur(70px);
      opacity: 0.5;
    }
    .s1 {
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(248,200,212,0.5) 0%, transparent 70%);
      top: -100px; left: -100px;
    }
    .s2 {
      width: 350px; height: 350px;
      background: radial-gradient(circle, rgba(201,123,158,0.3) 0%, transparent 70%);
      bottom: -80px; right: -80px;
    }
    .auth-card {
      width: 100%;
      max-width: 520px;
      padding: 2.75rem 2.5rem;
      position: relative;
      z-index: 1;
    }
    .auth-logo {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .brand-icon-lg {
      font-size: 1.6rem;
      background: linear-gradient(135deg, #c97b9e, #8b2252);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-name-lg {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 2rem;
      font-weight: 700;
      background: linear-gradient(135deg, #c97b9e, #8b2252);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .auth-title {
      text-align: center;
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.4rem;
      color: #1a1a2e;
    }
    .auth-sub {
      text-align: center;
      color: #6c5a66;
      font-size: 0.88rem;
      margin-bottom: 1.75rem;
    }
    .auth-error {
      background: rgba(220,53,69,0.08);
      border: 1px solid rgba(220,53,69,0.25);
      color: #c93b58;
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.88rem;
      margin-bottom: 1.25rem;
    }
    .auth-form { display: flex; flex-direction: column; gap: 1.1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.35rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #3d2b3a; }
    .optional { font-weight: 400; color: #9b8a95; font-size: 0.8rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .input-wrap { position: relative; }
    .input-icon {
      position: absolute;
      left: 14px; top: 50%;
      transform: translateY(-50%);
      color: #c97b9e;
      font-size: 0.95rem;
      pointer-events: none;
    }
    .input-wrap .form-control-glow { padding-left: 2.5rem; width: 100%; }
    .pw-toggle {
      position: absolute;
      right: 12px; top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: #9b8a95;
      cursor: pointer;
      font-size: 1rem;
      padding: 0;
    }
    .password-strength {
      display: none;
      gap: 0.5rem;
      align-items: center;
    }
    .password-strength.visible { display: flex; }
    .strength-bar {
      flex: 1;
      height: 4px;
      background: rgba(201,123,158,0.15);
      border-radius: 4px;
      overflow: hidden;
    }
    .strength-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.3s ease, background 0.3s ease;
    }
    .strength-fill.weak { background: #c93b58; }
    .strength-fill.fair { background: #d4af37; }
    .strength-fill.strong { background: #2b995e; }
    .strength-label { font-size: 0.78rem; font-weight: 600; }
    .strength-label.weak { color: #c93b58; }
    .strength-label.fair { color: #d4af37; }
    .strength-label.strong { color: #2b995e; }
    .btn-primary-glow { width: 100%; font-size: 0.95rem; }
    .w-full { width: 100%; }
    .btn-spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: #fff;
      border-radius: 50%;
      display: inline-block;
      animation: spin 0.7s linear infinite;
    }
    .auth-switch {
      text-align: center;
      margin-top: 1.25rem;
      font-size: 0.88rem;
      color: #6c5a66;
    }
    .auth-switch a { color: #8b2252; font-weight: 600; }
    @media (max-width: 480px) {
      .form-row { grid-template-columns: 1fr; }
      .auth-card { padding: 2rem 1.5rem; }
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  form = { name: '', email: '', dob: '', password: '', password_confirmation: '' };
  loading = signal(false);
  error = signal('');
  showPw = signal(false);

  strengthWidth() {
    const len = this.form.password.length;
    if (len === 0) return '0%';
    if (len < 8) return '33%';
    if (len < 12) return '66%';
    return '100%';
  }

  strengthClass() {
    const len = this.form.password.length;
    if (len === 0) return '';
    if (len < 8) return 'weak';
    if (len < 12) return 'fair';
    return 'strong';
  }

  strengthLabel() {
    const c = this.strengthClass();
    if (c === 'weak') return 'Weak';
    if (c === 'fair') return 'Fair';
    if (c === 'strong') return 'Strong';
    return '';
  }

  register(e: Event) {
    e.preventDefault();
    if (this.form.password !== this.form.password_confirmation) {
      this.error.set('Passwords do not match.');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.authService.register(this.form).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/quiz']);
      },
      error: (err) => {
        this.loading.set(false);
        const errors = err?.error?.errors;
        if (errors) {
          const firstKey = Object.keys(errors)[0];
          this.error.set(errors[firstKey][0]);
        } else {
          this.error.set(err?.error?.message || 'Registration failed. Please try again.');
        }
      }
    });
  }
}
