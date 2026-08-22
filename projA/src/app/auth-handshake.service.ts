import { Injectable } from '@angular/core';

export interface MfeAuthUser {
  name: string;
  email?: string;
  [key: string]: any;
}

export interface MfeAuthResponse {
  type: 'MFE_AUTH_RESPONSE';
  token: string;
  user?: MfeAuthUser;
}

@Injectable({
  providedIn: 'root'
})
export class AuthHandshakeService {
  private token: string | null = null;
  private user: MfeAuthUser | null = null;

  init(timeoutMs = 10000): Promise<string> {
    return new Promise((resolve, reject) => {
      let intervalId: any = null;
      let timeoutId: any = null;

      const cleanup = () => {
        if (intervalId) clearInterval(intervalId);
        if (timeoutId) clearTimeout(timeoutId);
        window.removeEventListener('message', handleMessage);
      };

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.type === 'MFE_AUTH_RESPONSE') {
          console.log('[MFE] 📥 MFE_AUTH_RESPONSE recebido:', event.data);
          this.token = event.data.token;
          this.user = event.data.user || null;
          cleanup();
          resolve(this.token!);
        }
      };

      window.addEventListener('message', handleMessage);

      // Função para enviar a requisição de credencial ao pai
      const sendRequest = () => {
        if (window.parent && window.parent !== window) {
          console.log('[MFE] 📤 Enviando MFE_AUTH_REQUEST para window.parent...');
          window.parent.postMessage({ type: 'MFE_AUTH_REQUEST' }, '*');
        } else {
          console.warn('[MFE] ⚠️ Não está dentro de um iframe (window.parent === window)');
        }
      };

      // Disparo imediato e reenvio periódico caso o pai ainda esteja carregando
      sendRequest();
      intervalId = setInterval(sendRequest, 500);

      // Timeout de segurança
      timeoutId = setTimeout(() => {
        cleanup();
        if (!this.token) {
          console.error('[MFE] ❌ Timeout aguardando resposta do handshake.');
          reject(new Error('Timeout aguardando MFE_AUTH_RESPONSE'));
        }
      }, timeoutMs);
    });
  }

  getToken(): string | null {
    return this.token;
  }

  getUser(): MfeAuthUser | null {
    return this.user;
  }
}
