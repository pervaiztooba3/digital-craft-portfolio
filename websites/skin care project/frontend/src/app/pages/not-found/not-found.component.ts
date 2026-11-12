import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="not-found-page">
      <div class="bg-shapes"><div class="shape s1"></div><div class="shape s2"></div></div>
      <div class="nf-card card-glass">
        <span class="nf-badge">✦ Lost in Glow</span>
        <h1 class="nf-code">404</h1>
        <h2 class="nf-title">This page wandered off</h2>
        <p class="nf-text">
          The page you are looking for does not exist or may have been moved.
          Let's get you back to your glow routine.
        </p>
        <div class="nf-actions">
          <a routerLink="/" class="btn-primary-glow">
            <i class="bi bi-house"></i> Back Home
          </a>
          <a routerLink="/products" class="btn-outline-rose">
            <i class="bi bi-bag"></i> Shop Products
          </a>
        </div>
        <div class="nf-links">
          <a routerLink="/quiz">Skin Quiz</a>
          <span>·</span>
          <a routerLink="/articles">Articles</a>
          <span>·</span>
          <a routerLink="/contact">Contact</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .not-found-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 7rem 1.5rem 4rem;
      position: relative;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden;
    }
    .bg-shapes { position: absolute; inset: 0; pointer-events: none; }
    .shape { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.45; }
    .s1 {
      width: 500px; height: 420px;
      background: radial-gradient(circle, rgba(248,200,212,0.6), transparent 70%);
      top: -120px; left: 10%;
    }
    .s2 {
      width: 380px; height: 380px;
      background: radial-gradient(circle, rgba(201,123,158,0.35), transparent 70%);
      bottom: -100px; right: 8%;
    }
    .nf-card {
      position: relative;
      z-index: 1;
      max-width: 560px;
      width: 100%;
      padding: 3rem 2.5rem;
      text-align: center;
    }
    .nf-badge {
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
    .nf-code {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(5rem, 18vw, 8rem);
      line-height: 1;
      margin: 0;
      background: linear-gradient(135deg, #c97b9e, #8b2252);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .nf-title {
      font-size: 1.6rem;
      color: #1a1a2e;
      margin: 0.25rem 0 0.75rem;
    }
    .nf-text {
      color: #6c5a66;
      font-size: 0.95rem;
      line-height: 1.7;
      max-width: 420px;
      margin: 0 auto 2rem;
    }
    .nf-actions {
      display: flex;
      gap: 0.9rem;
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: 1.75rem;
    }
    .nf-links {
      display: flex;
      gap: 0.6rem;
      justify-content: center;
      align-items: center;
      font-size: 0.85rem;
      color: #b9a8b2;
    }
    .nf-links a {
      color: #8b2252;
      text-decoration: none;
      font-weight: 600;
    }
    .nf-links a:hover { text-decoration: underline; }
    @media (max-width: 480px) {
      .nf-card { padding: 2.25rem 1.5rem; }
    }
  `]
})
export class NotFoundComponent {}
