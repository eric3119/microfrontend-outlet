import { Component, OnInit, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthHandshakeService, MfeAuthUser } from '../auth-handshake.service';

@Component({
  selector: 'app-meu-modulo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="font-family: system-ui, -apple-system, sans-serif; padding: 32px; max-width: 800px; margin: 0 auto; color: #1e293b;">
      <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 8px;">🚀 Microfrontend (MFE) - Meu Módulo</h2>
      <p style="color: #64748b; margin-bottom: 24px;">Status da Autenticação / Handshake com App Shell:</p>

      <div [style.background]="token() ? '#f0fdf4' : '#fffbeb'"
           [style.border]="token() ? '1px solid #86efac' : '1px solid #fde68a'"
           style="padding: 20px; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        
        @if (loading()) {
          <div style="display: flex; align-items: center; gap: 8px; color: #b45309; font-weight: 500;">
            <span>⏳ Aguardando resposta do handshake via postMessage...</span>
          </div>
        } @else if (token()) {
          <div style="display: flex; align-items: center; gap: 8px; color: #15803d; font-weight: 600; font-size: 16px; margin-bottom: 12px;">
            <span>✅ Autenticado com sucesso via App Shell!</span>
          </div>
          <div style="background: #ffffff; border: 1px solid #dcfce7; border-radius: 6px; padding: 12px; margin-bottom: 12px;">
            <div style="font-size: 13px; color: #475569; margin-bottom: 4px;"><strong>Bearer Token:</strong></div>
            <code style="display: block; word-break: break-all; background: #f8fafc; padding: 8px; border-radius: 4px; color: #0f172a; font-size: 13px;">{{ token() }}</code>
          </div>
          @if (user(); as u) {
            <div style="font-size: 14px; color: #334155;">
              <strong>Usuário:</strong> {{ u.name }} @if (u.email) { <span>({{ u.email }})</span> }
            </div>
          }
        } @else {
          <div style="color: #b45309; font-weight: 500;">
            ⚠️ Nenhum token recebido. Verifique se o módulo está sendo executado dentro do Shell.
          </div>
        }
      </div>
    </div>
  `
})
export class MeuModuloComponent implements OnInit {
  readonly token = signal<string | null>(null);
  readonly user = signal<MfeAuthUser | null>(null);
  readonly loading = signal(true);

  constructor(
    private authService: AuthHandshakeService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    try {
      const receivedToken = await this.authService.init();
      this.token.set(receivedToken);
      this.user.set(this.authService.getUser());
    } catch (e) {
      console.error('Falha no handshake MFE:', e);
    } finally {
      this.loading.set(false);
      this.cdr.markForCheck();
    }
  }
}
