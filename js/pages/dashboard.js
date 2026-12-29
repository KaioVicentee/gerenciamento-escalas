/*
=================================================
DASHBOARD PAGE
=================================================
*/

function dashboardPage() {

    return `

    <div class="page">

        <!-- CABEÇALHO -->

        <div class="d-flex justify-content-between align-items-center flex-wrap mb-4">

            <div>

                <h3 class="mb-1">
                    Dashboard
                </h3>

                <p class="text-muted mb-0">
                    Visão geral da escala de porteiros
                </p>

            </div>

            <div class="mt-2 mt-md-0">

                <button
                    class="btn btn-primary"
                    onclick="navigate('escalas')">

                    <i class="bi bi-calendar-check"></i>
                    Nova Escala

                </button>

            </div>

        </div>


        <!-- ESTATÍSTICAS -->

        <div class="dashboard-cards">

            <div class="dashboard-card">

                <h3 id="card-total-porteiros">
                    --
                </h3>

                <span>
                    Total de Porteiros
                </span>

            </div>


            <div class="dashboard-card">

                <h3 id="card-total-irmaos">
                    --
                </h3>

                <span>
                    Irmãos
                </span>

            </div>


            <div class="dashboard-card">

                <h3 id="card-total-irmas">
                    --
                </h3>

                <span>
                    Irmãs
                </span>

            </div>


            <div class="dashboard-card">

                <h3 id="card-total-eventos">
                    --
                </h3>

                <span>
                    Eventos do Mês
                </span>

            </div>

        </div>


        <!-- EVENTOS E ALERTAS -->

        <div class="row mt-4">

            <!-- EVENTOS -->

            <div class="col-lg-8 mb-4">

                <div class="card-custom">

                    <div class="d-flex justify-content-between align-items-center mb-3">

                        <h5 class="mb-0">
                            Próximos Eventos
                        </h5>

                        <button
                            class="btn btn-sm btn-outline-primary"
                            onclick="navigate('eventos')">

                            Ver Todos

                        </button>

                    </div>

                    <div id="dashboard-eventos">

                        <p class="text-muted">
                            Carregando eventos...
                        </p>

                    </div>

                </div>

            </div>


            <!-- ALERTAS -->

            <div class="col-lg-4 mb-4">

                <div class="card-custom">

                    <h5 class="mb-3">
                        Alertas
                    </h5>

                    <div id="dashboard-alertas">
                        <p class="text-muted mb-0">
                            Carregando pendências dos checklists...
                        </p>
                        ${renderDashboardAlertas()}

                    </div>

                </div>

            </div>

        </div>


        <!-- AÇÕES RÁPIDAS -->

        <div class="card-custom">

            <h5 class="mb-3">
                Ações Rápidas
            </h5>

            <div class="d-flex flex-wrap gap-2">

                <button
                    class="btn btn-success"
                    onclick="navigate('porteiros')">

                    <i class="bi bi-person-plus"></i>
                    Novo Porteiro

                </button>


                <button
                    class="btn btn-primary"
                    onclick="navigate('portas')">

                    <i class="bi bi-door-open"></i>
                    Nova Porta

                </button>


                <button
                    class="btn btn-warning"
                    onclick="navigate('eventos')">

                    <i class="bi bi-calendar-plus"></i>
                    Novo Evento

                </button>


                <button
                    type="button"
                    class="btn btn-danger"
                    onclick="navigate('exportarPdf')">

                    <i class="bi bi-file-earmark-pdf"></i>
                    Gerar PDF

                </button>

            </div>

        </div>

    </div>

    `;

}


/*
=================================================
UTILITÁRIOS DO DASHBOARD
=================================================
*/

function escaparHtmlDashboard(valor) {

    return String(valor ?? "").replace(
        /[&<>"']/g,
        caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caractere]
    );

}


function eventoAtivoDashboard(evento) {

    return (
        evento.ativo === undefined ||
        evento.ativo === true ||
        String(evento.ativo).toLowerCase() === "true"
    );

}


function formatarDataDashboard(data) {

    const texto = String(data ?? "");

    const partes = texto.match(
        /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (!partes) return texto;

    return `${partes[3]}/${partes[2]}/${partes[1]}`;

}


/*
=================================================
RENDERIZAR EVENTOS REAIS
=================================================
*/

function renderDashboardEventos(eventos = []) {

    if (!eventos.length) {

        return `
            <div class="text-muted text-center py-3">

                Nenhum próximo evento encontrado.

            </div>
        `;

    }

    return eventos.map(evento => {

        const nome = escaparHtmlDashboard(
            evento.nome
        );

        const data = escaparHtmlDashboard(
            formatarDataDashboard(evento.data)
        );

        const horario = escaparHtmlDashboard(
            evento.horario || ""
        );

        return `

            <div class="event-card mb-2">

                <div class="fw-bold">

                    ${nome}

                </div>

                <small class="text-muted">

                    <i class="bi bi-calendar-event"></i>

                    ${data}

                    ${horario ? `
                        <span class="ms-2">

                            <i class="bi bi-clock"></i>
                            ${horario}

                        </span>
                    ` : ""}

                </small>

            </div>

        `;

    }).join("");

}


/*
=================================================
ALERTAS DOS CHECKLISTS
=================================================
*/

function renderDashboardAlertas(alertas = []) {

    if (!alertas.length) {

        return `
            <div class="alert alert-success mb-0">

                <i class="bi bi-check-circle me-2"></i>

                Nenhum checklist pendente encontrado.

            </div>
        `;

    }

    return alertas.map(alerta => `

        <div class="alert alert-warning mb-2">

            <div class="fw-bold">

                <i class="bi bi-exclamation-triangle me-2"></i>

                ${escaparHtmlDashboard(alerta.nome)}

            </div>

            <div class="small mt-1">

                Este evento possui
                <strong>${alerta.pendentes}</strong>
                item(ns) pendente(s) no checklist.

            </div>

        </div>

    `).join("");

}




async function carregarAlertasChecklistDashboard(eventos) {

    const container = document.getElementById(
        "dashboard-alertas"
    );

    if (!container) return;

    container.innerHTML = `
        <p class="text-muted mb-0">
            Verificando checklists...
        </p>
    `;

    const hoje = new Date();
    const dataHoje = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0"),
        String(hoje.getDate()).padStart(2, "0")
    ].join("-");

    const eventosExtras = eventos.filter(evento => {
        const dataEvento = String(evento.data || "");
        return (
            evento.tipo === "extra" &&
            eventoAtivoDashboard(evento) &&
            /^\d{4}-\d{2}-\d{2}$/.test(dataEvento) &&
            dataEvento >= dataHoje
            );
        });

    const alertas = [];

    for (const evento of eventosExtras) {

        try {

            const resposta = await carregarChecklistSheets(evento.id);

            const dados = resposta.resultado ?? resposta;

            const checklist = dados.checklist || [];

            const pendentes = checklist.filter(item =>
                item.status === "Pendente"
            );

            if (pendentes.length > 0) {

                alertas.push({
                    nome: evento.nome,
                    pendentes: pendentes.length
                });

            }

        } catch (erro) {

            console.error(
                "Erro ao consultar checklist:",
                evento.nome,
                erro
            );

        }

    }

    container.innerHTML = renderDashboardAlertas(alertas);

}


/*
=================================================
CARREGAR ESTATÍSTICAS EXISTENTES
=================================================
*/

function carregarDashboardEstatisticas() {

    // Dados provisórios dos porteiros.
    // Mantidos para não alterar outras integrações.

    const totalPorteiros = 32;
    const totalIrmaos = 18;
    const totalIrmas = 14;

    const porteiros = document.getElementById(
        "card-total-porteiros"
    );

    const irmaos = document.getElementById(
        "card-total-irmaos"
    );

    const irmas = document.getElementById(
        "card-total-irmas"
    );

    if (porteiros) {
        porteiros.textContent = totalPorteiros;
    }

    if (irmaos) {
        irmaos.textContent = totalIrmaos;
    }

    if (irmas) {
        irmas.textContent = totalIrmas;
    }

    // Eventos são carregados separadamente
    // diretamente do Google Sheets.

}


/*
=================================================
CARREGAR EVENTOS DO GOOGLE SHEETS
=================================================
*/

async function carregarEventosDashboard() {

    const contador = document.getElementById(
        "card-total-eventos"
    );

    const container = document.getElementById(
        "dashboard-eventos"
    );

    if (!contador || !container) return;

    contador.textContent = "...";

    container.innerHTML = `
        <p class="text-muted">
            Carregando eventos...
        </p>
    `;

    try {

        const hoje = new Date();

        const ano = hoje.getFullYear();

        const mesNumero = hoje.getMonth() + 1;

        const mesAtual = [
            ano,
            String(mesNumero).padStart(2, "0")
        ].join("-");

        // Consulta também o próximo mês
        // para localizar os próximos eventos.

        const proximaData = new Date(
            ano,
            hoje.getMonth() + 1,
            1
        );

        const proximoMes = [
            proximaData.getFullYear(),
            String(
                proximaData.getMonth() + 1
            ).padStart(2, "0")
        ].join("-");


        const respostas = await Promise.all([

            carregarAgendaSheets(mesAtual),

            carregarAgendaSheets(proximoMes)

        ]);


        const dadosAtual =
            respostas[0]?.resultado ?? respostas[0];

        const dadosProximo =
            respostas[1]?.resultado ?? respostas[1];


        if (
            dadosAtual?.success === false ||
            !Array.isArray(dadosAtual?.eventos)
        ) {

            throw new Error(
                dadosAtual?.message ||
                "Erro ao consultar eventos do mês."
            );

        }


        // Total de eventos ativos do mês atual.

        const eventosMes = dadosAtual.eventos.filter(
            eventoAtivoDashboard
        );

        contador.textContent = eventosMes.length;


        // Eventos futuros do mês atual e próximo mês.

        const eventosProximoMes =
            dadosProximo?.success !== false &&
            Array.isArray(dadosProximo?.eventos)
                ? dadosProximo.eventos.filter(
                    eventoAtivoDashboard
                )
                : [];


        const dataHoje = [
            ano,
            String(mesNumero).padStart(2, "0"),
            String(hoje.getDate()).padStart(2, "0")
        ].join("-");


        const proximosEventos = [

            ...eventosMes,

            ...eventosProximoMes

        ]

        .filter(evento => {

            return (
                typeof evento.data === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(evento.data) &&
                evento.data >= dataHoje
            );

        })

        .sort((a, b) => {

            const dataA =
                `${a.data}T${a.horario || "00:00"}`;

            const dataB =
                `${b.data}T${b.horario || "00:00"}`;

            return dataA.localeCompare(dataB);

        })

        .slice(0, 5);


        container.innerHTML =
            renderDashboardEventos(proximosEventos); 
            await carregarAlertasChecklistDashboard([
             ...eventosMes,
            ...eventosProximoMes
       ]);

        console.log(
            "EVENTOS REAIS DO DASHBOARD:",
            eventosMes
        );

        console.log(
            "PRÓXIMOS EVENTOS:",
            proximosEventos
        );


    } catch (erro) {

    console.error(
        "ERRO AO CARREGAR DASHBOARD:",
        erro
    );

    // ERRO NO CONTADOR DE EVENTOS
    contador.textContent = "Erro";

    // ERRO NA LISTAGEM DE EVENTOS
    container.innerHTML = `
        <div class="text-danger py-3">
            Não foi possível carregar os eventos.
        </div>
    `;

    // ERRO NO BLOCO DE ALERTAS
    const containerAlertas = document.getElementById(
        "dashboard-alertas"
    );

    if (containerAlertas) {

        containerAlertas.innerHTML = `
            <div class="alert alert-danger mb-0">

                <i class="bi bi-exclamation-triangle me-2"></i>

                Não foi possível consultar os alertas
                dos checklists.

            </div>
        `;

    }

}

}


/*
=================================================
INICIALIZAR DASHBOARD
=================================================
*/

async function initDashboard() {

    carregarDashboardEstatisticas();

    await carregarEventosDashboard();

}