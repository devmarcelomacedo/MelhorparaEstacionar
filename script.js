// Inicialização com sua Chave Pública
(function() {
    emailjs.init("upmxcGv3oCMx2eCd3"); 
})();

let vagas = JSON.parse(localStorage.getItem('vagas_estac')) || [];
let historico = JSON.parse(localStorage.getItem('hist_estac')) || [];
const TOTAL_VAGAS = 50;

const PRECOS = { "Moto": 1.50, "Carro": 2.00, "Carro Grande": 3.00 };

document.addEventListener('DOMContentLoaded', () => {
    atualizarUI();
    const agora = new Date();
    document.getElementById('hora-entrada').value = agora.getHours().toString().padStart(2, '0') + ":" + agora.getMinutes().toString().padStart(2, '0');
});

function showTab(tab) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active'));
    document.getElementById(`content-${tab}`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
}

// ENTRADA
document.getElementById('form-entrada').addEventListener('submit', function(e) {
    e.preventDefault();
    const novo = {
        id: Date.now(),
        nome: document.getElementById('nome').value,
        whatsapp: document.getElementById('whatsapp').value,
        email: document.getElementById('email').value,
        tipo: document.getElementById('tipo').value,
        cor: document.getElementById('cor').value,
        modelo: document.getElementById('modelo').value,
        placa: document.getElementById('placa').value.toUpperCase(),
        entrada: document.getElementById('hora-entrada').value,
        data: new Date().toLocaleDateString('pt-BR'),
        tsEntrada: new Date().getTime()
    };

    vagas.push(novo);
    salvar();
    enviarEmail("ENTRADA", novo);
    this.reset();
    alert("Entrada Registrada!");
    atualizarUI();
});

// SAÍDA E WHATSAPP
function realizarSaida(id) {
    const v = vagas.find(x => x.id === id);
    const agora = new Date();
    const diffMinutos = Math.floor((agora.getTime() - v.tsEntrada) / 60000);
    
    let valor = 0;
    if (diffMinutos > 15) {
        valor = Math.ceil(diffMinutos / 60) * PRECOS[v.tipo];
    }

    const saidaHora = agora.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const tempoTotal = `${Math.floor(diffMinutos/60)}h ${diffMinutos%60}min`;

    const registro = { ...v, saida: saidaHora, valor: valor, permanencia: tempoTotal };
    historico.push(registro);
    vagas = vagas.filter(x => x.id !== id);
    salvar();

    // Enviar E-mail e WhatsApp
    enviarEmail("SAÍDA", registro);
    
    const fone = v.whatsapp.replace(/\D/g, '');
    const msg = `*COMPROVANTE ESTACIONAMENTO*%0A*Placa:* ${v.placa}%0A*Entrada:* ${v.entrada}%0A*Saída:* ${saidaHora}%0A*Valor:* R$ ${valor.toFixed(2)}`;
    window.open(`https://wa.me/55${fone}?text=${msg}`, '_blank');

    atualizarUI();
}

function enviarEmail(status, d) {
    const params = {
        subject: `${status}: ${d.placa}`,
        condutor: d.nome,
        placa: d.placa,
        valor: d.valor ? `R$ ${d.valor.toFixed(2)}` : "Isento",
        permanencia: d.permanencia || "---"
    };
    // Substitua SERVICE_ID e TEMPLATE_ID pelos seus do painel EmailJS
    emailjs.send("SEU_SERVICE_ID", "SEU_TEMPLATE_ID", params);
}

function atualizarUI() {
    document.getElementById('vagas-disponiveis').textContent = TOTAL_VAGAS - vagas.length;
    document.getElementById('vagas-ocupadas').textContent = vagas.length;
    const total = historico.reduce((acc, cur) => acc + cur.valor, 0);
    document.getElementById('faturamento').textContent = `R$ ${total.toFixed(2)}`;

    const lista = document.getElementById('lista-veiculos-saida');
    lista.innerHTML = vagas.map(v => `
        <div class="veiculo-item">
            <div><strong>${v.placa}</strong> - ${v.modelo}<br><small>${v.nome} | ${v.entrada}</small></div>
            <button class="btn-confirmar" style="width:auto; padding:8px 15px" onclick="realizarSaida(${v.id})">Finalizar</button>
        </div>
    `).join('') || "Pátio vazio.";

    const tbody = document.querySelector('#tabela-historico tbody');
    tbody.innerHTML = historico.map(h => `<tr><td>${h.data}</td><td>${h.placa}</td><td>${h.entrada}</td><td>${h.saida}</td><td>R$ ${h.valor.toFixed(2)}</td></tr>`).join('');
}

function salvar() {
    localStorage.setItem('vagas_estac', JSON.stringify(vagas));
    localStorage.setItem('hist_estac', JSON.stringify(historico));
}