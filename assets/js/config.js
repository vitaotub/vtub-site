/* =====================================================================
   CONFIGURAÇÕES DO SITE — edite aqui (é o único lugar que você precisa
   mexer para trocar links e redes sociais).
   ===================================================================== */
window.VT = {
  nome: "Vitãotub",
  autor: "Victor Lopes",
  frase: "Tecnologia, segurança digital e games — explicados de verdade.",
  site: "https://www.vitaotub.com",

  /* Canal do YouTube */
  canalId: "UCUNyU0HewM1JQVVKMAEAfyQ",
  canalUrl: "https://www.youtube.com/channel/UCUNyU0HewM1JQVVKMAEAfyQ",

  /* Vídeo de apresentação (topo da página inicial). Cole só o ID do vídeo
     (o que vem depois de "v=" no link do YouTube). */
  apresentacaoId: "AiokHrfAg0w",

  /* O que os botões "copiar link" e "compartilhar" dos produtos enviam:
       "site"  → link do produto na SUA página (a pessoa vê o anúncio no seu site)
       "loja"  → link direto de afiliado da loja                                   */
  compartilharProduto: "site",

  /* Redes sociais — aparecem na landing page e na página /bio.html.
     c1 e c2 são as cores do degradê de cada rede. */
  redes: [
    {
      id: "youtube", icone: "youtube", nome: "YouTube", handle: "@vitaotub",
      desc: "Vídeos e lives sobre tecnologia, segurança digital e games. O canal principal!",
      url: "https://www.youtube.com/channel/UCUNyU0HewM1JQVVKMAEAfyQ?sub_confirmation=1",
      cta: "Inscrever-se", c1: "#ff0033", c2: "#ff5a36", en: { desc: "Videos and lives about technology, digital security and games. The main channel!", cta: "Subscribe" }
    },
    {
      id: "instagram", icone: "instagram", nome: "Instagram", handle: "@vitaotub",
      desc: "Bastidores, novidades e avisos de vídeos novos.",
      url: "https://www.instagram.com/vitaotub",
      cta: "Seguir", c1: "#f58529", c2: "#dd2a7b", en: { desc: "Behind the scenes, news and new-video alerts.", cta: "Follow" }
    },
    {
      id: "tiktok", icone: "tiktok", nome: "TikTok", handle: "@vitaotub",
      desc: "Vídeos curtos e dicas rápidas.",
      url: "https://www.tiktok.com/@vitaotub",
      cta: "Seguir", c1: "#25f4ee", c2: "#fe2c55", en: { desc: "Short videos and quick tips.", cta: "Follow" }
    },
    {
      id: "twitch", icone: "twitch", nome: "Twitch", handle: "twitch.tv/vitaotub",
      desc: "Lives e gameplays ao vivo.",
      url: "https://www.twitch.tv/vitaotub",
      cta: "Assistir", c1: "#9146ff", c2: "#6d28d9", en: { desc: "Live streams and gameplay.", cta: "Watch" }
    },
    {
      id: "telegram", icone: "telegram", nome: "Telegram", handle: "Grupo do canal",
      desc: "Converse com a comunidade e receba avisos em primeira mão.",
      url: "https://t.me/+6dT_v5m0lnQzNDAx",
      cta: "Entrar no grupo", c1: "#2aabee", c2: "#1d7fd1", en: { desc: "Chat with the community and get news first.", cta: "Join the group", handle: "Channel group" }, home: false
    },
    {
      id: "github", icone: "github", nome: "GitHub", handle: "@vitaotub",
      desc: "Repositórios e projetos de código aberto.",
      url: "https://github.com/vitaotub",
      cta: "Ver projetos", c1: "#8b949e", c2: "#484f58", en: { desc: "Repositories and open-source projects.", cta: "View projects" }, home: false
    }
  ]
};

/* Link que abre a live do canal que estiver no ar (ou o último vídeo ao vivo). */
window.VT.liveUrl = window.VT.canalUrl + "/live";
