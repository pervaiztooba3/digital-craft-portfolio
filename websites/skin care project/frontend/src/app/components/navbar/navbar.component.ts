import { Component, inject, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="glowify-navbar" [class.scrolled]="isScrolled()">
      <div class="nav-container">
        <!-- Logo -->
        <a routerLink="/" class="navbar-brand">
          <span class="brand-icon">✦</span>
          <span class="brand-name">Glowify</span>
        </a>

        <!-- Desktop Nav Links -->
        <ul class="nav-links" [class.open]="menuOpen()">
          <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="closeMenu()">Home</a></li>
          <li><a routerLink="/products" routerLinkActive="active" (click)="closeMenu()">Products</a></li>
          <li><a routerLink="/quiz" routerLinkActive="active" (click)="closeMenu()">Skin Quiz</a></li>
          <li><a routerLink="/articles" routerLinkActive="active" (click)="closeMenu()">Articles</a></li>
          <li><a routerLink="/contact" routerLinkActive="active" (click)="closeMenu()">Contact</a></li>
          @if (authService.isAuthenticated()) {
            <li><a routerLink="/dashboard" routerLinkActive="active" (click)="closeMenu()">Dashboard</a></li>
            <li><a routerLink="/checklist" routerLinkActive="active" (click)="closeMenu()">Checklist</a></li>
            <li><a routerLink="/favorites" routerLinkActive="active" (click)="closeMenu()">Favorites</a></li>
          }
        </ul>

        <!-- Auth Buttons -->
        <div class="nav-actions">
          @if (authService.isAuthenticated()) {
            <div class="nav-user">
              <span class="user-name">{{ authService.userSignal()?.name?.split(' ')[0] }}</span>
              <button class="btn-logout" (click)="logout()">
                <i class="bi bi-box-arrow-right"></i>
              </button>
            </div>
          } @else {
            <a routerLink="/login" class="btn-nav-ghost">Sign In</a>
            <a routerLink="/register" class="btn-nav-primary">Get Started</a>
          }
        </div>

        <!-- Mobile Hamburger -->
        <button class="hamburger" (click)="toggleMenu()" [class.open]="menuOpen()" aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .glowify-navbar {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 1000;
      padding: 1rem 0;
      transition: all 0.35s ease;
      background: transparent;
    }
    .glowify-navbar.scrolled {
      background: rgba(253, 250, 248, 0.95);
      backdrop-filter: blur(16px);
      box-shadow: 0 4px 24px rgba(201, 123, 158, 0.12);
      padding: 0.65rem 0;
    }
    .nav-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      align-items: center;
      gap: 2rem;
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      flex-shrink: 0;
    }
    .brand-icon {
      font-size: 1.4rem;
      background: linear-gradient(135deg, #c97b9e 0%, #8b2252 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: float 4s ease-in-out infinite;
    }
    .brand-name {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.75rem;
      font-weight: 700;
      background: linear-gradient(135deg, #c97b9e 0%, #8b2252 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: -0.02em;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      list-style: none;
      flex: 1;
      justify-content: center;
    }
    .nav-links a {
      color: #6c5a66;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      padding: 0.5rem 0.75rem;
      border-radius: 8px;
      transition: all 0.25s ease;
      white-space: nowrap;
    }
    .nav-links a:hover, .nav-links a.active {
      color: #8b2252;
      background: rgba(201, 123, 158, 0.1);
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-shrink: 0;
    }
    .btn-nav-ghost {
      color: #8b2252;
      font-weight: 500;
      font-size: 0.9rem;
      padding: 0.5rem 1rem;
      border-radius: 50px;
      text-decoration: none;
      transition: all 0.25s ease;
      border: 1.5px solid transparent;
    }
    .btn-nav-ghost:hover {
      border-color: rgba(201, 123, 158, 0.4);
      background: rgba(201, 123, 158, 0.08);
      color: #8b2252;
    }
    .btn-nav-primary {
      background: linear-gradient(135deg, #c97b9e 0%, #8b2252 100%);
      color: #fff !important;
      font-weight: 500;
      font-size: 0.9rem;
      padding: 0.5rem 1.25rem;
      border-radius: 50px;
      text-decoration: none;
      box-shadow: 0 4px 14px rgba(139, 34, 82, 0.3);
      transition: all 0.25s ease;
    }
    .btn-nav-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(139, 34, 82, 0.4);
    }
    .nav-user {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .user-name {
      font-size: 0.9rem;
      font-weight: 600;
      color: #8b2252;
    }
    .btn-logout {
      background: rgba(201, 123, 158, 0.1);
      border: none;
      color: #8b2252;
      width: 36px; height: 36px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1rem;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.25s ease;
    }
    .btn-logout:hover {
      background: rgba(139, 34, 82, 0.12);
      transform: scale(1.1);
    }
    .hamburger {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
    }
    .hamburger span {
      display: block;
      width: 24px; height: 2px;
      background: #8b2252;
      border-radius: 2px;
      transition: all 0.3s ease;
    }
    .hamburger.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
    .hamburger.open span:nth-child(2) { opacity: 0; }
    .hamburger.open span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }

    @media (max-width: 991px) {
      .hamburger { display: flex; }
      .nav-links {
        position: fixed;
        top: 0; left: 0; right: 0;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background: rgba(253, 250, 248, 0.98);
        backdrop-filter: blur(20px);
        height: 100vh;
        gap: 1.5rem;
        transform: translateX(100%);
        transition: transform 0.35s ease;
        z-index: 999;
      }
      .nav-links.open { transform: translateX(0); }
      .nav-links a { font-size: 1.2rem; }
      .nav-actions { display: none; }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  isScrolled = signal(false);
  menuOpen = signal(false);

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled.set(window.scrollY > 30);
  }

  toggleMenu() {
    this.menuOpen.update(v => !v);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  logout() {
    this.authService.logout().subscribe();
    this.closeMenu();
  }
}
