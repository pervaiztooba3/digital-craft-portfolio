import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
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
        <h2 class="auth-title">Welcome back ✨</h2>
        <p class="auth-sub">Sign in to your account to continue your glow journey</p>

        @if (error()) {
          <div class="auth-error">
            <i class="bi bi-exclamation-circle"></i> {{ error() }}
          </div>
        }

        <form class="auth-form" (submit)="login($event)">
          <div class="form-group">
            <label for="email">Email Address</label>
            <div class="input-wrap">
              <i class="bi bi-envelope input-icon"></i>
              <input
                id="email"
                type="email"
                class="form-control-glow"
                placeholder="you@example.com"
                [(ngModel)]="form.email"
                name="email"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="input-wrap">
              <i class="bi bi-lock input-icon"></i>
              <input
                id="password"
                [type]="showPassword() ? 'text' : 'password'"
                class="form-control-glow"
                placeholder="••••••••"
                [(ngModel)]="form.password"
                name="password"
                required
              />
              <button type="button" class="pw-toggle" (click)="showPassword.update(v => !v)">
                <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
              </button>
            </div>
          </div>

          <button type="submit" class="btn-primary-glow w-full" [disabled]="loading()">
            @if (loading()) {
              <span class="btn-spinner"></span> Signing in...
            } @else {
              <i class="bi bi-arrow-right-circle"></i> Sign In
            }
          </button>
        </form>

        <div class="auth-divider"><span>or</span></div>

        <a routerLink="/quiz" class="btn-outline-rose w-full text-center" style="display:flex; justify-content:center;">
          <i class="bi bi-magic"></i>&nbsp; Try the Skin Quiz (no account needed)
        </a>

        <p class="auth-switch">
          Don't have an account? <a routerLink="/register">Create one free →</a>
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
      top: -100px; right: -100px;
    }
    .s2 {
      width: 350px; height: 350px;
      background: radial-gradient(circle, rgba(201,123,158,0.3) 0%, transparent 70%);
      bottom: -80px; left: -80px;
    }
    .auth-card {
      width: 100%;
      max-width: 460px;
      padding: 2.75rem 2.5rem;
      position: relative;
      z-index: 1;
    }
    .auth-logo {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 1.75rem;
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
      font-size: 1.6rem;
      font-weight: 700;
      margin-bottom: 0.4rem;
      color: #1a1a2e;
    }
    .auth-sub {
      text-align: center;
      color: #6c5a66;
      font-size: 0.9rem;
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
    .auth-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #3d2b3a;
    }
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
    .btn-primary-glow { width: 100%; margin-top: 0.5rem; font-size: 0.95rem; }
    .w-full { width: 100%; }
    .btn-spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: #fff;
      border-radius: 50%;
      display: inline-block;
      animation: spin 0.7s linear infinite;
    }
    .auth-divider {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin: 1.25rem 0;
      color: #9b8a95;
      font-size: 0.85rem;
    }
    .auth-divider::before, .auth-divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: rgba(201,123,158,0.2);
    }
    .btn-outline-rose { font-size: 0.9rem; padding: 0.7rem; gap: 0.4rem; }
    .auth-switch {
      text-align: center;
      margin-top: 1.25rem;
      font-size: 0.88rem;
      color: #6c5a66;
    }
    .auth-switch a {
      color: #8b2252;
      font-weight: 600;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  form = { email: '', password: '' };
  loading = signal(false);
  error = signal('');
  showPassword = signal(false);

  login(e: Event) {
    e.preventDefault();
    this.loading.set(true);
    this.error.set('');

    this.authService.login({ email: this.form.email, password: this.form.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || err?.error?.errors?.email?.[0] || 'Invalid credentials. Please try again.');
      }
    });
  }
}
