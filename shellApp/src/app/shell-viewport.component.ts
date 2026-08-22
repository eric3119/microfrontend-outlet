import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shell-viewport',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isDevOverride" style="background:#f59e0b;color:#000;padding:8px 16px;font-size:13px;font-weight:bold;display:flex;align-items:center;gap:8px;box-shadow:0 2px 4px rgba(0,0,0,0.1);">
      <span>⚡ Modo Dev Ativo: carregando iframe local de <code>{{ devUrl }}</code></span>
    </div>
    <div style="width:100%;height:calc(100vh - 40px);position:relative;">
      <iframe *ngIf="trustedUrl" id="mfe-frame" [src]="trustedUrl" width="100%" height="100%" frameborder="0" style="border:none;width:100%;height:100%;display:block;"></iframe>
    </div>
  `
})
export class ShellViewportComponent implements OnInit, OnDestroy {
  trustedUrl?: SafeResourceUrl;
  isDevOverride = false;
  devUrl = '';
  private rawTargetUrl = '';

  constructor(private route: ActivatedRoute, private sanitizer: DomSanitizer) {}

  ngOnInit() {
    window.addEventListener('message', this.handlePostMessage);

    this.route.queryParams.subscribe(params => {
      const devParam = params['dev_mfe_url'];
      if (devParam && this.isSafeLocalUrl(devParam)) {
        this.isDevOverride = true;
        this.devUrl = devParam;
        this.rawTargetUrl = devParam;
        this.trustedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(devParam);
      } else {
        const defaultUrl = 'https://mfe.empresa.com/modulo-padrao';
        this.rawTargetUrl = defaultUrl;
        this.trustedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(defaultUrl);
      }
    });
  }

  ngOnDestroy() {
    window.removeEventListener('message', this.handlePostMessage);
  }

  private isSafeLocalUrl(url: string): boolean {
    try {
      const { hostname } = new URL(url);
      return hostname === 'localhost' || hostname === '127.0.0.1';
    } catch {
      return false;
    }
  }

  private handlePostMessage = (event: MessageEvent) => {
    // Valida se a mensagem veio de uma origem permitida
    const isAllowedOrigin = this.isSafeLocalUrl(event.origin) || 
      (this.rawTargetUrl && this.rawTargetUrl.startsWith(event.origin));

    if (!isAllowedOrigin) return;

    if (event.data?.type === 'MFE_AUTH_REQUEST') {
      console.log('[Shell] 📩 MFE_AUTH_REQUEST recebido de:', event.origin);
      
      const payload = {
        type: 'MFE_AUTH_RESPONSE',
        token: localStorage.getItem('sso_token') || 'token_sessao_ativa_123456',
        user: { name: 'Dev User', email: 'dev@empresa.com' }
      };

      // Responde diretamente na janela de origem do evento ou no iframe
      if (event.source && typeof (event.source as WindowProxy).postMessage === 'function') {
        (event.source as WindowProxy).postMessage(payload, event.origin);
        console.log('[Shell] 📤 MFE_AUTH_RESPONSE enviado via event.source para:', event.origin);
      } else {
        const iframe = document.getElementById('mfe-frame') as HTMLIFrameElement;
        iframe?.contentWindow?.postMessage(payload, event.origin);
        console.log('[Shell] 📤 MFE_AUTH_RESPONSE enviado via iframe para:', event.origin);
      }
    }
  };
}
