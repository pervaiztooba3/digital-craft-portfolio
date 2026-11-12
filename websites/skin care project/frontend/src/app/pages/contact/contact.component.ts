import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-hero">
      <div class="hero-shapes"><div class="hs hs1"></div><div class="hs hs2"></div></div>
      <div class="container hero-inner">
        <span class="page-badge">✦ We'd Love to Hear From You</span>
        <h1 class="page-title">Get in <span class="heading-gradient">Touch</span></h1>
        <p class="page-sub">Questions, feedback, or just want to say hi? Our glow team replies within 24 hours.</p>
      </div>
    </section>

    <div class="container contact-grid">
      <div class="contact-info">
        <div class="info-card card-glass">
          <div class="info-icon">💌</div>
          <h4>Email Us</h4>
          <p>hello&#64;glowify.com</p>
        </div>
        <div class="info-card card-glass">
          <div class="info-icon">💬</div>
          <h4>Live Support</h4>
          <p>Mon–Fri, 9am – 6pm PKT</p>
        </div>
        <div class="info-card card-glass">
          <div class="info-icon">📍</div>
          <h4>Visit Us</h4>
          <p>Glowify Studio, Lahore, Pakistan</p>
        </div>
        <div class="info-card card-glass accent">
          <div class="info-icon">🌸</div>
          <h4>Skincare Emergency?</h4>
          <p>Take our skin quiz for instant personalized guidance — no appointment needed.</p>
        </div>
      </div>

      <div class="form-card card-glass">
        <h3>Send a Message</h3>
        <p class="form-sub">Fill in the form and we'll be in touch shortly.</p>

        @if (success()) {
          <div class="alert success"><i class="bi bi-check-circle"></i> {{ success() }}</div>
        }
        @if (error()) {
          <div class="alert error"><i class="bi bi-exclamation-circle"></i> {{ error() }}</div>
        }

        <form (submit)="submit($event)" class="contact-form">
          <div class="form-row">
            <div class="form-group">
              <label for="name">Your Name</label>
              <input id="name" type="text" class="form-control-glow" placeholder="Jane Doe"
                [(ngModel)]="form.name" name="name" required />
            </div>
            <div class="form-group">
              <label for="email">Email Address</label>
              <input id="email" type="email" class="form-control-glow" placeholder="you@example.com"
                [(ngModel)]="form.email" name="email" required />
            </div>
          </div>

          <div class="form-group">
            <label for="subject">Subject</label>
            <input id="subject" type="text" class="form-control-glow" placeholder="How can we help?"
              [(ngModel)]="form.subject" name="subject" required />
          </div>

          <div class="form-group">
            <label for="message">Message</label>
            <textarea id="message" rows="6" class="form-control-glow" placeholder="Tell us a little more..."
              [(ngModel)]="form.message" name="message" required></textarea>
            <small class="hint">At least 10 characters.</small>
          </div>

          <button type="submit" class="btn-primary-glow w-full" [disabled]="loading()">
            @if (loading()) {
              <span class="btn-spinner"></span> Sending...
            } @else {
              <i class="bi bi-send"></i> Send Message
            }
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-hero {
      position: relative; padding: 4rem 0 2.5rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden; text-align: center;
    }
    .hero-shapes { position: absolute; inset: 0; pointer-events: none; }
    .hs { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.45; }
    .hs1 { width: 420px; height: 420px; background: radial-gradient(circle, rgba(248,200,212,0.55), transparent 70%); top: -120px; right: 10%; }
    .hs2 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(201,123,158,0.3), transparent 70%); bottom: -80px; left: 5%; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 2rem; position: relative; z-index: 1; }
    .hero-inner { text-align: center; }
    .page-badge {
      display: inline-block; background: rgba(201,123,158,0.12); color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3); padding: 0.35rem 0.9rem;
      border-radius: 50px; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.9rem;
    }
    .page-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; margin-bottom: 0.5rem; }
    .heading-gradient { background: linear-gradient(135deg, #c97b9e, #8b2252); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .page-sub { color: #6c5a66; font-size: 1rem; max-width: 560px; margin: 0 auto; }
    .contact-grid {
      display: grid; grid-template-columns: 0.85fr 1.15fr; gap: 2rem;
      padding-top: 2.5rem; padding-bottom: 5rem; align-items: start;
    }
    .contact-info { display: flex; flex-direction: column; gap: 1rem; }
    .info-card { padding: 1.5rem 1.6rem; }
    .info-card.accent { background: linear-gradient(135deg, rgba(248,200,212,0.3), rgba(255,255,255,0.9)); }
    .info-icon { font-size: 1.8rem; margin-bottom: 0.5rem; }
    .info-card h4 { font-size: 1.05rem; margin-bottom: 0.25rem; color: #1a1a2e; }
    .info-card p { color: #6c5a66; font-size: 0.9rem; line-height: 1.55; }
    .form-card { padding: 2.5rem; }
    .form-card h3 { font-size: 1.6rem; margin-bottom: 0.3rem; }
    .form-sub { color: #6c5a66; font-size: 0.9rem; margin-bottom: 1.5rem; }
    .contact-form { display: flex; flex-direction: column; gap: 1.1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.35rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #3d2b3a; }
    .form-control-glow { width: 100%; font-family: inherit; }
    textarea.form-control-glow { resize: vertical; }
    .hint { color: #9b8a95; font-size: 0.76rem; }
    .w-full { width: 100%; }
    .alert {
      padding: 0.8rem 1rem; border-radius: 10px; font-size: 0.88rem;
      margin-bottom: 1.1rem; display: flex; align-items: center; gap: 0.5rem;
    }
    .alert.success { background: rgba(43,153,94,0.1); border: 1px solid rgba(43,153,94,0.25); color: #2b995e; }
    .alert.error { background: rgba(220,53,69,0.08); border: 1px solid rgba(220,53,69,0.25); color: #c93b58; }
    .btn-spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.4);
      border-top-color: #fff; border-radius: 50%; display: inline-block; animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 900px) {
      .contact-grid { grid-template-columns: 1fr; }
      .form-row { grid-template-columns: 1fr; }
      .form-card { padding: 1.75rem 1.5rem; }
    }
  `]
})
export class ContactComponent {
  private http = inject(HttpClient);

  form = { name: '', email: '', subject: '', message: '' };
  loading = signal(false);
  success = signal('');
  error = signal('');

  submit(e: Event) {
    e.preventDefault();
    this.success.set('');
    this.error.set('');

    if (this.form.message.trim().length < 10) {
      this.error.set('Please write a message of at least 10 characters.');
      return;
    }

    this.loading.set(true);
    this.http.post<{ message: string }>(`${environment.apiUrl}/contact`, this.form).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.success.set(res.message || 'Message sent successfully!');
        this.form = { name: '', email: '', subject: '', message: '' };
      },
      error: (err) => {
        this.loading.set(false);
        const errors = err?.error?.errors;
        if (errors) {
          const key = Object.keys(errors)[0];
          this.error.set(errors[key][0]);
        } else {
          this.error.set('Something went wrong. Please try again.');
        }
      },
    });
  }
}
