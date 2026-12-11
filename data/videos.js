/* =====================================================================
   VÍDEOS DO SITE ("Meus Vídeos" e "Último vídeo" da /bio)

   MODO AUTOMÁTICO (padrão): deixe as listas "maisVistos" e "recentes"
   vazias (como estão). O site pergunta ao YouTube, a cada visita, quais
   são os vídeos mais recentes e os mais populares do canal — só vídeos,
   sem lives e sem shorts. Não precisa de chave de API.
   Se o YouTube não responder, aparece a lista "reserva" mais abaixo.

   MODO MANUAL (opcional): preencha uma das listas e ela passa a valer no
   lugar do automático. Cole o link do vídeo entre aspas, uma linha por
   vídeo (termine cada linha com vírgula). Dica: " | Título" depois do link
   mostra o título na hora:
        "https://youtu.be/XXXXXXXXXXX | Título do vídeo",
   • recentes: o mais novo PRIMEIRO (o 1º também é o "Último vídeo" da /bio).
   • maisVistos: na ordem do ranking (o 1º vira #1). Até 6 vídeos.
   O painel.html (aba "Vídeos") monta as listas prontas para colar.
   ===================================================================== */
window.VT_VIDEOS = {
  maisVistos: [],
  recentes: [],

  /* RESERVA — só aparece se o YouTube não responder no modo automático. */
  reserva: {
    maisVistos: [
      "https://youtu.be/iKEAqlp8rUg | Como funciona a ATIVAÇÃO PERMANENTE do OFFICE",
      "https://youtu.be/BbQccfi-1D8 | GUIA COMPLETO WINDOWS SERVER 2022: instalação e configuração AD, DNS e DHCP",
      "https://youtu.be/Q586fhYvQ60 | Converta Windows 11/10 Home em PRO Sem Formatar",
      "https://youtu.be/tPizrBj0mlg | O ZORIN OS pode substituir o Windows?",
      "https://youtu.be/t8aOFh_DLC0 | Ranking dos melhores antivírus testados em 2025",
      "https://youtu.be/Qg4Y24zR-M0 | Guia Completo: VirtualBox"
    ],
    recentes: [
      "https://youtu.be/RAPQk6XDtzw | Lançado Comodo Internet Security 2027: Novidades e Testes",
      "https://youtu.be/FqzW9Jy4yb0 | Como compartilhar mais RAM para Vídeo Integrado AMD (APUs) em 2026",
      "https://youtu.be/jasCgxESa7s | Como transformar seu Celular Android em Webcam em 2026 com Software de Código Livre",
      "https://youtu.be/DEIh6x2MxXE | Como Clonar SSD/HD pela Rede com CloneZilla (Tutorial 07/2026)",
      "https://youtu.be/ra9iC5dJUQ8 | Como Ativar o NOME DE USUÁRIO (@) no WhatsApp (Tutorial Completo)",
      "https://youtu.be/pKKrPvfEF4U | Como Criar e Acessar seu NETFLIX CASEIRO GRÁTIS de Qualquer Lugar com Jellyfin + Tailscale"
    ]
  }
};
