import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="glowify-footer">
      <div class="footer-glow-bg"></div>
      <div class="footer-container">
        <div class="footer-brand">
          <div class="brand-logo">
            <span class="brand-icon">✦</span>
            <span class="brand-name">Glowify</span>
          </div>
          <p class="brand-tagline">Your personalized skincare companion — science-backed, beautifully simple.</p>
          <div class="social-row">
            <a href="#" aria-label="Instagram" class="social-link"><i class="bi bi-instagram"></i></a>
            <a href="#" aria-label="TikTok" class="social-link"><i class="bi bi-tiktok"></i></a>
            <a href="#" aria-label="Pinterest" class="social-link"><i class="bi bi-pinterest"></i></a>
            <a href="#" aria-label="YouTube" class="social-link"><i class="bi bi-youtube"></i></a>
          </div>
        </div>

        <div class="footer-links">
          <div class="links-col">
            <h6>Explore</h6>
            <a routerLink="/">Home</a>
            <a routerLink="/products">Products</a>
            <a routerLink="/articles">Articles</a>
            <a routerLink="/contact">Contact</a>
          </div>
          <div class="links-col">
            <h6>Tools</h6>
            <a routerLink="/quiz">Skin Quiz</a>
            <a routerLink="/dashboard">Dashboard</a>
            <a routerLink="/checklist">Daily Routine</a>
            <a routerLink="/favorites">Favorites</a>
          </div>
          <div class="links-col">
            <h6>Account</h6>
            <a routerLink="/login">Sign In</a>
            <a routerLink="/register">Create Account</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 Glowify. All rights reserved. Built with ✦ for glow-havers everywhere.</span>
      </div>
    </footer>
  `,
  styles: [`
    .glowify-footer {
      position: relative;
      background: linear-gradient(135deg, #2b1021 0%, #1a1a2e 100%);
      color: rgba(255,255,255,0.75);
      padding: 4rem 0 0;
      overflow: hidden;
      margin-top: 5rem;
    }
    .footer-glow-bg {
      position: absolute;
      top: -80px; left: 50%;
      transform: translateX(-50%);
      width: 600px; height: 200px;
      background: radial-gradient(ellipse, rgba(201,123,158,0.18) 0%, transparent 70%);
      pointer-events: none;
    }
    .footer-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 2rem;
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 4rem;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .brand-icon {
      font-size: 1.4rem;
      background: linear-gradient(135deg, #f8c8d4, #c97b9e);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-name {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.75rem;
      font-weight: 700;
      background: linear-gradient(135deg, #f8c8d4, #c97b9e);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-tagline {
      color: rgba(255,255,255,0.55);
      font-size: 0.9rem;
      line-height: 1.6;
      max-width: 340px;
      margin-bottom: 1.5rem;
    }
    .social-row {
      display: flex;
      gap: 0.75rem;
    }
    .social-link {
      width: 38px; height: 38px;
      border-radius: 50%;
      background: rgba(255,255,255,0.08);
      color: rgba(255,255,255,0.7);
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem;
      text-decoration: none;
      transition: all 0.25s ease;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .social-link:hover {
      background: rgba(201,123,158,0.3);
      color: #f8c8d4;
      border-color: rgba(201,123,158,0.4);
      transform: translateY(-2px);
    }
    .footer-links {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;
    }
    .links-col h6 {
      font-family: 'Outfit', sans-serif;
      color: #f8c8d4;
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 1rem;
    }
    .links-col a {
      display: block;
      color: rgba(255,255,255,0.55);
      text-decoration: none;
      font-size: 0.9rem;
      margin-bottom: 0.6rem;
      transition: all 0.2s ease;
    }
    .links-col a:hover {
      color: #f8c8d4;
      padding-left: 4px;
    }
    .footer-bottom {
      max-width: 1280px;
      margin: 3rem auto 0;
      padding: 1.5rem 2rem;
      border-top: 1px solid rgba(255,255,255,0.08);
      text-align: center;
      font-size: 0.82rem;
      color: rgba(255,255,255,0.4);
    }
    @media (max-width: 768px) {
      .footer-container {
        grid-template-columns: 1fr;
        gap: 2.5rem;
      }
      .footer-links {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `]
})
export class FooterComponent {}
