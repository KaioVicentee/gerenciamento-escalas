/*
=================================================
ESCALAS MENSAIS - ORGANIZADAS POR ATUAÇÃO
=================================================
*/

let escalasMock = [];
let escalaAtual = null;

let eventosEscala = [];
let portasEscala = [];
let porteirosEscala = [];

let mesEscalaAtual = null;

let escalasEditando = {};
let escalasPendentes = new Set();

let carregandoEscalas = false;
let salvandoEscalas = false;
let confirmacaoEscalaAberta = false;


/*
=================================================
CONFIGURAÇÃO DOS GRUPOS
=================================================
*/

const GRUPOS_ESCALA = [
    {
        id: "porta_irmao",
        nome: "Porteiros - Irmãos",
        tipo: "irmao",
        categoria: "porta"
    },
    {
        id: "porta_irma",
        nome: "Aux. da Porta - Irmãs",
        tipo: "irma",
        categoria: "porta"
    },
    {
        id: "sanitario_irmao",
        nome: "Sanitários - Irmãos",
        tipo: "irmao",
        categoria: "sanitario"
    },
    {
        id: "sanitario_irma",
        nome: "Sanitários - Irmãs",
        tipo: "irma",
        categoria: "sanitario"
    }
];


/*
=================================================
UTILITÁRIOS
=================================================
*/

function escaparHtmlEscala(valor) {
    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function ativoEscala(valor) {
    return valor === true ||
        String(valor).toLowerCase() === "true";
}

function formatarDataEscala(data) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data || "")) {
        return String(data || "");
    }

    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

function normalizarTextoEscala(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function encontrarPorteiroEscala(id) {
    return porteirosEscala.find(
        p => String(p.id) === String(id)
    );
}

function encontrarPortaEscala(id) {
    return portasEscala.find(
        p => String(p.id) === String(id)
    );
}

function encontrarEventoEscala(id) {
    return eventosEscala.find(
        e => String(e.id) === String(id)
    );
}

function normalizarListaEscala(valor) {
    if (Array.isArray(valor)) return valor;

    if (!valor) return [];

    try {
        const resultado = JSON.parse(String(valor));
        return Array.isArray(resultado) ? resultado : [];
    } catch {
        return [];
    }
}


/*
=================================================
CLASSIFICAR PORTAS
=================================================
*/

function categoriaPortaEscala(porta) {
    const nome = normalizarTextoEscala(porta.nome);

    if (nome.includes("sanit")) {
        return "sanitario";
    }

    return "porta";
}

function grupoDaPortaEscala(porta) {
    const permitido = String(
        porta.permitido ?? porta.lado ?? ""
    ).trim().toLowerCase();

    const categoria = categoriaPortaEscala(porta);

    return GRUPOS_ESCALA.find(
        grupo =>
            grupo.tipo === permitido &&
            grupo.categoria === categoria
    ) || null;
}

function obterLocalExigidoEscala(evento, categoria) {
    const rjm = String(evento.tipo).toLowerCase() === "rjm";

    if (categoria === "sanitario") {
        return rjm ? "sanitario_rjm" : "sanitario";
    }

    return rjm ? "porta_rjm" : "porta";
}


/*
=================================================
FILTRAR PORTEIROS POR ATUAÇÃO
=================================================
*/

function obterPorteirosPorAtuacaoEscala(evento, grupo) {
    const localExigido = obterLocalExigidoEscala(
        evento,
        grupo.categoria
    );

    return porteirosEscala
        .filter(p => {
            if (!ativoEscala(p.ativo)) return false;

            if (p.irmao_irma !== grupo.tipo) {
                return false;
            }

            const locais = normalizarListaEscala(
                p.local_atuacao
            );

            return locais.includes(localExigido);
        })
        .sort((a, b) =>
            String(a.nome || "").localeCompare(
                String(b.nome || ""),
                "pt-BR",
                { sensitivity: "base" }
            )
        );
}


/*
=================================================
PÁGINA DE ESCALAS
=================================================
*/

function escalasPage() {
    return `
        <div class="page">

            <div class="d-flex justify-content-between
                        align-items-center flex-wrap gap-3 mb-4">

                <div>
                    <h3 class="mb-1">Escalas</h3>

                    <p class="text-muted mb-0">
                        Escala mensal organizada por local de atuação
                    </p>
                </div>

                <button
                    type="button"
                    class="btn btn-danger"
                     onclick="navigate('exportarPdf')">

                    <i class="bi bi-file-earmark-pdf me-1"></i>
                    Gerar PDF
                </button>
            </div>

            <div class="card-custom mb-4">
                <div class="row g-3">

                    <div class="col-md-4">
                        <label for="mesEscala" class="form-label">
                            Mês
                        </label>

                        <input
                            type="month"
                            id="mesEscala"
                            class="form-control"
                            onchange="carregarEscalaMensal()">
                    </div>

                    <div class="col-md-8">
                        <label
                            for="filtroTipoEscala"
                            class="form-label">

                            Evento
                        </label>

                        <select
                            id="filtroTipoEscala"
                            class="form-select"
                            onchange="renderEscalaMensal()">

                            <option value="todos">
                                Todos os eventos
                            </option>
                        </select>
                    </div>

                </div>
            </div>

            <div class="d-flex justify-content-between
                        align-items-center flex-wrap gap-2 mb-4">

                <button
                    type="button"
                    class="btn btn-primary"
                    id="btnNovaEscalaMensal"
                    onclick="novaEscalaMensal()">

                    <i class="bi bi-plus-circle me-1"></i>
                    Nova Escala Mensal
                </button>

                <button
                    type="button"
                    class="btn btn-success"
                    id="btnSalvarEscala"
                    onclick="salvarEscalaMensal()"
                    disabled>

                    <i class="bi bi-check-lg me-1"></i>
                    Salvar Alterações
                </button>

            </div>

            <div id="resumoEscalaMensal"></div>

            <div class="card-custom mb-4">

                <h5 class="mb-3">
                    <i class="bi bi-people me-2"></i>
                    Participações dos Porteiros
                </h5>

                <div class="row g-3 mb-3">

                    <div class="col-md-4">
                        <label
                            for="filtroNomeParticipacao"
                            class="form-label">

                            Buscar Porteiro
                        </label>

                        <input
                            type="search"
                            id="filtroNomeParticipacao"
                            class="form-control"
                            placeholder="Digite o nome..."
                            oninput="atualizarContadorParticipacoesEscala()">
                    </div>

                    <div class="col-md-4">
                        <label
                            for="filtroTipoParticipacao"
                            class="form-label">

                            Irmão / Irmã
                        </label>

                        <select
                            id="filtroTipoParticipacao"
                            class="form-select"
                            onchange="atualizarContadorParticipacoesEscala()">

                            <option value="todos">Todos</option>
                            <option value="irmao">Irmãos</option>
                            <option value="irma">Irmãs</option>
                        </select>
                    </div>

                    <div class="col-md-4">
                        <label
                            for="filtroLocalParticipacao"
                            class="form-label">

                            Local de Atuação
                        </label>

                        <select
                            id="filtroLocalParticipacao"
                            class="form-select"
                            onchange="atualizarContadorParticipacoesEscala()">

                            <option value="todos">Todos</option>
                            <option value="porta">Porta</option>
                            <option value="sanitario">Sanitário</option>
                            <option value="porta_rjm">Porta RJM</option>
                            <option value="sanitario_rjm">Sanitário RJM</option>
                        </select>
                    </div>

                </div>

                <div id="contadorParticipacoesEscala">
                    <p class="text-muted">
                        Carregando participações...
                    </p>
                </div>

            </div>

            <div id="escalas-container"></div>

        </div>
    `;
}


/*
=================================================
INICIALIZAR
=================================================
*/

async function initEscalas() {
    const campoMes = document.getElementById("mesEscala");

    if (!campoMes) return;

    const hoje = new Date();

    const mesAtual = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0")
    ].join("-");

    campoMes.value = mesEscalaAtual || mesAtual;

    await carregarEscalaMensal();
}


/*
=================================================
CARREGAR ESCALA MENSAL
=================================================
*/

async function carregarEscalaMensal() {
    const campoMes = document.getElementById("mesEscala");
    const container = document.getElementById("escalas-container");
    const filtro = document.getElementById("filtroTipoEscala");
    const botao = document.getElementById("btnSalvarEscala");

    if (!campoMes || !container || !filtro || !botao) {
        return;
    }

    if (
        carregandoEscalas ||
        salvandoEscalas ||
        confirmacaoEscalaAberta
    ) return;

    if (escalasPendentes.size > 0) {
        const continuar = confirm(
            "Existem alterações não salvas. Deseja descartá-las?"
        );

        if (!continuar) {
            campoMes.value = mesEscalaAtual;
            return;
        }
    }

    const mes = campoMes.value;

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
        mostrarToast("Selecione um mês válido.", "warning");
        return;
    }

    carregandoEscalas = true;
    botao.disabled = true;
    filtro.disabled = true;

    container.innerHTML = `
        <div class="text-center p-4" role="status">
            <span class="spinner-border spinner-border-sm me-2"
                  aria-hidden="true"></span>
            Carregando escalas...
        </div>
    `;

    try {
        const [agenda, portas, porteiros] = await Promise.all([
            carregarAgendaSheets(mes),
            carregarPortasSheets(),
            carregarPorteirosSheets()
        ]);

        const dadosAgenda = agenda?.resultado ?? agenda;

        if (
            !Array.isArray(dadosAgenda?.eventos) ||
            !Array.isArray(portas) ||
            !Array.isArray(porteiros)
        ) {
            throw new Error("Dados recebidos em formato inválido.");
        }

        const eventos = dadosAgenda.eventos
            .filter(evento =>
                evento.ativo === undefined ||
                ativoEscala(evento.ativo)
            )
            .sort((a, b) =>
                String(a.data).localeCompare(String(b.data)) ||
                String(a.horario).localeCompare(String(b.horario)) ||
                Number(a.id) - Number(b.id)
            );

        const escalas = [];

        for (let i = 0; i < eventos.length; i += 5) {
            const lote = eventos.slice(i, i + 5);

            const respostas = await Promise.all(
                lote.map(evento =>
                    carregarEscalaSheets(evento.id)
                )
            );

            respostas.forEach((resposta, indice) => {
                const dados = resposta?.resultado ?? resposta;

                if (!dados || dados.success !== true) {
                    throw new Error(
                        "Erro ao consultar escala do evento " +
                        lote[indice].id
                    );
                }

                if (dados.escala) {
                    escalas.push(dados.escala);
                }
            });
        }

        mesEscalaAtual = mes;
        eventosEscala = eventos;
        portasEscala = portas;
        porteirosEscala = porteiros;
        escalasMock = escalas;

        escalasEditando = {};
        escalasPendentes.clear();

        eventosEscala.forEach(evento => {
            const existente = escalasMock.find(
                escala =>
                    String(escala.eventoId) === String(evento.id)
            );

            if (existente) {
                escalasEditando[evento.id] = JSON.parse(
                    JSON.stringify(existente)
                );
            }
        });

        atualizarFiltroEventosEscala();
        renderEscalaMensal();

    } catch (erro) {
        console.error("ERRO AO CARREGAR ESCALAS:", erro);

        container.innerHTML = "";

        mostrarToast(
            erro.message || "Erro ao carregar escalas.",
            "danger"
        );

    } finally {
        carregandoEscalas = false;
        filtro.disabled = false;
        atualizarBotaoSalvarEscala();
    }
}


/*
=================================================
CRIAR NOVA ESCALA
=================================================
*/

function novaEscalaMensal() {
    if (
        carregandoEscalas ||
        salvandoEscalas ||
        confirmacaoEscalaAberta
    ) return;

    if (!eventosEscala.length) {
        mostrarToast(
            "Gere primeiro a Agenda Mensal.",
            "warning"
        );
        return;
    }

    const filtro = document.getElementById(
        "filtroTipoEscala"
    )?.value || "todos";

    const eventos = eventosEscala.filter(
        evento =>
            filtro === "todos" ||
            String(evento.tipo) === filtro
    );

    const portasAtivas = portasEscala.filter(
        porta => ativoEscala(porta.ativo)
    );

    if (!portasAtivas.length) {
        mostrarToast(
            "Nenhuma porta ativa encontrada.",
            "warning"
        );
        return;
    }

    const novos = eventos.filter(
        evento => !escalasEditando[evento.id]
    );

    if (!novos.length) {
        mostrarToast(
            "Os eventos selecionados já possuem escala.",
            "primary"
        );
        return;
    }

    novos.forEach(evento => {
        escalasEditando[evento.id] = {
            eventoId: Number(evento.id),

            portas: portasAtivas.map(porta => ({
                portaId: Number(porta.id),
                porteiros: []
            }))
        };

        escalasPendentes.add(String(evento.id));
    });

    renderEscalaMensal();

    mostrarToast(
        "Nova escala preparada. Preencha os porteiros e salve.",
        "success"
    );
}


/*
=================================================
BOTÃO SALVAR
=================================================
*/

function atualizarBotaoSalvarEscala() {
    const botao = document.getElementById(
        "btnSalvarEscala"
    );

    if (!botao) return;

    botao.disabled =
        carregandoEscalas ||
        salvandoEscalas ||
        confirmacaoEscalaAberta ||
        escalasPendentes.size === 0;
}


/*
=================================================
STATUS DOS GRUPOS
=================================================
*/

function idsCompactadosEscala(porta) {
    return (porta?.porteiros || [])
        .filter(id =>
            id !== null &&
            id !== undefined &&
            id !== ""
        )
        .map(Number);
}

function obterPortasGrupoEscala(escala, grupo) {
    return (escala?.portas || []).filter(item => {
        const porta = encontrarPortaEscala(item.portaId);

        if (!porta) return false;

        return grupoDaPortaEscala(porta)?.id === grupo.id;
    });
}

function estadoGrupoEscala(eventoId, grupo) {
    const editada = escalasEditando[eventoId];

    const salva = escalasMock.find(
        item => String(item.eventoId) === String(eventoId)
    );

    if (!editada && !salva) return "sem_escala";

    const portasEditadas = obterPortasGrupoEscala(
        editada,
        grupo
    );

    const portasSalvas = obterPortasGrupoEscala(
        salva,
        grupo
    );

    if (!salva && editada) return "pendente";

    if (!editada && salva) return "salvo";

    const assinatura = portas => JSON.stringify(
        portas
            .map(porta => ({
                portaId: Number(porta.portaId),
                porteiros: idsCompactadosEscala(porta)
            }))
            .sort((a, b) => a.portaId - b.portaId)
    );

    return assinatura(portasEditadas) === assinatura(portasSalvas)
        ? "salvo"
        : "pendente";
}

function badgeEstadoGrupoEscala(estado) {
    if (estado === "pendente") {
        return '<span class="badge bg-warning text-dark">Pendente</span>';
    }

    if (estado === "salvo") {
        return '<span class="badge bg-success">Salvo</span>';
    }

    return '<span class="badge bg-secondary">Sem escala</span>';
}


/*
=================================================
RENDERIZAR ESCALA MENSAL
=================================================
*/

function renderEscalaMensal() {
    const container = document.getElementById(
        "escalas-container"
    );

    const resumo = document.getElementById(
        "resumoEscalaMensal"
    );

    if (!container || !resumo) return;

    // Preserva os grupos abertos após atualizar a tela.
    const abertos = new Set(
        [...container.querySelectorAll(".collapse.show")]
            .map(elemento => elemento.id)
    );

    const filtro = document.getElementById(
        "filtroTipoEscala"
    )?.value || "todos";

    const eventosFiltrados = eventosEscala.filter(
        evento =>
            filtro === "todos" ||
            String(evento.tipo) === filtro
    );

    const salvas = eventosFiltrados.filter(
        evento => escalasMock.some(
            escala =>
                String(escala.eventoId) === String(evento.id)
        )
    ).length;

    const pendentes = eventosFiltrados.filter(
        evento => escalasPendentes.has(String(evento.id))
    ).length;

    resumo.innerHTML = `
        <div class="card-custom mb-4">
            <div class="row text-center g-3">

                <div class="col-4">
                    <h4>${eventosFiltrados.length}</h4>
                    <small class="text-muted">Eventos</small>
                </div>

                <div class="col-4">
                    <h4>${salvas}</h4>
                    <small class="text-muted">Salvos</small>
                </div>

                <div class="col-4">
                    <h4>${pendentes}</h4>
                    <small class="text-muted">Pendentes</small>
                </div>

            </div>
        </div>
    `;

    if (!eventosFiltrados.length) {
        container.innerHTML = `
            <div class="alert alert-info">
                Nenhum evento encontrado para o filtro selecionado.
            </div>
        `;

        atualizarContadorParticipacoesEscala();
        atualizarBotaoSalvarEscala();
        return;
    }

    const gruposData = {};

    eventosFiltrados.forEach(evento => {
        if (!gruposData[evento.data]) {
            gruposData[evento.data] = [];
        }

        gruposData[evento.data].push(evento);
    });

    container.innerHTML = Object.entries(gruposData)
        .map(([data, lista]) => `
            <section class="mb-4">

                <h5 class="mb-3">
                    <i class="bi bi-calendar-event me-2"></i>
                    ${escaparHtmlEscala(formatarDataEscala(data))}
                </h5>

                ${lista.map(evento =>
                    renderEventoEscala(evento, abertos)
                ).join("")}

            </section>
        `)
        .join("");

    atualizarContadorParticipacoesEscala();
    atualizarBotaoSalvarEscala();
}


/*
=================================================
RENDERIZAR EVENTO
=================================================
*/

function renderEventoEscala(evento, abertos = new Set()) {
    const escala = escalasEditando[evento.id];

    const rjm = String(evento.tipo) === "rjm";

    const tituloGrupos = rjm
        ? "Distribuição RJM"
        : "Distribuição por Grupos";

    const gruposHtml = GRUPOS_ESCALA.map(grupo =>
        renderGrupoEscala(evento, grupo, abertos)
    ).join("");

    const naoClassificadas = (escala?.portas || [])
        .filter(item => {
            const porta = encontrarPortaEscala(item.portaId);

            return porta && !grupoDaPortaEscala(porta);
        });

    const aviso = naoClassificadas.length
        ? `
            <div class="alert alert-warning mt-3 mb-0">
                Existem portas sem classificação por Irmão/Irmã.
                Confira o campo <strong>permitido</strong> na aba
                Portas antes de preencher essas vagas.

                <div class="small mt-2">
                    ${naoClassificadas.map(item => {
                        const porta = encontrarPortaEscala(item.portaId);
                        return escaparHtmlEscala(porta?.nome || item.portaId);
                    }).join(", ")}
                </div>
            </div>
        `
        : "";

    return `
        <div class="card-custom mb-3">

            <div class="d-flex justify-content-between
                        align-items-center flex-wrap gap-2 mb-3">

                <div>
                    <h5 class="mb-1">
                        ${escaparHtmlEscala(evento.nome)}
                    </h5>

                    <small class="text-muted">
                        ${escaparHtmlEscala(evento.horario)}
                    </small>
                </div>

                <span class="badge bg-primary">
                    ${escaparHtmlEscala(tituloGrupos)}
                </span>

            </div>

            <div class="accordion">
                ${gruposHtml}
            </div>

            ${aviso}

        </div>
    `;
}


/*
=================================================
RENDERIZAR GRUPO DE ATUAÇÃO
=================================================
*/

function renderGrupoEscala(evento, grupo, abertos) {
    const escala = escalasEditando[evento.id];

    const portas = obterPortasGrupoEscala(
        escala,
        grupo
    );

    const idConteudo = `grupoEscala_${evento.id}_${grupo.id}`;

    const aberto = abertos.has(idConteudo);

    const estado = estadoGrupoEscala(
        evento.id,
        grupo
    );

    const nome = String(evento.tipo) === "rjm"
        ? grupo.nome.replace(" - ", " RJM - ")
        : grupo.nome;

    const conteudo = !escala
        ? `
            <div class="alert alert-info mb-0">
                Este evento ainda não possui escala.
                Clique em Nova Escala Mensal.
            </div>
        `
        : !portas.length
            ? `
                <div class="alert alert-secondary mb-0">
                    Nenhuma porta cadastrada para este grupo.
                </div>
            `
            : portas.map(item => {
                const porta = encontrarPortaEscala(item.portaId);

                return renderPortaEscalaMensal(
                    evento,
                    porta,
                    item,
                    grupo
                );
            }).join("");

    return `
        <div class="accordion-item mb-2">

            <h2 class="accordion-header">

                <button
                    type="button"
                    class="accordion-button ${aberto ? "" : "collapsed"}"
                    data-bs-toggle="collapse"
                    data-bs-target="#${idConteudo}"
                    aria-expanded="${aberto}"
                    aria-controls="${idConteudo}">

                    <span class="d-flex justify-content-between
                                 align-items-center w-100 me-3 gap-2">

                        <span class="fw-semibold">
                            ${escaparHtmlEscala(nome)}
                        </span>

                        ${badgeEstadoGrupoEscala(estado)}

                    </span>

                </button>

            </h2>

            <div
                id="${idConteudo}"
                class="accordion-collapse collapse ${aberto ? "show" : ""}">

                <div class="accordion-body">
                    ${conteudo}
                </div>

            </div>

        </div>
    `;
}


/*
=================================================
RENDERIZAR PORTA E VAGAS
=================================================
*/

function renderPortaEscalaMensal(
    evento,
    porta,
    dadosPorta,
    grupo
) {
    if (!porta) return "";

    const quantidade = Math.max(
        0,
        Number(porta.quantidade) || 0
    );

    const selecionados = dadosPorta.porteiros || [];

    const porteirosDisponiveis = obterPorteirosPorAtuacaoEscala(
        evento,
        grupo
    );

    let selects = "";

    for (let i = 0; i < quantidade; i++) {
        const selecionado = selecionados[i] ?? "";

        const opcoes = obterOpcoesPorteirosMensal(
            porteirosDisponiveis,
            selecionado
        );

        selects += `
            <div class="mb-3">

                <label class="form-label">
                    Vaga ${i + 1}
                </label>

                <select
                    class="form-select escala-porteiro"
                    data-evento-id="${evento.id}"
                    data-porta-id="${porta.id}"
                    data-vaga="${i}"
                    onchange="alterarPorteiroEscalaMensal(this)">

                    <option value="">Selecione</option>

                    ${opcoes}

                </select>

            </div>
        `;
    }

    return `
        <div class="porta-card border rounded p-3 mb-3">

            <div class="d-flex justify-content-between
                        align-items-center flex-wrap gap-2 mb-3">

                <strong>
                    ${escaparHtmlEscala(porta.nome)}
                </strong>

                <span class="badge bg-primary">
                    ${quantidade} vaga(s)
                </span>

            </div>

            ${selects}

            ${
                !porteirosDisponiveis.length
                    ? `
                        <small class="text-muted">
                            Nenhum porteiro ativo habilitado
                            para esta atuação.
                        </small>
                    `
                    : ""
            }

        </div>
    `;
}


/*
=================================================
OPÇÕES DOS PORTEIROS
=================================================
*/

function obterOpcoesPorteirosMensal(lista, selecionado) {
    const disponiveis = [...lista];

    // Mantém visível uma seleção antiga incompatível,
    // para que possa ser revisada sem apagá-la.
    if (
        selecionado !== "" &&
        selecionado !== null &&
        selecionado !== undefined &&
        !disponiveis.some(
            p => String(p.id) === String(selecionado)
        )
    ) {
        const anterior = encontrarPorteiroEscala(selecionado);

        if (anterior) {
            disponiveis.push({
                ...anterior,
                nome: `${anterior.nome} (verificar cadastro)`
            });
        }
    }

    return disponiveis
        .sort((a, b) =>
            String(a.nome).localeCompare(
                String(b.nome),
                "pt-BR",
                { sensitivity: "base" }
            )
        )
        .map(p => {
            const marcado =
                String(p.id) === String(selecionado)
                    ? "selected"
                    : "";

            return `
                <option
                    value="${escaparHtmlEscala(p.id)}"
                    ${marcado}>

                    ${escaparHtmlEscala(p.nome)}

                </option>
            `;
        })
        .join("");
}


/*
=================================================
CONTAR PARTICIPAÇÕES MENSAIS
=================================================
*/

function contarParticipacoesMensais() {
    const contagem = {};

    eventosEscala.forEach(evento => {
        const escala =
            escalasEditando[evento.id] ||
            escalasMock.find(
                item =>
                    String(item.eventoId) === String(evento.id)
            );

        if (!escala) return;

        const participantes = new Set();

        (escala.portas || []).forEach(porta => {
            (porta.porteiros || []).forEach(id => {
                if (
                    id !== null &&
                    id !== undefined &&
                    id !== ""
                ) {
                    participantes.add(String(id));
                }
            });
        });

        participantes.forEach(id => {
            contagem[id] = (contagem[id] || 0) + 1;
        });
    });

    return contagem;
}


/*
=================================================
ATUALIZAR PAINEL DE PARTICIPAÇÕES
=================================================
*/

function atualizarContadorParticipacoesEscala() {
    const container = document.getElementById(
        "contadorParticipacoesEscala"
    );

    if (!container) return;

    const contagem = contarParticipacoesMensais();

    const nome = (
        document.getElementById("filtroNomeParticipacao")?.value || ""
    ).trim().toLocaleLowerCase("pt-BR");

    const tipo = document.getElementById(
        "filtroTipoParticipacao"
    )?.value || "todos";

    const local = document.getElementById(
        "filtroLocalParticipacao"
    )?.value || "todos";

    const lista = porteirosEscala
        .filter(p => {
            const correspondeNome = String(p.nome || "")
                .toLocaleLowerCase("pt-BR")
                .includes(nome);

            const correspondeTipo =
                tipo === "todos" ||
                p.irmao_irma === tipo;

            const locais = normalizarListaEscala(
                p.local_atuacao
            );

            const correspondeLocal =
                local === "todos" ||
                locais.includes(local);

            return (
                correspondeNome &&
                correspondeTipo &&
                correspondeLocal
            );
        })
        .sort((a, b) =>
            String(a.nome || "").localeCompare(
                String(b.nome || ""),
                "pt-BR",
                { sensitivity: "base" }
            )
        );

    if (!lista.length) {
        container.innerHTML = `
            <div class="alert alert-info mb-0">
                Nenhum porteiro encontrado.
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="table-responsive">

            <table class="table table-sm table-hover align-middle">

                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Irmão / Irmã</th>
                        <th class="text-center">Participações</th>
                    </tr>
                </thead>

                <tbody>
                    ${lista.map(p => `
                        <tr>
                            <td>
                                ${escaparHtmlEscala(p.nome)}
                            </td>

                            <td>
                                ${
                                    p.irmao_irma === "irmao"
                                        ? "Irmão"
                                        : "Irmã"
                                }
                            </td>

                            <td class="text-center">
                                <strong>
                                    ${contagem[String(p.id)] || 0}
                                </strong>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>

            </table>

        </div>

        <small class="text-muted">
            Exibindo ${lista.length}
            de ${porteirosEscala.length} porteiros.
        </small>
    `;
}


/*
=================================================
TOAST INTERATIVO DE LIMITE MENSAL
=================================================
*/

function confirmarLimiteMensalPorteiro(porteiroId) {
    const contagem = contarParticipacoesMensais();

    const totalAtual = contagem[String(porteiroId)] || 0;

    if (totalAtual < 5) {
        return Promise.resolve(true);
    }

    const porteiro = encontrarPorteiroEscala(porteiroId);

    return new Promise(resolve => {
        const container = document.createElement("div");

        container.className =
            "toast-container position-fixed top-0 end-0 p-3";

        container.style.zIndex = "1100";

        container.innerHTML = `
            <div
                class="toast border-warning shadow"
                role="alert"
                aria-live="assertive"
                aria-atomic="true">

                <div class="toast-header bg-warning text-dark">

                    <i class="bi bi-exclamation-triangle-fill me-2"></i>

                    <strong class="me-auto">
                        Atenção à distribuição!
                    </strong>

                    <button
                        type="button"
                        class="btn-close"
                        id="fecharLimiteEscala"
                        aria-label="Cancelar">
                    </button>

                </div>

                <div class="toast-body">

                    <p id="mensagemLimiteEscala"></p>

                    <p class="fw-semibold">
                        Deseja continuar mesmo assim?
                    </p>

                    <div class="d-flex justify-content-end gap-2">

                        <button
                            type="button"
                            class="btn btn-sm btn-outline-secondary"
                            id="cancelarLimiteEscala">

                            Cancelar
                        </button>

                        <button
                            type="button"
                            class="btn btn-sm btn-success"
                            id="confirmarLimiteEscala">

                            Continuar
                        </button>

                    </div>

                </div>

            </div>
        `;

        document.body.appendChild(container);

        container.querySelector(
            "#mensagemLimiteEscala"
        ).textContent =
            `${porteiro?.nome || "Este porteiro"} já possui ` +
            `${totalAtual} participações neste mês. ` +
            `Uma nova seleção ultrapassará o limite ` +
            `recomendado de 5 participações.`;

        const elemento = container.querySelector(".toast");

        const toast = bootstrap.Toast.getOrCreateInstance(
            elemento,
            { autohide: false }
        );

        let decidido = false;

        function finalizar(confirmado) {
            if (decidido) return;

            decidido = true;
            toast.hide();
            resolve(confirmado);
        }

        container.querySelector(
            "#confirmarLimiteEscala"
        ).addEventListener(
            "click",
            () => finalizar(true)
        );

        container.querySelector(
            "#cancelarLimiteEscala"
        ).addEventListener(
            "click",
            () => finalizar(false)
        );

        container.querySelector(
            "#fecharLimiteEscala"
        ).addEventListener(
            "click",
            () => finalizar(false)
        );

        elemento.addEventListener(
            "hidden.bs.toast",
            () => {
                if (!decidido) {
                    decidido = true;
                    resolve(false);
                }

                toast.dispose();
                container.remove();
            },
            { once: true }
        );

        toast.show();

        container.querySelector(
            "#confirmarLimiteEscala"
        ).focus();
    });
}


/*
=================================================
ALTERAR PORTEIRO DA ESCALA
=================================================
*/

async function alterarPorteiroEscalaMensal(select) {
    if (
        carregandoEscalas ||
        salvandoEscalas ||
        confirmacaoEscalaAberta
    ) {
        renderEscalaMensal();
        return;
    }

    const eventoId = select.dataset.eventoId;
    const portaId = select.dataset.portaId;
    const vaga = Number(select.dataset.vaga);

    const escala = escalasEditando[eventoId];

    if (!escala) return;

    const porta = escala.portas.find(
        item => String(item.portaId) === String(portaId)
    );

    if (!porta) return;

    const anterior = porta.porteiros[vaga] ?? null;

    const id = select.value
        ? Number(select.value)
        : null;

    if (String(anterior ?? "") === String(id ?? "")) {
        return;
    }

    if (id !== null) {
        const duplicado = escala.portas.some(item =>
            (item.porteiros || []).some(
                (porteiroId, indice) =>
                    porteiroId !== null &&
                    porteiroId !== "" &&
                    Number(porteiroId) === id &&
                    (
                        String(item.portaId) !== String(portaId) ||
                        indice !== vaga
                    )
            )
        );

        if (duplicado) {
            mostrarToast(
                "Este porteiro já está selecionado neste evento.",
                "warning"
            );

            select.value = anterior ?? "";
            return;
        }

        const dadosPorta = encontrarPortaEscala(portaId);
        const grupo = dadosPorta
            ? grupoDaPortaEscala(dadosPorta)
            : null;

        const evento = encontrarEventoEscala(eventoId);
        const porteiro = encontrarPorteiroEscala(id);

        if (!grupo || !evento || !porteiro) {
            select.value = anterior ?? "";
            mostrarToast(
                "Não foi possível validar esta seleção.",
                "warning"
            );
            return;
        }

        const habilitados = obterPorteirosPorAtuacaoEscala(
            evento,
            grupo
        );

        if (!habilitados.some(
            p => String(p.id) === String(id)
        )) {
            select.value = anterior ?? "";

            mostrarToast(
                "Porteiro não habilitado para esta atuação.",
                "warning"
            );
            return;
        }

        // Confirma apenas uma nova participação mensal.
        const jaParticipa = escala.portas.some(item =>
            (item.porteiros || []).some(
                porteiroId =>
                    porteiroId !== null &&
                    porteiroId !== "" &&
                    Number(porteiroId) === id
            )
        );

        if (
            !jaParticipa &&
            (contarParticipacoesMensais()[String(id)] || 0) >= 5
        ) {
            select.value = anterior ?? "";
            select.disabled = true;

            confirmacaoEscalaAberta = true;
            atualizarBotaoSalvarEscala();

            let confirmado = false;

            try {
                confirmado = await confirmarLimiteMensalPorteiro(id);
            } finally {
                confirmacaoEscalaAberta = false;

                if (select.isConnected) {
                    select.disabled = false;
                }

                atualizarBotaoSalvarEscala();
            }

            if (
                !confirmado ||
                !select.isConnected ||
                escalasEditando[eventoId] !== escala
            ) {
                if (select.isConnected) {
                    select.value = anterior ?? "";
                }

                return;
            }

            select.value = String(id);
        }

        const disponibilidade = normalizarListaEscala(
            porteiro.disponibilidade
        );

        if (
            disponibilidade.length &&
            !disponibilidade.includes(evento.tipo)
        ) {
            mostrarToast(
                "Atenção: porteiro com restrição de disponibilidade.",
                "warning"
            );
        }

        if (porteiro.observacao) {
            mostrarToast(
                `${porteiro.nome}: ${porteiro.observacao}`,
                "warning"
            );
        }
    }

    while (porta.porteiros.length <= vaga) {
        porta.porteiros.push(null);
    }

    porta.porteiros[vaga] = id;

    escalasPendentes.add(String(eventoId));

    renderEscalaMensal();
}


/*
=================================================
SALVAR ESCALA MENSAL
=================================================
*/

async function salvarEscalaMensal() {
    if (
        salvandoEscalas ||
        carregandoEscalas ||
        confirmacaoEscalaAberta
    ) return;

    const botao = document.getElementById(
        "btnSalvarEscala"
    );

    const pendentes = [...escalasPendentes];

    if (!botao || !pendentes.length) return;

    salvandoEscalas = true;
    botao.disabled = true;

    const textoOriginal = botao.innerHTML;

    const erros = [];
    let salvos = 0;

    try {
        for (const eventoId of pendentes) {
            botao.innerHTML = `
                <span
                    class="spinner-border spinner-border-sm me-2"
                    aria-hidden="true">
                </span>

                Salvando ${salvos + 1} de ${pendentes.length}...
            `;

            const escala = escalasEditando[eventoId];

            if (!escala) continue;

            const dados = {
                eventoId: Number(eventoId),

                portas: escala.portas.map(porta => ({
                    portaId: Number(porta.portaId),
                    porteiros: idsCompactadosEscala(porta)
                }))
            };

            try {
                const resposta = await salvarEscalaSheetsAPI(dados);

                const resultado = resposta?.resultado ?? resposta;

                if (resultado?.success !== true) {
                    throw new Error(
                        resultado?.message ||
                        resposta?.message ||
                        "O Google Sheets não confirmou a gravação."
                    );
                }

                escalasMock = escalasMock.filter(
                    item =>
                        String(item.eventoId) !== String(eventoId)
                );

                escalasMock.push(
                    JSON.parse(JSON.stringify(dados))
                );

                escalasEditando[eventoId] = JSON.parse(
                    JSON.stringify(dados)
                );

                escalasPendentes.delete(String(eventoId));

                salvos++;

            } catch (erro) {
                console.error(
                    "ERRO NO EVENTO " + eventoId,
                    erro
                );

                erros.push({
                    eventoId,
                    mensagem: erro.message
                });
            }
        }

        if (erros.length) {
            mostrarToast(
                `${salvos} escala(s) salva(s). ` +
                `${erros.length} evento(s) com erro. ` +
                `As alterações não salvas foram mantidas.`,
                "warning"
            );
        } else {
            mostrarToast(
                "Escala mensal salva com sucesso!",
                "success"
            );
        }

    } finally {
        salvandoEscalas = false;

        if (botao.isConnected) {
            botao.innerHTML = textoOriginal;
        }

        renderEscalaMensal();
        atualizarBotaoSalvarEscala();
    }
}


/*
=================================================
FILTRO POR TIPO DE EVENTO
=================================================
*/

function atualizarFiltroEventosEscala() {
    const select = document.getElementById(
        "filtroTipoEscala"
    );

    if (!select) return;

    const nomesTipos = {
        quinta: "Culto Quinta-feira",
        sabado: "Culto Sábado",
        domingo: "Culto Domingo",
        rjm: "RJM",
        ensaio_local: "Ensaio Local",
        extra: "Eventos Extras"
    };

    const tipos = [
        ...new Set(
            eventosEscala.map(evento =>
                String(evento.tipo || "").trim()
            )
        )
    ]
        .filter(Boolean)
        .sort((a, b) =>
            (nomesTipos[a] || a).localeCompare(
                nomesTipos[b] || b,
                "pt-BR"
            )
        );

    select.innerHTML = "";

    const opcaoTodos = document.createElement("option");

    opcaoTodos.value = "todos";
    opcaoTodos.textContent = "Todos os eventos";

    select.appendChild(opcaoTodos);

    tipos.forEach(tipo => {
        const option = document.createElement("option");

        option.value = tipo;
        option.textContent = nomesTipos[tipo] || tipo;

        select.appendChild(option);
    });

    select.value = "todos";
}


/*
=================================================
COMPATIBILIDADE
=================================================
*/

async function carregarEventosEscala() {
    return carregarEscalaMensal();
}

function salvarEscala() {
    return salvarEscalaMensal();
}