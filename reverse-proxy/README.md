# Reverse Proxy (HTTPS -> App Shell)

Proxy reverso local em Express para servir a aplicação em HTTPS (`https://localhost`) e encaminhar as requisições para o App Shell (`http://localhost:4200`), com suporte a WebSockets para HMR / Live Reload.

## Pré-requisitos

- Certificados SSL locais (`key.pem` e `cert.pem`) na raiz desta pasta.
- Dependências instaladas:
  ```bash
  npm install
  ```

---

## Como Executar

Como o proxy utiliza a porta privilegiada **443**, são necessárias permissões elevadas.

### Opção 1: Sem sudo via `setcap` (Recomendado)

Conceda permissão ao binário do Node para escutar em portas privilegiadas (< 1024). Execute uma única vez por versão do Node:

```bash
sudo setcap 'cap_net_bind_service=+ep' $(which node)
```

Depois, inicie normalmente sem `sudo`:

```bash
npm start
```

---

### Opção 2: Usando `sudo` com gerenciadores de versão (fnm / nvm)

Ao usar gerenciadores de versão como o **fnm**, o `sudo` padrão não encontra os binários no `$PATH`. Use uma das alternativas:

**Usando o caminho do binário ativo:**
```bash
sudo $(which npm) start
```
*ou diretamente:*
```bash
sudo $(which node) proxy-server.js
```

**Preservando o `$PATH` do usuário:**
```bash
sudo -E env "PATH=$PATH" npm start
```
