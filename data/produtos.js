/* =====================================================================
   PRODUTOS / LINKS PATROCINADOS E DE AFILIADO
   ---------------------------------------------------------------------
   O JEITO MAIS FÁCIL: abra  painel.html  (no seu site ou no computador),
   preencha o formulário, copie o bloco gerado e cole aqui, logo abaixo de
   "itens: [".  Pronto!

   O JEITO MANUAL: copie um bloco { ... } da lista, cole no topo e edite.
   Para REMOVER: apague o bloco { ... } do produto (e a vírgula).

   CAMPOS (só nome e link são obrigatórios)
     nome          título do produto
     link          seu link de afiliado/patrocinado
     descricao     texto curto
     preco         número com ponto: 199.9   (ou null para "ver preço na loja")
     precoOriginal preço "de" — opcional; o site calcula o desconto
     cupom         código de cupom — opcional
     imagem        endereço da foto (https://...) OU "img/produtos/arquivo.jpg"
     categoria     qualquer texto (os filtros se criam sozinhos)
     destaque      true = aparece primeiro e na página inicial
     en            opcional: tradução em inglês  en: { nome: "...", descricao: "...", categoria: "..." }
     loja          opcional: o site DESCOBRE a loja pelo link. Só preencha
                   se quiser forçar (use uma das chaves de "lojas" abaixo).
     manual        true = DADOS MANUAIS: o site usa só foto, preço e descrição que
                   você digitou aqui e NÃO usa o que foi capturado da loja.

   CAPTURA AUTOMÁTICA (foto, preço e descrição a partir do link)
     Todo dia (e a cada alteração deste arquivo) o GitHub Actions lê a página de
     cada produto e grava data/produtos-auto.js. O site então usa:
       - foto, preço e descrição capturados (se a captura funcionou);
       - o que você digitou aqui, como reserva, quando a captura falhou;
       - o nome que você digitou (sempre).
     Se a loja bloquear a leitura (comum na Amazon, Shopee e Mercado Livre),
     o produto mantém o último dado capturado ou o que você digitou.
     >>> Produto que a loja bloqueia ou cujo preço vem errado: coloque  manual: true
         e preencha preco, imagem e descricao à mão.
     Para rodar na hora: aba Actions > "Capturar dados dos produtos" > Run workflow.
   Itens com  exemplo: true  mostram a faixa "EXEMPLO" — apague-os depois.
   ===================================================================== */
window.VT_PRODUTOS = {

  /* LOJAS — o logo é o ícone oficial do site da loja, carregado automaticamente
     pelo endereço (dominios[0]). Para usar um arquivo seu: logo: "img/lojas/shopee.png".
     Para uma loja nova basta usar o link do produto: o site monta nome e logo sozinho,
     mas você pode cadastrá-la aqui para escolher nome e cor. */
  lojas: {
    mercadolivre: { nome: "Mercado Livre", sigla: "ML", cor: "#ffe600", texto: "#2d3277", dominios: ["mercadolivre.com.br", "mercadolivre.com", "meli.la"] },
    shopee:       { nome: "Shopee",        sigla: "S",  cor: "#ee4d2d", texto: "#ffffff", dominios: ["shopee.com.br", "shp.ee"] },
    amazon:       { nome: "Amazon",        sigla: "a",  cor: "#232f3e", texto: "#ff9900", dominios: ["amazon.com.br", "amazon.com", "amzn.to", "amzn.com"] },
    aliexpress:   { nome: "AliExpress",    sigla: "AE", cor: "#e62e04", texto: "#ffffff", dominios: ["aliexpress.com", "s.click.aliexpress.com", "a.aliexpress.com"] },
    magalu:       { nome: "Magalu",        sigla: "M",  cor: "#0086ff", texto: "#ffffff", dominios: ["magazineluiza.com.br", "magalu.com", "magazinevoce.com.br", "divulgador.magalu.com"] },
    kabum:        { nome: "KaBuM!",        sigla: "K",  cor: "#ff6500", texto: "#ffffff", dominios: ["kabum.com.br"] },
    pichau:       { nome: "Pichau",        sigla: "P",  cor: "#e30613", texto: "#ffffff", dominios: ["pichau.com.br"] },
    terabyte:     { nome: "Terabyte",      sigla: "T",  cor: "#ff6a00", texto: "#ffffff", dominios: ["terabyteshop.com.br"] },
    americanas:   { nome: "Americanas",    sigla: "A",  cor: "#e60014", texto: "#ffffff", dominios: ["americanas.com.br"] },
    casasbahia:   { nome: "Casas Bahia",   sigla: "CB", cor: "#0a3d91", texto: "#ffffff", dominios: ["casasbahia.com.br"] },
    temu:         { nome: "Temu",          sigla: "T",  cor: "#fb7701", texto: "#ffffff", dominios: ["temu.com"] }
  },

  itens: [
    {
      id: "exemplo-mouse-gamer", en: { nome: "Wireless Gaming Mouse 25,000 DPI", descricao: "High-precision sensor, long battery life and up to 6 programmable buttons. Great for gaming and work.", categoria: "Peripherals" }, exemplo: true, destaque: true,
      nome: "Mouse Gamer sem fio 25.000 DPI",
      descricao: "Sensor de alta precisão, bateria de longa duração e até 6 botões programáveis. Ótimo para jogar e trabalhar.",
      imagem: "", categoria: "Periféricos", preco: 189.9, precoOriginal: 259.9, cupom: "",
      link: "https://www.mercadolivre.com.br/"
    },
    {
      id: "exemplo-ssd-nvme-1tb", en: { nome: "1 TB NVMe SSD (reads up to 3,500 MB/s)", descricao: "Makes your PC much faster: boots in seconds and games load far quicker than on an HDD.", categoria: "Hardware" }, exemplo: true, destaque: true,
      nome: "SSD NVMe 1 TB (leitura até 3.500 MB/s)",
      descricao: "Deixa o PC muito mais rápido: boot em segundos e jogos carregando bem mais rápido que num HD.",
      imagem: "", categoria: "Hardware", preco: 429.0, precoOriginal: null, cupom: "VITAOTUB5",
      link: "https://www.kabum.com.br/"
    },
    {
      id: "exemplo-headset", en: { nome: "7.1 Gaming Headset with detachable mic", descricao: "Virtual surround sound, soft ear cushions and a noise-cancelling mic. Built for streams and long matches.", categoria: "Peripherals" }, exemplo: true, destaque: true,
      nome: "Headset Gamer 7.1 com microfone removível",
      descricao: "Som surround virtual, almofadas macias e microfone com cancelamento de ruído. Para lives e partidas longas.",
      imagem: "", categoria: "Periféricos", preco: 139.9, precoOriginal: 199.9, cupom: "",
      link: "https://shopee.com.br/"
    },
    {
      id: "exemplo-camera-wifi", en: { nome: "2K Wi-Fi security camera with night vision", descricao: "Monitor your home from your phone, with motion detection and two-way audio.", categoria: "Smart home" }, exemplo: true,
      nome: "Câmera de segurança Wi-Fi 2K com visão noturna",
      descricao: "Monitore a casa pelo celular, com detecção de movimento e áudio nos dois sentidos.",
      imagem: "", categoria: "Casa conectada", preco: 159.0, precoOriginal: null, cupom: "",
      link: "https://www.amazon.com.br/"
    },
    {
      id: "exemplo-controle", en: { nome: "Wireless controller for PC and phone", descricao: "Bluetooth, vibration and a rechargeable battery. Works on PC, Android, Switch and more.", categoria: "Games" }, exemplo: true,
      nome: "Controle sem fio compatível com PC e celular",
      descricao: "Bluetooth, vibração e bateria recarregável. Funciona em PC, Android, Switch e muito mais.",
      imagem: "", categoria: "Games", preco: 119.9, precoOriginal: null, cupom: "",
      link: "https://pt.aliexpress.com/"
    },
    {
      id: "exemplo-teclado", en: { nome: "Compact 75% mechanical keyboard with RGB lighting", descricao: "Hot-swappable switches, wired or Bluetooth connection and a sturdy build. Typing and gaming in one keyboard.", categoria: "Peripherals" }, exemplo: true,
      nome: "Teclado mecânico compacto 75% com iluminação RGB",
      descricao: "Switches intercambiáveis, conexão por cabo ou Bluetooth e estrutura firme. Digitação e jogos num só teclado.",
      imagem: "", categoria: "Periféricos", preco: 249.9, precoOriginal: 329.9, cupom: "",
      link: "https://www.pichau.com.br/"
    }
  ]
};
