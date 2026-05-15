// Banco de dados em memória (compatível com web e dispositivo)
let clientes = [];
let tarefas = [];
let nextClienteId = 1;
let nextTarefaId = 1;

export function initDB() {
  // dados de exemplo para visualização
  if (clientes.length === 0) {
    // Prospecção
    insertCliente({ nome: 'Ana Souza', empresa: 'Clínica Bem Estar', setor: 'Clínica / Consultório', telefone: '21999990001', email: 'ana@clinicabemestar.com', coluna: 'prospeccao', obs: 'Interessada em automação de agendamentos e lembretes de consulta.' });
    insertCliente({ nome: 'Ricardo Neves', empresa: 'PetShop Patas', setor: 'Prestador de Serviço', telefone: '21999990009', email: 'ricardo@petshoppatas.com', coluna: 'prospeccao', obs: 'Quer sistema de agendamento de banho e tosa pelo WhatsApp.' });
    insertCliente({ nome: 'Sabrina Freitas', empresa: 'Studio Glow', setor: 'Prestador de Serviço', telefone: '21999990010', email: 'sabrina@studioglow.com', coluna: 'prospeccao', obs: 'Salão de beleza, quer reduzir faltas com confirmação automática.' });

    // Diagnóstico
    insertCliente({ nome: 'Carlos Lima', empresa: 'Moda Fácil', setor: 'E-commerce', telefone: '21999990002', email: 'carlos@modafacil.com', coluna: 'diagnostico', obs: 'Quer chatbot para atendimento e recuperação de carrinho abandonado.' });
    insertCliente({ nome: 'Patrícia Mendes', empresa: 'Escola Saber Mais', setor: 'Educação / Cursos', telefone: '21999990011', email: 'patricia@sabermais.com', coluna: 'diagnostico', obs: 'Precisa automatizar matrícula e envio de materiais aos alunos.' });

    // Proposta
    insertCliente({ nome: 'Fernanda Costa', empresa: 'FC Imóveis', setor: 'Imobiliária', telefone: '21999990003', email: 'fe@fcimoveis.com', coluna: 'proposta', obs: 'Proposta enviada em 10/05. Aguardando retorno sobre o escopo.' });
    insertCliente({ nome: 'Marcos Vieira', empresa: 'AutoCar RJ', setor: 'Prestador de Serviço', telefone: '21999990012', email: 'marcos@autocarrj.com', coluna: 'proposta', obs: 'Oficina mecânica, proposta de agendamento via IA enviada.' });
    insertCliente({ nome: 'Letícia Borges', empresa: 'Nutrição & Cia', setor: 'Clínica / Consultório', telefone: '21999990013', email: 'le@nutricaoecia.com', coluna: 'proposta', obs: 'Consultório de nutrição, quer automação de retorno e plano alimentar.' });

    // Negociação
    insertCliente({ nome: 'Bruno Alves', empresa: 'Contábil RJ', setor: 'Escritório / Consultoria', telefone: '21999990004', email: 'bruno@contabilrj.com', coluna: 'negociacao', obs: 'Aguardando aprovação do sócio. Reunião marcada para semana que vem.' });
    insertCliente({ nome: 'Gustavo Pires', empresa: 'GP Construtora', setor: 'Escritório / Consultoria', telefone: '21999990014', email: 'gustavo@gpconstrutora.com', coluna: 'negociacao', obs: 'Quer painel de acompanhamento de obras para clientes. Negociando valor.' });

    // Cliente Ativo
    insertCliente({ nome: 'Juliana Matos', empresa: 'CursoTech', setor: 'Educação / Cursos', telefone: '21999990005', email: 'ju@cursotech.com', coluna: 'cliente_ativo', obs: 'Contrato assinado. Automação de captação de leads no Instagram ativa.' });
    insertCliente({ nome: 'Diego Rocha', empresa: 'Ótica Visão Clara', setor: 'E-commerce', telefone: '21999990006', email: 'diego@visaoclara.com', coluna: 'cliente_ativo', obs: 'Chatbot de atendimento rodando. Satisfeito com os resultados.' });
    insertCliente({ nome: 'Camila Torres', empresa: 'Clínica DermoVita', setor: 'Clínica / Consultório', telefone: '21999990015', email: 'camila@dermovita.com', coluna: 'cliente_ativo', obs: 'Automação de agendamentos funcionando. Upsell de novo módulo em vista.' });

    // Perdido
    insertCliente({ nome: 'Rafael Souza', empresa: 'Restaurante Sabor & Arte', setor: 'Prestador de Serviço', telefone: '21999990007', email: 'rafael@saborarte.com', coluna: 'perdido', obs: 'Optou por solução concorrente mais barata. Manter contato para futuro.' });
    insertCliente({ nome: 'Vanessa Lopes', empresa: 'Imobiliária Sol', setor: 'Imobiliária', telefone: '21999990008', email: 'vanessa@imobiliariasolrj.com', coluna: 'perdido', obs: 'Projeto pausado por corte de orçamento. Retornar contato em 3 meses.' });

    // Tarefas
    insertTarefa(1, 'Enviar proposta inicial', null);
    insertTarefa(1, 'Agendar call de apresentação', null);
    insertTarefa(2, 'Levantar fluxo de agendamento atual', null);
    insertTarefa(3, 'Entender volume de clientes por mês', null);
    insertTarefa(4, 'Agendar reunião de diagnóstico', null);
    insertTarefa(5, 'Coletar materiais do curso para automação', null);
    insertTarefa(6, 'Revisar proposta com feedback recebido', null);
    insertTarefa(7, 'Enviar contrato para assinatura', null);
    insertTarefa(9, 'Fazer follow-up com o sócio', null);
    insertTarefa(10, 'Ajustar proposta de valor', null);
    insertTarefa(11, 'Iniciar onboarding do cliente', null);
    insertTarefa(12, 'Enviar relatório mensal de resultados', null);
    insertTarefa(13, 'Apresentar proposta de novo módulo', null);
    insertTarefa(14, 'Enviar e-mail de recontato em 3 meses', null);
  }
}

// ── Clientes ──────────────────────────────────────────────────────────────────

export function getClientes() {
  return [...clientes].sort((a, b) => a.posicao - b.posicao);
}

export function getClienteById(id) {
  return clientes.find(c => c.id === id) ?? null;
}

export function insertCliente(data) {
  const id = nextClienteId++;
  const posMax = clientes
    .filter(c => c.coluna === (data.coluna ?? 'prospeccao'))
    .reduce((m, c) => Math.max(m, c.posicao), -1);
  clientes.push({
    id,
    nome: data.nome,
    empresa: data.empresa ?? '',
    setor: data.setor ?? '',
    telefone: data.telefone ?? '',
    email: data.email ?? '',
    coluna: data.coluna ?? 'prospeccao',
    posicao: posMax + 1,
    obs: data.obs ?? '',
    criado_em: new Date().toISOString(),
  });
  return id;
}

export function updateCliente(id, data) {
  clientes = clientes.map(c =>
    c.id === id
      ? { ...c, nome: data.nome, empresa: data.empresa ?? '', setor: data.setor ?? '',
          telefone: data.telefone ?? '', email: data.email ?? '', obs: data.obs ?? '' }
      : c
  );
}

export function moverCliente(id, novaColuna) {
  const posMax = clientes
    .filter(c => c.coluna === novaColuna)
    .reduce((m, c) => Math.max(m, c.posicao), -1);
  clientes = clientes.map(c =>
    c.id === id ? { ...c, coluna: novaColuna, posicao: posMax + 1 } : c
  );
}

export function reordenarColuna(ids, coluna) {
  ids.forEach((id, idx) => {
    clientes = clientes.map(c => c.id === id ? { ...c, posicao: idx } : c);
  });
}

export function deleteCliente(id) {
  clientes = clientes.filter(c => c.id !== id);
  tarefas = tarefas.filter(t => t.cliente_id !== id);
}

// ── Tarefas ───────────────────────────────────────────────────────────────────

export function getTarefasByCliente(clienteId) {
  return tarefas
    .filter(t => t.cliente_id === clienteId)
    .sort((a, b) => a.concluida - b.concluida);
}

export function getTarefasPendentes() {
  return tarefas
    .filter(t => !t.concluida)
    .map(t => {
      const c = clientes.find(c => c.id === t.cliente_id);
      return { ...t, cliente_nome: c?.nome ?? '', cliente_empresa: c?.empresa ?? '', cliente_coluna: c?.coluna ?? '' };
    })
    .sort((a, b) => a.criado_em.localeCompare(b.criado_em));
}

export function insertTarefa(clienteId, titulo, prazo) {
  const id = nextTarefaId++;
  tarefas.push({ id, cliente_id: clienteId, titulo, concluida: false, prazo: prazo ?? null, criado_em: new Date().toISOString() });
  return id;
}

export function toggleTarefa(id, concluida) {
  tarefas = tarefas.map(t => t.id === id ? { ...t, concluida } : t);
}

export function deleteTarefa(id) {
  tarefas = tarefas.filter(t => t.id !== id);
}
