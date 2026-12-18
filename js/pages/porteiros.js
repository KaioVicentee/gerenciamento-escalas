/* Porteiros: tela, cadastro, edicao e desativacao logica via Google Sheets. */
let porteirosMock = [];
let porteirosOcupado = false;

function escaparPorteiroHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
        '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    })[c]);
}
function avisoPorteiro(texto, tipo = 'danger') {
    if (typeof mostrarToast === 'function') mostrarToast(texto, tipo);
    else alert(texto);
}
function porteirosPage() {

    return `

    <div class="page">

        <!-- CABEÇALHO -->

        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

            <div>
                <h3 class="mb-1">Porteiros</h3>

                <p class="text-muted mb-0">
                    Cadastro de irmãos e irmãs
                </p>
            </div>

            <button
                type="button"
                class="btn btn-success"
                onclick="abrirModalPorteiro()">

                <i class="bi bi-person-plus"></i>
                Novo Porteiro

            </button>

        </div>


        <!-- ESTATÍSTICAS -->

        <div class="dashboard-cards mb-4">

            <div class="dashboard-card">

                <h3 id="totalPorteiros">0</h3>

                <span>
                    Total Cadastrado
                </span>

            </div>

            <div class="dashboard-card">

                <h3 id="porteirosAtivos">0</h3>

                <span>
                    Porteiros Ativos
                </span>

            </div>

            <div class="dashboard-card">

                <h3 id="porteirosInativos">0</h3>

                <span>
                    Porteiros Inativos
                </span>

            </div>

            <div class="dashboard-card">

                <h3 id="totalIrmaos">0</h3>

                <span>
                    Irmãos
                </span>

            </div>

            <div class="dashboard-card">

                <h3 id="totalIrmas">0</h3>

                <span>
                    Irmãs
                </span>

            </div>

        </div>


        <!-- FILTROS -->

        <div class="card-custom mb-4">

            <div class="row g-3">

                <div class="col-md-6">

                    <label
                        for="filtroNome"
                        class="form-label">

                        Buscar por nome

                    </label>

                    <input
                        id="filtroNome"
                        class="form-control"
                        placeholder="Digite o nome..."
                        oninput="filtrarPorteiros()">

                </div>

                <div class="col-md-4">

                    <label
                        for="filtroStatusPorteiro"
                        class="form-label">

                        Situação

                    </label>

                    <select
                        id="filtroStatusPorteiro"
                        class="form-select"
                        onchange="renderPorteirosTabela()">

                        <option value="ativos">
                            Ativos
                        </option>

                        <option value="inativos">
                            Inativos
                        </option>

                        <option value="todos">
                            Todos
                        </option>

                    </select>

                </div>
                <div class="col-md-4">
                <label
                    for="filtroTipoPorteiro"
                    class="form-label">
                     Irmão / Irmã
                     </label>
                     <select
                         id="filtroTipoPorteiro"
                         class="form-select"
                         onchange="filtrarPorteiros()">
                         <option value="todos">
                            Todos
                        </option>
                        <option value="irmao">
                            Irmão
                        </option>
                        <option value="irma">
                            Irmã
                        </option>
                    </select>
                </div>
                <!-- FILTRO LOCAL DE ATUAÇÃO -->
                <div class="col-md-4">
                    <label
                        for="filtroLocalPorteiro"
                        class="form-label">
                        Local de Atuação
                        </label>
                        <select
                            id="filtroLocalPorteiro"
                            class="form-select"
                            onchange="filtrarPorteiros()">
                            <option value="todos">Todos</option>
                            <option value="porta">Porta</option>
                            <option value="sanitario">Sanitário</option>
                            <option value="porta_rjm">Porta RJM</option>
                            <option value="sanitario_rjm">Sanitário RJM</option>
                        </select>
                </div>



            </div>

        </div>


        <!-- TABELA DE PORTEIROS -->

        <div class="card-custom">

            <div class="table-responsive">

                <table class="table table-hover align-middle">

                    <thead>

                        <tr>
                            <th>Nome</th>

                            <th>Irmão / Irmã</th>

                            <th>Local de Atuação</th>

                            <th>Observação</th>

                            <th>Status</th>

                            <th class="text-center">
                                Ações
                            </th>
                        </tr>

                    </thead>

                    <tbody id="porteiros-table-body">

                        <tr>

                            <td colspan="6">

                                Carregando...

                            </td>

                        </tr>

                    </tbody>

                </table>

            </div>

        </div>

    </div>

    ${renderModalPorteiro()}

    `;

}

function renderModalPorteiro() {
    return `
    <div class="modal fade" id="porteiroModal" tabindex="-1" aria-labelledby="tituloModalPorteiro" aria-hidden="true">
      <div class="modal-dialog"><div class="modal-content">
        <div class="modal-header"><h5 class="modal-title" id="tituloModalPorteiro">Novo Porteiro</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>
        <div class="modal-body">
          <input type="hidden" id="porteiroEditandoId">
          <div class="mb-3"><label class="form-label" for="porteiroNome">Nome</label>
            <input id="porteiroNome" type="text" class="form-control" maxlength="120"></div>
          <div class="mb-3"><label class="form-label" for="porteiroTipo">Irmão / Irmã</label>
            <select id="porteiroTipo" class="form-select"><option value="irmao">Irmão</option><option value="irma">Irmã</option></select></div>
          <div class="mb-3"><label class="form-label" for="porteiroObservacao">Observação</label>
            <textarea id="porteiroObservacao" class="form-control" rows="3"></textarea></div>
            <fieldset class="mb-3">
                <legend class="fs-6">
                    Local de Atuação
                </legend>
                <p class="small text-muted">
                    Selecione os locais em que o porteiro pode atuar.
                </p>
            <div class="form-check">
                 <input
                    class="form-check-input local-atuacao-check"
                    type="checkbox"
                    value="porta"
                    id="local-porta">
                <label class="form-check-label" for="local-porta">
                    Porta
                </label>
            </div>
            <div class="form-check">
                <input
                    class="form-check-input local-atuacao-check"
                    type="checkbox"
                    value="sanitario"
                    id="local-sanitario">
                <label
                    class="form-check-label"
                    for="local-sanitario">
                    Sanitário
                </label>
            </div>

            <div class="form-check">
                <input
                    class="form-check-input local-atuacao-check"
                    type="checkbox"
                    value="porta_rjm"
                    id="local-porta-rjm">
                <label
                    class="form-check-label"
                    for="local-porta-rjm">
                    Porta RJM
                </label>
            </div>
            <div class="form-check">
                <input
                    class="form-check-input local-atuacao-check"
                    type="checkbox"
                    value="sanitario_rjm"
                    id="local-sanitario-rjm">
                <label
                    class="form-check-label"
                    for="local-sanitario-rjm">
                        Sanitário RJM
                </label>
            </div>
          </fieldset>





          <fieldset><legend class="fs-6">Disponibilidade</legend>
            <p class="small text-muted">Nenhuma opção marcada significa sem restrição cadastrada.</p>
            ${[['quinta','Quinta-feira'],['sabado','Sábado'],['domingo','Domingo'],['rjm','RJM']].map(([valor,rotulo]) => `
              <div class="form-check"><input class="form-check-input disponibilidade-check" type="checkbox" value="${valor}" id="disp-${valor}">
                <label class="form-check-label" for="disp-${valor}">${rotulo}</label></div>`).join('')}
          </fieldset>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
          <button type="button" class="btn btn-success" id="btnSalvarPorteiro" onclick="salvarPorteiro()">Salvar</button></div>
      </div></div>
    </div>`;
}

async function initPorteiros() {
    const tbody = document.getElementById('porteiros-table-body');
    if (tbody) tbody.innerHTML = '<tr><td colspan="5" class="text-center">Carregando porteiros...</td></tr>';
    try {
        porteirosMock = await carregarPorteirosSheets();
        renderPorteirosTabela();
    } catch (erro) {
        console.error('Falha ao carregar porteiros:', erro);
        if (tbody?.isConnected) tbody.innerHTML = '<tr><td colspan="5" class="text-danger">Não foi possível carregar os dados.</td></tr>';
        avisoPorteiro('Erro ao carregar porteiros.');
    }
}
function renderTipoPorteiro(tipo) {
    if (tipo === 'irmao') return '<span class="badge-irmao">Irmão</span>';
    if (tipo === 'irma') return '<span class="badge-irma">Irmã</span>';
    return '-';
}

/*
=================================================
LOCAIS DE ATUAÇÃO
=================================================
*/

const LOCAIS_ATUACAO_PORTEIRO = {

    porta: "Porta",

    sanitario: "Sanitário",

    porta_rjm: "Porta RJM",

    sanitario_rjm: "Sanitário RJM"

};


/*
=================================================
NORMALIZAR LOCAIS
=================================================
*/

function normalizarLocaisPorteiro(valor) {

    if (Array.isArray(valor)) {

        return valor.filter(
            local => LOCAIS_ATUACAO_PORTEIRO[local]
        );

    }

    if (typeof valor === "string") {

        try {

            const dados = JSON.parse(valor);

            return normalizarLocaisPorteiro(dados);

        } catch (erro) {

            return [];

        }

    }

    return [];

}


/*
=================================================
EXIBIR LOCAIS
=================================================
*/

function renderLocaisPorteiro(locais) {

    const lista = normalizarLocaisPorteiro(locais);

    if (!lista.length) {

        return `
            <span class="text-muted">
                Não informado
            </span>
        `;

    }

    return lista.map(local => {

        const nome = LOCAIS_ATUACAO_PORTEIRO[local];

        return `
            <span class="badge bg-primary me-1 mb-1">
                ${nome}
            </span>
        `;

    }).join("");

}

/*
=================================================
RENDERIZAR TABELA DE PORTEIROS
=================================================
*/

function renderPorteirosTabela() {

    atualizarEstatisticasPorteiros();

    const tbody = document.getElementById(
        "porteiros-table-body"
    );

    if (!tbody) return;


    const status = document.getElementById(
        "filtroStatusPorteiro"
    )?.value || "ativos";


    const tipo = document.getElementById(
        "filtroTipoPorteiro"
    )?.value || "todos";


    const local = document.getElementById(
        "filtroLocalPorteiro"
    )?.value || "todos";


    const termo = (
        document.getElementById("filtroNome")?.value || ""
    ).trim().toLocaleLowerCase("pt-BR");


    const lista = porteirosMock.filter(p => {

        const ativo = p.ativo === true;


        // FILTRO STATUS

        const correspondeStatus =

            status === "todos" ||

            (
                status === "ativos"
                    ? ativo
                    : !ativo
            );


        // FILTRO NOME

        const correspondeNome =

            String(p.nome ?? "")
                .toLocaleLowerCase("pt-BR")
                .includes(termo);


        // FILTRO IRMÃO / IRMÃ

        const correspondeTipo =

            tipo === "todos" ||

            p.irmao_irma === tipo;


        // FILTRO LOCAL DE ATUAÇÃO

        const locais = normalizarLocaisPorteiro(
            p.local_atuacao
        );

        const correspondeLocal =

            local === "todos" ||

            locais.includes(local);


        return (

            correspondeStatus &&

            correspondeNome &&

            correspondeTipo &&

            correspondeLocal

        );

    });


    if (!lista.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="text-center text-muted">

                    Nenhum porteiro encontrado.

                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML = lista.map(p => {

        const id = escaparPorteiroHTML(p.id);

        const ativo = p.ativo === true;

        return `

            <tr>

                <td>
                    ${escaparPorteiroHTML(p.nome)}
                </td>


                <td>
                    ${renderTipoPorteiro(p.irmao_irma)}
                </td>


                <td>
                    ${renderLocaisPorteiro(p.local_atuacao)}
                </td>


                <td>
                    ${escaparPorteiroHTML(p.observacao || "-")}
                </td>


                <td>

                    <span class="badge ${
                        ativo
                            ? "bg-success"
                            : "bg-secondary"
                    }">

                        ${ativo ? "Ativo" : "Inativo"}

                    </span>

                </td>


                <td class="text-center text-nowrap">

                    <button
                        type="button"
                        class="btn btn-sm btn-warning me-1"
                        data-id="${id}"
                        onclick="editarPorteiro(this.dataset.id)"
                        aria-label="Editar porteiro">

                        <i class="bi bi-pencil"></i>

                    </button>


                    <button
                        type="button"
                        class="btn btn-sm ${
                            ativo
                                ? "btn-danger"
                                : "btn-success"
                        }"
                        data-id="${id}"
                        onclick="alterarStatusPorteiro(this.dataset.id, this)"
                        aria-label="${
                            ativo
                                ? "Desativar"
                                : "Reativar"
                        } porteiro">

                        <i class="bi ${
                            ativo
                                ? "bi-person-x"
                                : "bi-person-check"
                        }"></i>

                    </button>

                </td>

            </tr>

        `;

    }).join("");

}

function filtrarPorteiros() { renderPorteirosTabela(); }

function abrirModalPorteiro() {
        document.querySelectorAll(
                "#porteiroModal .local-atuacao-check"
                ).forEach(c => {
                    c.checked = false;
            });
    if (porteirosOcupado) return;
    document.getElementById('porteiroEditandoId').value = '';
    document.getElementById('porteiroNome').value = '';
    document.getElementById('porteiroTipo').value = 'irmao';
    document.getElementById('porteiroObservacao').value = '';
    document.querySelectorAll('#porteiroModal .disponibilidade-check').forEach(c => c.checked = false);
    document.getElementById('tituloModalPorteiro').textContent = 'Novo Porteiro';
    bootstrap.Modal.getOrCreateInstance(document.getElementById('porteiroModal')).show();
}

/*
=================================================
NORMALIZAR LISTAS PARA EDIÇÃO
=================================================
*/

function normalizarListaEdicaoPorteiro(valor) {

    if (Array.isArray(valor)) {
        return valor;
    }

    if (!valor) {
        return [];
    }

    if (typeof valor === "string") {

        try {

            const lista = JSON.parse(valor);

            return Array.isArray(lista)
                ? lista
                : [];

        } catch (erro) {

            return [];

        }

    }

    return [];

}

/*
=================================================
EDITAR PORTEIRO
=================================================
*/

function editarPorteiro(id) {

    if (porteirosOcupado) return;

    try {

        console.log("EDITANDO PORTEIRO ID:", id);

        const porteiro = porteirosMock.find(
            p => String(p.id) === String(id)
        );

        if (!porteiro) {
            throw new Error(
                "Porteiro não encontrado: " + id
            );
        }

        const modal = document.getElementById(
            "porteiroModal"
        );

        if (!modal) {
            throw new Error(
                "Modal de porteiros não encontrado."
            );
        }

        /*
        =========================================
        PREENCHER DADOS
        =========================================
        */

        document.getElementById(
            "porteiroEditandoId"
        ).value = porteiro.id;

        document.getElementById(
            "porteiroNome"
        ).value = porteiro.nome || "";

        document.getElementById(
            "porteiroTipo"
        ).value = porteiro.irmao_irma || "irmao";

        document.getElementById(
            "porteiroObservacao"
        ).value = porteiro.observacao || "";


        /*
        =========================================
        DISPONIBILIDADE
        =========================================
        */

        const disponibilidade =
            normalizarListaEdicaoPorteiro(
                porteiro.disponibilidade
            );

        modal.querySelectorAll(
            ".disponibilidade-check"
        ).forEach(campo => {

            campo.checked = disponibilidade.includes(
                campo.value
            );

        });


        /*
        =========================================
        LOCAL DE ATUAÇÃO
        =========================================
        */

        const locais =
            normalizarListaEdicaoPorteiro(
                porteiro.local_atuacao
            );

        modal.querySelectorAll(
            ".local-atuacao-check"
        ).forEach(campo => {

            campo.checked = locais.includes(
                campo.value
            );

        });


        /*
        =========================================
        TÍTULO DO MODAL
        =========================================
        */

        document.getElementById(
            "tituloModalPorteiro"
        ).textContent = "Editar Porteiro";


        /*
        =========================================
        ABRIR MODAL
        =========================================
        */

        bootstrap.Modal.getOrCreateInstance(
            modal
        ).show();

    } catch (erro) {

        console.error(
            "ERRO AO EDITAR PORTEIRO:",
            erro
        );

        avisoPorteiro(erro.message);

    }

}
/*
=================================================
SALVAR PORTEIRO
=================================================
*/

async function salvarPorteiro() {

    if (porteirosOcupado) return;

    const id = document.getElementById(
        "porteiroEditandoId"
    ).value;

    const nome = document.getElementById(
        "porteiroNome"
    ).value.trim();

    const irmao_irma = document.getElementById(
        "porteiroTipo"
    ).value;

    const observacao = document.getElementById(
        "porteiroObservacao"
    ).value.trim();


    /*
    =============================================
    VALIDAÇÕES
    =============================================
    */

    if (!nome) {

        return avisoPorteiro(
            "Informe o nome do porteiro."
        );

    }

    if (!["irmao", "irma"].includes(irmao_irma)) {

        return avisoPorteiro(
            "Selecione Irmão ou Irmã."
        );

    }


    /*
    =============================================
    LOCALIZAR CADASTRO EXISTENTE
    =============================================
    */

    const anterior = id === ""
        ? null
        : porteirosMock.find(
            p => String(p.id) === id
        );

    if (id !== "" && !anterior) {

        return avisoPorteiro(
            "Porteiro não encontrado."
        );

    }


    /*
    =============================================
    DISPONIBILIDADE
    =============================================
    */

    const disponibilidade = [

        ...document.querySelectorAll(
            "#porteiroModal .disponibilidade-check:checked"
        )

    ].map(c => c.value);


    /*
    =============================================
    LOCAL DE ATUAÇÃO
    =============================================
    */

    const local_atuacao = [

        ...document.querySelectorAll(
            "#porteiroModal .local-atuacao-check:checked"
        )

    ].map(c => c.value);


    const locaisPermitidos = [

        "porta",
        "sanitario",
        "porta_rjm",
        "sanitario_rjm"

    ];


    // Evita enviar valores inesperados.

    if (
        local_atuacao.some(
            local => !locaisPermitidos.includes(local)
        )
    ) {

        return avisoPorteiro(
            "Local de atuação inválido."
        );

    }


    /*
    =============================================
    PREPARAR DADOS
    =============================================
    */

    const dados = {

        nome,

        irmao_irma,

        observacao,

        disponibilidade,

        local_atuacao,

        ativo: anterior
            ? anterior.ativo === true
            : true

    };


    // Preserva o ID na edição.

    if (anterior) {

        dados.id = anterior.id;

    }


    /*
    =============================================
    SALVAR NO GOOGLE SHEETS
    =============================================
    */

    const botao = document.getElementById(
        "btnSalvarPorteiro"
    );

    porteirosOcupado = true;

    botao.disabled = true;

    botao.innerHTML = `
        <span
            class="spinner-border spinner-border-sm me-2"
            aria-hidden="true">
        </span>
        Salvando...
    `;


    try {

        const resposta = anterior
            ? await atualizarPorteiroSheets(dados)
            : await salvarPorteiroSheets(dados);


        if (resposta?.success !== true) {

            throw new Error(
                resposta?.message ||
                "Gravação não confirmada."
            );

        }


        /*
        =========================================
        ATUALIZAR LISTA
        =========================================
        */

        porteirosMock = await carregarPorteirosSheets();

        renderPorteirosTabela();


        /*
        =========================================
        FECHAR MODAL
        =========================================
        */

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById(
                "porteiroModal"
            )
        ).hide();


        avisoPorteiro(

            anterior
                ? "Porteiro atualizado com sucesso!"
                : "Porteiro cadastrado com sucesso!",

            "success"

        );


    } catch (erro) {

        console.error(
            "Falha ao salvar porteiro:",
            erro
        );

        avisoPorteiro(
            "Não foi possível confirmar o salvamento. Verifique a planilha antes de tentar novamente."
        );


    } finally {

        porteirosOcupado = false;

        if (botao.isConnected) {

            botao.disabled = false;

            botao.textContent = "Salvar";

        }

    }

}

async function alterarStatusPorteiro(id, botao) {
    if (porteirosOcupado) return;
    const p = porteirosMock.find(p => String(p.id) === String(id));
    if (!p) return avisoPorteiro('Porteiro não encontrado.');
    const ativo = p.ativo === true;
    if (!confirm(`${ativo ? 'Desativar' : 'Reativar'} ${p.nome}?`)) return;
    porteirosOcupado = true;
    const original = botao.innerHTML;
    botao.disabled = true;
    botao.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span><span class="visually-hidden">${ativo ? 'Desativando' : 'Reativando'}...</span>`;
    try {
        const resposta = ativo ? await excluirPorteiroSheets(p.id) : await reativarPorteiroSheets(p.id);
        if (resposta?.success !== true) throw new Error(resposta?.message || 'Operação não confirmada.');
        porteirosMock = await carregarPorteirosSheets();
        renderPorteirosTabela();
        avisoPorteiro(ativo ? 'Porteiro desativado com sucesso!' : 'Porteiro reativado com sucesso!', 'success');
    } catch (erro) {
        console.error('Falha na alteração do status:', erro);
        avisoPorteiro('Não foi possível confirmar a alteração. Verifique o Google Sheets.');
    } finally {
        porteirosOcupado = false;
        if (botao.isConnected) { botao.disabled = false; botao.innerHTML = original; }
    }
}
// Compatibilidade com botoes antigos; desativa, nao remove a linha.
function excluirPorteiro(id) { return alterarStatusPorteiro(id, document.querySelector(`button[data-id="${CSS.escape(String(id))}"][aria-label="Desativar porteiro"]`)); }

/* API: manter estas funcoes AQUI ou no googleSheets.js, nao duplicar nos dois arquivos. */
async function requisicaoPorteiros(action, parametros = {}) {
    const resposta = await fetch(API_URL, {
        method: 'POST', redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, ...parametros })
    });
    if (!resposta.ok) throw new Error('Erro de comunicação com o servidor.');
    const resultado = await resposta.json();
    if (resultado?.success !== true) throw new Error(resultado?.message || 'Erro na operação.');
    return resultado;
}
async function carregarPorteirosSheets() {
    const resposta = await fetch(`${API_URL}?action=porteiros`);
    if (!resposta.ok) throw new Error('Erro ao carregar porteiros.');
    const dados = await resposta.json();
    if (!Array.isArray(dados)) throw new Error(dados?.message || 'Resposta inválida.');
    return dados;
}
async function salvarPorteiroSheets(dados) { return requisicaoPorteiros('salvarPorteiro', { dados }); }
async function atualizarPorteiroSheets(dados) { return requisicaoPorteiros('atualizarPorteiro', { dados }); }
async function excluirPorteiroSheets(id) { return requisicaoPorteiros('excluirPorteiro', { id }); }
async function reativarPorteiroSheets(id) { return requisicaoPorteiros('reativarPorteiro', { id }); }
/*
=================================================
ESTATÍSTICAS DOS PORTEIROS
=================================================
*/

function atualizarEstatisticasPorteiros() {

    const total = porteirosMock.length;

    const ativos = porteirosMock.filter(
        p => p.ativo === true
    );

    const inativos = porteirosMock.filter(
        p => p.ativo === false
    );

    const irmaos = ativos.filter(
        p => p.irmao_irma === "irmao"
    );

    const irmas = ativos.filter(
        p => p.irmao_irma === "irma"
    );

    const estatisticas = {

        totalPorteiros: total,

        porteirosAtivos: ativos.length,

        porteirosInativos: inativos.length,

        totalIrmaos: irmaos.length,

        totalIrmas: irmas.length

    };

    Object.entries(estatisticas).forEach(
        ([id, valor]) => {

            const elemento =
                document.getElementById(id);

            if (elemento) {
                elemento.textContent = valor;
            }

        }
    );

}