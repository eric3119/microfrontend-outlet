# Microfrontend Outlet Workspace

Estrutura do projeto:
- **`shellApp`**: Aplicação principal Angular (Host / App Shell na porta `4200`)
- **`projA`**: Microfrontend Angular (Remote na porta `4201`)
- **`reverse-proxy`**: Proxy reverso Express com suporte a SSL (`https://localhost` -> `http://localhost:4200`)

---

## Como Inicializar Tudo

Você pode iniciar todas as aplicações com um único comando na raiz do projeto:

```bash
./init.sh
```
*ou:*
```bash
npm start
```

### Forçar reinstalação de dependências:
```bash
./init.sh --install
```

---

## O que o script de inicialização faz:

1. **Instalação:** Verifica e instala automaticamente as dependências (`npm install`) caso alguma pasta não possua `node_modules` (ou se passado `--install`).
2. **Permissões SSL/Porta 443:** Verifica se o binário do Node tem permissão (`setcap`) para rodar na porta 443 e oferece para configurar automaticamente via `sudo`.
3. **Execução Simultânea:** Sobe `shellApp`, `projA` e `reverse-proxy` em paralelo.
4. **Encerramento Limpo:** Ao pressionar `Ctrl+C`, finaliza todos os processos filhos de forma limpa.
