/*
=================================================
EVENTOS
=================================================
*/

let modeloEditandoId = null;

let modelosEventos = [];

let eventosMock = [];

let mesAgendaAtual = null;


/*
=================================================
CONFIGURAÇÕES
=================================================
*/

const EVENTOS_STORAGE_KEY = "agendaEventos";

/*
=================================================
FUNÇÕES AUXILIARES
=================================================
*/

function gerarIdEvento() {
    return Date.now() +
        Math.floor(Math.random() * 1000000);
}

function escaparHTML(valor) {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function formatarDataEvento(data) {

    if (!data) return "-";

    const partes = data.split("-");

    if (partes.length !== 3) return data;

    return [
        partes[2],
        partes[1],
        partes[0]
    ].join("/");

}

function notificarEvento(mensagem, tipo = "success") {

    if (typeof mostrarToast === "function") {

        mostrarToast(mensagem, tipo);

    } else {

        alert(mensagem);

    }

}

function avisarEvento(mensagem) {

    if (typeof mostrarAviso === "function") {

        mostrarAviso(mensagem);

    } else {

        alert(mensagem);

    }

}

/*
=================================================
PAGE
=================================================
*/

function eventosPage() {

    return `

    <div class="page">

        <div class="row">

            <div class="col-lg-4">

                <div class="card-custom mb-4">

                    <h4>
                        Gerar Agenda
                    </h4>

                    <div class="mb-3">

                        <label class="form-label">
                            Mês
                        </label>

                        <input
                            type="month"
                            id="mesAgenda"
                            class="form-control">

                    </div>

                    <button
                        class="btn btn-primary w-100"
                        onclick="gerarAgendaMes()">

                        <i class="bi bi-calendar-plus"></i>

                        Gerar Agenda

                    </button>

                </div>

                <div class="card-custom">

                    <div class="d-flex justify-content-between align-items-center mb-3">

                        <h5 class="mb-0">
                            Modelos de Eventos
                        </h5>

                        <button
                            class="btn btn-success btn-sm"
                            onclick="abrirModalModeloEvento()">

                            <i class="bi bi-plus-lg"></i>

                            Novo

                        </button>

                    </div>

                    <div id="lista-modelos">

                        <div class="text-center p-3">

                            <div
                                class="spinner-border spinner-border-sm">
                            </div>

                            Carregando modelos...

                        </div>

                    </div>

                </div>

            </div>

            <div class="col-lg-8">

                <div class="card-custom">

                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

                        <h4 class="mb-0">
                            Agenda do Mês
                        </h4>

                        <button
                            class="btn btn-success"
                            onclick="abrirModalNovoEventoAgenda()">

                            <i class="bi bi-plus-circle"></i>

                            Adicionar Evento

                        </button>

                    </div>

                    <div id="agenda-mensal">

                        <p class="text-muted">
                            Selecione um mês para carregar a agenda.
                        </p>

                    </div>

                </div>

            </div>

        </div>

    </div>

    ${renderModalModeloEvento()}

    ${renderModalAdicionarEvento()}

    ${renderModalEditarEvento()}

    `;

}

/*
=================================================
INICIALIZAÇÃO
=================================================
*/

async function initEventos() {

    const inputMes = document.getElementById(
        "mesAgenda"
    );

    if (!inputMes) return;

    const hoje = new Date();

    const mesAtual = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0")
    ].join("-");

    inputMes.value = mesAgendaAtual || mesAtual;

    inputMes.addEventListener("change", async () => {

        await carregarAgendaMes(inputMes.value);

    });

    await carregarModelosEventos();

    await carregarAgendaMes(inputMes.value);

}

/*
=================================================
CARREGAR MODELOS DO GOOGLE SHEETS
=================================================
*/

async function carregarModelosEventos() {

    const container =
        document.getElementById("lista-modelos");

    try {

        if (container) {

            container.innerHTML = `
                <div class="text-center p-3">

                    <div
                        class="spinner-border spinner-border-sm">
                    </div>

                    Carregando...

                </div>
            `;

        }

        const dados = await carregarModelos();

        if (!Array.isArray(dados)) {

            throw new Error(
                "Formato inválido retornado pelo Google Sheets."
            );

        }

        modelosEventos = dados;

        renderModelosEventos();

        atualizarSelectModelos();

    } catch (erro) {

        console.error(
            "Erro ao carregar modelos:",
            erro
        );

        if (container) {

            container.innerHTML = `
                <div class="alert alert-danger">

                    Não foi possível carregar os modelos.

                </div>
            `;

        }

        notificarEvento(
            "Erro ao carregar modelos.",
            "danger"
        );

    }

}

/*
=================================================
RENDERIZAR MODELOS
=================================================
*/

function renderModelosEventos() {

    const div =
        document.getElementById("lista-modelos");

    if (!div) return;

    if (modelosEventos.length === 0) {

        div.innerHTML = `
            <p class="text-muted">
                Nenhum modelo cadastrado.
            </p>
        `;

        return;

    }

    div.innerHTML = modelosEventos.map(modelo => {

        const id = String(modelo[0]);

        const nome = escaparHTML(modelo[1]);

        return `

        <div
            class="d-flex justify-content-between align-items-center gap-2 mb-2 p-2 border rounded">

            <span>
                ${nome}
            </span>

            <div class="d-flex">

                <button
                    class="btn btn-warning btn-sm me-1"
                    data-modelo-id="${escaparHTML(id)}"
                    onclick="editarModeloEvento(this.dataset.modeloId)"
                    title="Editar modelo">

                    <i class="bi bi-pencil"></i>

                </button>

                <button
                    type="button"
                    class="btn btn-danger btn-sm btn-excluir-modelo"
                    data-modelo-id="${escaparHTML(id)}"
                    onclick="excluirModeloEvento(this.dataset.modeloId)"
                    title="Excluir modelo">

                    <i class="bi bi-trash"></i>

                </button>

            </div>

        </div>

        `;

    }).join("");

}

/*
=================================================
MODAL MODELO
=================================================
*/

function renderModalModeloEvento() {

    return `

    <div
        class="modal fade"
        id="modalModeloEvento"
        tabindex="-1">

        <div class="modal-dialog">

            <div class="modal-content">

                <div class="modal-header">

                    <h5
                        class="modal-title"
                        id="tituloModalModeloEvento">

                        Novo Modelo

                    </h5>

                    <button
                        type="button"
                        class="btn-close"
                        data-bs-dismiss="modal">
                    </button>

                </div>

                <div class="modal-body">

                    <div class="mb-3">

                        <label
                            for="modeloEventoNome"
                            class="form-label">

                            Nome do Evento

                        </label>

                        <input
                            type="text"
                            class="form-control"
                            id="modeloEventoNome"
                            placeholder="Nome do evento">

                    </div>

                </div>

                <div class="modal-footer">

                    <button
                        type="button"
                        class="btn btn-secondary"
                        data-bs-dismiss="modal">

                        Cancelar

                    </button>

                    <button
                        type="button"
                        class="btn btn-success"
                        id="btnSalvarModelo"
                        onclick="salvarModeloEvento()">

                        Salvar

                    </button>

                </div>

            </div>

        </div>

    </div>

    `;

}

/*
=================================================
NOVO MODELO
=================================================
*/

function abrirModalModeloEvento() {

    modeloEditandoId = null;

    document.getElementById(
        "modeloEventoNome"
    ).value = "";

    document.getElementById(
        "tituloModalModeloEvento"
    ).textContent = "Novo Modelo";

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalModeloEvento")
    );

    modal.show();

}

/*
=================================================
EDITAR MODELO
=================================================
*/

function editarModeloEvento(id) {

    const modelo = modelosEventos.find(
        m => String(m[0]) === String(id)
    );

    if (!modelo) {

        avisarEvento(
            "Modelo não encontrado."
        );

        return;

    }

    modeloEditandoId = id;

    document.getElementById(
        "modeloEventoNome"
    ).value = modelo[1];

    document.getElementById(
        "tituloModalModeloEvento"
    ).textContent = "Editar Modelo";

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalModeloEvento")
    );

    modal.show();

}

/*
=================================================
SALVAR MODELO
=================================================
*/

async function salvarModeloEvento() {

    const campoNome =
        document.getElementById("modeloEventoNome");

    const nome = campoNome.value.trim();

    if (!nome) {

        avisarEvento(
            "Informe o nome do modelo."
        );

        return;

    }

    const botao =
        document.getElementById("btnSalvarModelo");

    if (botao.disabled) return;

    const editando = modeloEditandoId !== null;

    try {

        botao.disabled = true;

        botao.innerHTML = `

            <span
                class="spinner-border spinner-border-sm me-2">
            </span>

            Salvando...

        `;

        let resposta;

        if (editando) {

            resposta = await atualizarModeloSheets(
                modeloEditandoId,
                nome
            );

        } else {

            resposta = await salvarModeloSheets(
                nome
            );

        }

        if (resposta && resposta.success === false) {

            throw new Error(
                resposta.message || "Falha ao salvar modelo."
            );

        }

        modelosEventos = await carregarModelos();

        renderModelosEventos();

        atualizarSelectModelos();

        campoNome.value = "";

        modeloEditandoId = null;

        document.getElementById(
            "tituloModalModeloEvento"
        ).textContent = "Novo Modelo";

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalModeloEvento")
        ).hide();

        notificarEvento(
            editando
                ? "Modelo atualizado com sucesso!"
                : "Modelo cadastrado com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error(
            "Erro ao salvar modelo:",
            erro
        );

        notificarEvento(
            "Erro ao salvar modelo.",
            "danger"
        );

    } finally {

        botao.disabled = false;

        botao.innerHTML = "Salvar";

    }

}

/*
=================================================
EXCLUIR MODELO
=================================================
*/

async function excluirModeloEvento(id) {

    const modelo = modelosEventos.find(
        m => String(m[0]) === String(id)
    );

    if (!modelo) return;

    const confirmar = confirm(
        `Deseja excluir o modelo "${modelo[1]}"?`
    );

    if (!confirmar) return;

    const botoes = Array.from(
        document.querySelectorAll(
            ".btn-excluir-modelo"
        )
    ).filter(
        botao => botao.dataset.modeloId === String(id)
    );

    if (botoes.some(botao => botao.disabled)) {
        return;
    }

    try {

        // Ativar indicador de carregamento
        botoes.forEach(botao => {

            botao.disabled = true;

            botao.innerHTML = `
                <span
                    class="spinner-border spinner-border-sm me-1"
                    role="status"
                    aria-hidden="true">
                </span>

                Excluindo...
            `;

        });

        // Excluir no Google Sheets
        const resposta = await excluirModeloSheets(id);

        if (!resposta || resposta.success !== true) {

            throw new Error(
                resposta?.message ||
                "Não foi possível confirmar a exclusão."
            );

        }

        // Atualizar modelos
        modelosEventos = await carregarModelos();

        // Atualizar interface
        renderModelosEventos();

        atualizarSelectModelos();

        // Confirmar sucesso
        notificarEvento(
            "✅ Modelo excluído com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error(
            "Erro ao excluir modelo:",
            erro
        );

        notificarEvento(
            "❌ Erro ao excluir modelo. Tente novamente.",
            "danger"
        );

    } finally {

        botoes.forEach(botao => {

            if (!botao.isConnected) return;

            botao.disabled = false;

            botao.innerHTML = `
                <i class="bi bi-trash"></i>
            `;

        });

    }

}

/*
=================================================
ATUALIZAR SELECT DE MODELOS
=================================================
*/

function atualizarSelectModelos() {

    const select =
        document.getElementById("modeloEventoSelect");

    if (!select) return;

    select.innerHTML = `
        <option value="">
            Selecione um modelo
        </option>
    `;

    modelosEventos.forEach(modelo => {

        const option = document.createElement("option");

        option.value = String(modelo[0]);

        option.textContent = String(modelo[1]);

        select.appendChild(option);

    });

}

/*
=================================================
MODAL ADICIONAR EVENTO
=================================================
*/

function renderModalAdicionarEvento() {

    return `

    <div
        class="modal fade"
        id="modalAdicionarEvento"
        tabindex="-1">

        <div class="modal-dialog">

            <div class="modal-content">

                <div class="modal-header">

                    <h5 class="modal-title">
                        Adicionar Evento
                    </h5>

                    <button
                        type="button"
                        class="btn-close"
                        data-bs-dismiss="modal">
                    </button>

                </div>

                <div class="modal-body">

                    <div class="mb-3">

                        <label class="form-label">
                            Modelo
                        </label>

                        <select
                            id="modeloEventoSelect"
                            class="form-select">
                        </select>

                    </div>

                    <div class="mb-3">

                        <label class="form-label">
                            Data
                        </label>

                        <input
                            type="date"
                            id="eventoExtraData"
                            class="form-control">

                    </div>

                    <div class="mb-3">

                        <label class="form-label">
                            Horário
                        </label>

                        <input
                            type="time"
                            id="eventoExtraHorario"
                            class="form-control">

                    </div>

                </div>

                <div class="modal-footer">

                    <button
                        type="button"
                        class="btn btn-secondary"
                        data-bs-dismiss="modal">

                        Cancelar

                    </button>

                    <button
                        ttype="button"
                        class="btn btn-success"
                        id="btnSalvarEventoExtra"
                        onclick="salvarEventoExtra()">

                        Adicionar

                    </button>

                </div>

            </div>

        </div>

    </div>

    `;

}

/*
=================================================
ABRIR ADICIONAR EVENTO
=================================================
*/

function abrirModalNovoEventoAgenda() {

    atualizarSelectModelos();

    const mes =
        document.getElementById("mesAgenda")?.value;

    if (!mes) {

        avisarEvento(
            "Selecione um mês primeiro."
        );

        return;

    }

    document.getElementById(
        "eventoExtraData"
    ).value = "";

    document.getElementById(
        "eventoExtraHorario"
    ).value = "";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalAdicionarEvento")
    ).show();

}

function carregamentoBotaoEvento(botao, carregando) {

    if (!botao) return;

    if (carregando) {

        botao.disabled = true;

        botao.innerHTML = `
            <span
                class="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true">
            </span>

            Salvando...
        `;

    } else {

        botao.disabled = false;

        botao.innerHTML = "Salvar";

    }

}

/*
=================================================
SALVAR EVENTO EXTRA
=================================================
*/

async function salvarEventoExtra() {

    const modeloCampo = document.getElementById(
        "modeloEventoSelect"
    );

    const dataCampo = document.getElementById(
        "eventoExtraData"
    );

    const horarioCampo = document.getElementById(
        "eventoExtraHorario"
    );

    const mesCampo = document.getElementById(
        "mesAgenda"
    );

    const botao = document.getElementById(
        "btnSalvarEventoExtra"
    );

    if (
        !modeloCampo ||
        !dataCampo ||
        !horarioCampo ||
        !mesCampo ||
        !botao
    ) {

        mostrarToast(
            "Erro ao localizar os campos do evento.",
            "danger"
        );

        return;
    }

    const modeloId = modeloCampo.value;

    const data = dataCampo.value;

    const horario = horarioCampo.value;

    const mes = mesCampo.value;

    /*
    =============================================
    VALIDAÇÕES
    =============================================
    */

    if (!modeloId || !data || !horario || !mes) {

        mostrarToast(
            "Preencha todos os campos.",
            "warning"
        );

        return;
    }

    if (!data.startsWith(mes + "-")) {

        mostrarToast(
            "A data deve pertencer ao mês selecionado.",
            "warning"
        );

        return;
    }

    if (botao.disabled) return;

    /*
    =============================================
    SALVAR NO GOOGLE SHEETS
    =============================================
    */

    try {

        carregamentoBotaoEvento(botao, true);

        console.log("SALVANDO EVENTO EXTRA:", {
            mes,
            modeloId,
            data,
            horario
        });

        const resposta = await adicionarEventoSheets({

            mes,
            modeloId,
            data,
            horario

        });

        if (!resposta || resposta.success !== true) {

            throw new Error(
                resposta?.message ||
                "O Google Sheets não confirmou o salvamento."
            );

        }

        console.log(
            "EVENTO EXTRA SALVO:",
            resposta
        );

        /*
        =========================================
        ATUALIZAR AGENDA
        =========================================
        */

        await carregarAgendaMes(mes);

        /*
        =========================================
        FECHAR MODAL
        =========================================
        */

        const modalElement = document.getElementById(
            "modalAdicionarEvento"
        );

        if (modalElement) {

            bootstrap.Modal.getOrCreateInstance(
                modalElement
            ).hide();

        }

        /*
        =========================================
        LIMPAR CAMPOS
        =========================================
        */

        modeloCampo.value = "";

        dataCampo.value = "";

        horarioCampo.value = "";

        mostrarToast(
            "Evento cadastrado com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error(
            "ERRO AO SALVAR EVENTO EXTRA:",
            erro
        );

        mostrarToast(
            erro.message || "Erro ao salvar evento.",
            "danger"
        );

    } finally {

        carregamentoBotaoEvento(botao, false);

    }

}


/*
=================================================
GERAR AGENDA MENSAL
=================================================
*/

async function gerarAgendaMes() {

    const mes = document.getElementById(
        "mesAgenda"
    ).value;

    if (!mes) {
        mostrarToast(
            "Selecione um mês.",
            "warning"
        );
        return;
    }

    const botao = document.querySelector(
        '[onclick="gerarAgendaMes()"]'
    );

    try {

        if (botao) {
            botao.disabled = true;
            botao.textContent = "Gerando agenda...";
        }

        await gerarAgendaSheetsAPI(mes);

        await carregarAgendaMes(mes);

        mostrarToast(
            "Agenda carregada com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error(
            "ERRO AO GERAR AGENDA:",
            erro
        );

        mostrarToast(
            erro.message || "Erro ao gerar agenda.",
            "danger"
        );

    } finally {

        if (botao) {
            botao.disabled = false;
            botao.textContent = "Gerar Agenda";
        }

    }

}

/*
=================================================
GERADOR DE EVENTOS FIXOS
=================================================
*/

function gerarEventosDiaSemana(
    ano,
    mes,
    diaSemana,
    nome,
    tipo,
    horario
) {

    const ultimoDia = new Date(
        ano,
        mes,
        0
    ).getDate();

    for (let dia = 1; dia <= ultimoDia; dia++) {

        const data = new Date(
            ano,
            mes - 1,
            dia
        );

        if (data.getDay() !== diaSemana) {

            continue;

        }

        const dataFormatada = [
            ano,
            String(mes).padStart(2, "0"),
            String(dia).padStart(2, "0")
        ].join("-");

        eventosMock.push({

            id: gerarIdEvento(),

            nome,

            tipo,

            data: dataFormatada,

            horario,

            observacao: "",

            fixo: true

        });

    }

}



/*
=================================================
AGENDA MENSAL
=================================================
*/

function renderAgendaMensal() {

    const agenda =
        document.getElementById("agenda-mensal");

    if (!agenda) return;

    if (!eventosMock.length) {

        agenda.innerHTML = `
            <p class="text-muted">
                Nenhum evento encontrado.
            </p>
        `;

        return;

    }

    const ordenados = [...eventosMock].sort(
        (a, b) =>
            a.data.localeCompare(b.data) ||
            a.horario.localeCompare(b.horario)
    );

    agenda.innerHTML = ordenados.map(evento => `

        <div class="event-card mb-3 p-3 border rounded">

            <div class="row align-items-center g-2">

                <div class="col-md-3">

                    <strong>
                        ${formatarDataEvento(evento.data)}
                    </strong>

                </div>

                <div class="col-md-4">

                    <strong>
                        ${escaparHTML(evento.nome)}
                    </strong>

                    <br>

                    <span class="badge ${
                        evento.fixo
                            ? "bg-primary"
                            : "bg-secondary"
                    }">

                        ${
                            evento.fixo
                                ? "Fixo"
                                : "Extra"
                        }

                    </span>

                </div>

                <div class="col-md-2">

                    <i class="bi bi-clock"></i>

                    ${escaparHTML(evento.horario)}

                </div>

                <div class="col-md-3 text-end">

                    <button
                        class="btn btn-warning btn-sm me-1"
                        onclick="editarEventoAgenda(${evento.id})"
                        title="Editar evento">

                        <i class="bi bi-pencil"></i>

                    </button>

                    <button
                        class="btn btn-danger btn-sm"
                        onclick="removerEventoAgenda(${evento.id})"
                        title="Excluir evento">

                        <i class="bi bi-trash"></i>

                    </button>

                </div>

            </div>

        </div>

    `).join("");

}

/*
=================================================
MODAL EDITAR EVENTO
=================================================
*/

function renderModalEditarEvento() {

    return `

    <div
        class="modal fade"
        id="modalEditarEvento"
        tabindex="-1">

        <div class="modal-dialog">

            <div class="modal-content">

                <div class="modal-header">

                    <h5 class="modal-title">
                        Editar Evento
                    </h5>

                    <button
                        class="btn-close"
                        data-bs-dismiss="modal">
                    </button>

                </div>

                <div class="modal-body">

                    <input
                        type="hidden"
                        id="eventoEditando">

                    <div class="mb-3">

                        <label class="form-label">
                            Nome
                        </label>

                        <input
                            id="editarNomeEvento"
                            class="form-control">

                    </div>

                    <div class="mb-3">

                        <label class="form-label">
                            Data
                        </label>

                        <input
                            type="date"
                            id="editarDataEvento"
                            class="form-control">

                    </div>

                    <div class="mb-3">

                        <label class="form-label">
                            Horário
                        </label>

                        <input
                            type="time"
                            id="editarHorarioEvento"
                            class="form-control">

                    </div>

                    <div class="mb-3">

                        <label class="form-label">
                            Observação
                        </label>

                        <textarea
                            id="editarObservacaoEvento"
                            class="form-control">
                        </textarea>

                    </div>

                </div>

                <div class="modal-footer">

                    <button
                        class="btn btn-secondary"
                        data-bs-dismiss="modal">

                        Cancelar

                    </button>

                    <button
                        type="button"
                        class="btn btn-success"
                        id="btnSalvarEdicaoEvento"
                        onclick="salvarEdicaoEvento()">

                        Salvar

                    </button>

                </div>

            </div>

        </div>

    </div>

    `;

}

/*
=================================================
EDITAR OCORRÊNCIA
=================================================
*/

function editarEventoAgenda(id) {

    const evento = eventosMock.find(
        e => Number(e.id) === Number(id)
    );

    if (!evento) return;

    document.getElementById(
        "eventoEditando"
    ).value = evento.id;

    document.getElementById(
        "editarNomeEvento"
    ).value = evento.nome;

    document.getElementById(
        "editarDataEvento"
    ).value = evento.data;

    document.getElementById(
        "editarHorarioEvento"
    ).value = evento.horario;

    document.getElementById(
        "editarObservacaoEvento"
    ).value = evento.observacao || "";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalEditarEvento")
    ).show();

}

/*
=================================================
SALVAR EDIÇÃO DA OCORRÊNCIA
=================================================
*/

async function salvarEdicaoEvento() {

    const idCampo = document.getElementById(
        "eventoEditando"
    );

    const nomeCampo = document.getElementById(
        "editarNomeEvento"
    );

    const dataCampo = document.getElementById(
        "editarDataEvento"
    );

    const horarioCampo = document.getElementById(
        "editarHorarioEvento"
    );

    const observacaoCampo = document.getElementById(
        "editarObservacaoEvento"
    );

    const botao = document.getElementById(
        "btnSalvarEdicaoEvento"
    );

    if (
        !idCampo ||
        !nomeCampo ||
        !dataCampo ||
        !horarioCampo ||
        !observacaoCampo ||
        !botao
    ) {

        mostrarToast(
            "Erro ao localizar os campos de edição.",
            "danger"
        );

        return;
    }

    const id = idCampo.value;

    const nome = nomeCampo.value.trim();

    const data = dataCampo.value;

    const horario = horarioCampo.value;

    const observacao = observacaoCampo.value.trim();

    /*
    =============================================
    VALIDAÇÕES
    =============================================
    */

    if (!id || !nome || !data || !horario) {

        mostrarToast(
            "Preencha os campos obrigatórios.",
            "warning"
        );

        return;
    }

    if (
        mesAgendaAtual &&
        !data.startsWith(mesAgendaAtual + "-")
    ) {

        mostrarToast(
            "A data deve pertencer ao mês da agenda.",
            "warning"
        );

        return;
    }

    if (botao.disabled) return;

    /*
    =============================================
    ATUALIZAR GOOGLE SHEETS
    =============================================
    */

    try {

        carregamentoBotaoEvento(botao, true);

        console.log("ATUALIZANDO EVENTO:", {

            id,
            nome,
            data,
            horario,
            observacao

        });

        const resposta = await atualizarEventoSheets({

            id,
            nome,
            data,
            horario,
            observacao

        });

        if (!resposta || resposta.success !== true) {

            throw new Error(
                resposta?.message ||
                "O Google Sheets não confirmou a atualização."
            );

        }

        console.log(
            "EVENTO ATUALIZADO:",
            resposta
        );

        /*
        =========================================
        RECARREGAR AGENDA
        =========================================
        */

        await carregarAgendaMes(mesAgendaAtual);

        /*
        =========================================
        FECHAR MODAL
        =========================================
        */

        const modalElement = document.getElementById(
            "modalEditarEvento"
        );

        if (modalElement) {

            bootstrap.Modal.getOrCreateInstance(
                modalElement
            ).hide();

        }

        mostrarToast(
            "Evento atualizado com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error(
            "ERRO AO ATUALIZAR EVENTO:",
            erro
        );

        mostrarToast(
            erro.message || "Erro ao atualizar evento.",
            "danger"
        );

    } finally {

        carregamentoBotaoEvento(botao, false);

    }

}

/*
=================================================
REMOVER OCORRÊNCIA
=================================================
*/

async function removerEventoAgenda(id) {

    const evento = eventosMock.find(
        e => String(e.id) === String(id)
    );

    if (!evento) return;

    if (!confirm(
        `Remover "${evento.nome}" desta agenda?`
    )) {
        return;
    }

    try {

        await removerEventoSheets(id);

        await carregarAgendaMes(mesAgendaAtual);

        mostrarToast(
            "Evento removido da agenda!",
            "success"
        );

    } catch (erro) {

        console.error(erro);

        mostrarToast(
            "Erro ao remover evento.",
            "danger"
        );

    }

}

/*
=================================================
PERSISTÊNCIA LOCAL DA AGENDA
=================================================
*/

function obterTodasAgendasSalvas() {

    try {

        return JSON.parse(
            localStorage.getItem(EVENTOS_STORAGE_KEY)
        ) || {};

    } catch (erro) {

        console.error(erro);

        return {};

    }

}

/*
=================================================
SALVAR AGENDA LOCAL
=================================================
*/

function salvarAgendaLocal() {

    if (!mesAgendaAtual) return;

    const agendas = obterTodasAgendasSalvas();

    agendas[mesAgendaAtual] = eventosMock;

    localStorage.setItem(
        EVENTOS_STORAGE_KEY,
        JSON.stringify(agendas)
    );

}

/*
=================================================
CARREGAR AGENDA SALVA
=================================================
*/

function carregarAgendaSalva() {

    const campoMes =
        document.getElementById("mesAgenda");

    if (!campoMes) return;

    const mes = campoMes.value;

    mesAgendaAtual = mes;

    const agendas = obterTodasAgendasSalvas();

    if (Array.isArray(agendas[mes])) {

        eventosMock = agendas[mes];

    } else {

        eventosMock = [];

    }

    renderAgendaMensal();

}
/*
=================================================
CARREGAR AGENDA MENSAL DO GOOGLE SHEETS
=================================================
*/

async function carregarAgendaMes(mes) {

    const container = document.getElementById(
        "agenda-mensal"
    );

    try {

        if (container) {

            container.innerHTML = `
                <div class="text-center p-4">

                    <span
                        class="spinner-border spinner-border-sm me-2"
                        role="status">
                    </span>

                    Carregando agenda...

                </div>
            `;

        }

        const resposta = await carregarAgendaSheets(mes);
        console.log("RESPOSTA GOOGLE SHEETS:", resposta);
        mesAgendaAtual = mes;

        eventosMock = resposta.eventos || [];
        console.log("EVENTOS CARREGADOS:", eventosMock);
        console.log("TOTAL DE EVENTOS:", eventosMock.length);
        console.log("MÊS CONSULTADO:", mes);
        renderAgendaMensal();

    } catch (erro) {

        console.error(
            "ERRO AO CARREGAR AGENDA:",
            erro
        );

        mostrarToast(
            erro.message || "Erro ao carregar agenda mensal.",
            "danger"
        );

    }

}