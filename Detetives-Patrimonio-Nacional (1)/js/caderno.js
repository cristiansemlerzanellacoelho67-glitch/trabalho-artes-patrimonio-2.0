// O caderno só revela a identidade de bens já estudados.
function abrirCaderno() {
  const caderno = document.querySelector('#caderno');
  const fichas = caderno.querySelector('.fichas');
  const campo = caderno.querySelector('input');
  const filtro = caderno.querySelector('select');
  const estudados = new Set(profile.seen);
  const liberados = new Set(available().map(s => s.id));
  profile.favoritos ??= [];
  profile.anotacoes ??= {};
  let aba = 'estudados';
  let pagina = 0;
  const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function listar() {
    const busca = normalizar(campo.value.trim());
    const lista = sites.filter(s => {
      const visto = estudados.has(s.id);
      if (aba === 'estudados' && !visto) return false;
      if (aba === 'favoritos' && !profile.favoritos.includes(s.id)) return false;
      if (filtro.value && filtro.value !== s.region) return false;
      return !busca || (visto && normalizar([s.name,s.place,s.period,s.cat,profile.anotacoes[s.id] || ''].join(' ')).includes(busca));
    });
    pagina = Math.max(0, Math.min(pagina, Math.ceil(lista.length / 6) - 1));
    caderno.querySelector('.quantidade').textContent = lista.length + (lista.length === 1 ? ' ficha' : ' fichas');
    fichas.innerHTML = '';
    if (!lista.length) {
      const vazio = document.createElement('p');
      vazio.className = 'caderno-vazio';
      vazio.textContent = busca || filtro.value ? 'Nenhuma ficha encontrada. Experimente outra busca ou região.' : aba === 'favoritos' ? 'Marque a estrela de uma ficha estudada para encontrá-la aqui.' : 'Conclua um caso para revelar sua fotografia e abrir a primeira ficha. Em “Todo o acervo” você pode acompanhar os desbloqueios.';
      fichas.append(vazio);
    }
    for (const s of lista.slice(pagina * 6, pagina * 6 + 6)) {
      const card = document.createElement('article');
      card.className = 'ficha';
      const numero = numeral(sites.indexOf(s) + 1);
      if (!estudados.has(s.id)) {
        card.classList.add('lacrada');
        card.innerHTML = '<small>Dossiê '+ numero +' · '+s.region+'</small><h3>Identidade lacrada</h3><p>'+(liberados.has(s.id) ? 'Disponível para investigar' : 'Libera com '+limits[sites.indexOf(s)<22?1:sites.indexOf(s)<32?2:3]+' XP')+'</p>';
      } else {
        const favorito = profile.favoritos.includes(s.id);
        card.innerHTML = '<img loading="lazy" src="'+s.img+'" alt="'+s.name+'"><div class="ficha-corpo"><small>'+s.region+' · Dossiê '+numero+'</small><h3>'+s.name+'</h3><p>'+s.place+'</p><div class="actions"><button class="ler">Ler ficha</button><button class="estrela" aria-label="Favoritar '+s.name+'" aria-pressed="'+favorito+'">'+(favorito?'★ Favorito':'☆ Favoritar')+'</button></div></div>';
        card.querySelector('.estrela').onclick = () => {
          profile.favoritos = favorito ? profile.favoritos.filter(id => id !== s.id) : [...profile.favoritos,s.id];
          save(); listar();
          (fichas.querySelector('[data-foco="'+s.id+'"]') || caderno.querySelector('[aria-pressed="true"]')).focus();
        };
        card.querySelector('.estrela').dataset.foco = s.id;
        card.querySelector('.ler').onclick = () => {
          const dialog = caderno.querySelector('dialog');
          dialog.querySelector('h2').textContent = s.name;
          dialog.querySelector('.leitura').innerHTML = '<img src="'+s.img+'" alt="'+s.name+'">'+facts(s)+'<h3>Pistas de investigação</h3><ul>'+hints(s,2).map(p=>'<li>'+p+'</li>').join('')+'</ul>';
          const notas = dialog.querySelector('textarea');
          notas.value = profile.anotacoes[s.id] || '';
          notas.oninput = () => {profile.anotacoes[s.id] = notas.value; save()};
          dialog.showModal();
        };
      }
      fichas.append(card);
    }
    const nav = caderno.querySelector('.paginas');
    nav.hidden = lista.length <= 6;
    nav.querySelector('span').textContent = (pagina+1)+' de '+Math.ceil(lista.length/6);
    nav.firstElementChild.disabled = pagina === 0;
    nav.lastElementChild.disabled = (pagina+1)*6 >= lista.length;
  }
  const dialog = caderno.querySelector('dialog');
  dialog.querySelector('button').onclick = () => dialog.close();
  for(const botao of caderno.querySelectorAll('[data-aba]')) botao.onclick = () => {
    aba = botao.dataset.aba; pagina = 0;
    caderno.querySelectorAll('[data-aba]').forEach(b => b.setAttribute('aria-pressed', b === botao));
    listar();
  };
  campo.oninput = filtro.onchange = () => {pagina=0;listar()};
  caderno.querySelector('.anterior').onclick = () => {pagina--;listar()};
  caderno.querySelector('.proxima').onclick = () => {pagina++;listar()};
  listar();
}
