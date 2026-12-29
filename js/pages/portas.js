/*
=================================================
PORTAS PAGE
=================================================
*/

let portaEditandoId = null;

let portasMock = [];

function portasPage() {

    return `

    <div class="page">

        <div class="d-flex justify-content-between align-items-center flex-wrap mb-4">

            <div>

                <h3 class="mb-1">
                    Portas
                </h3>

                <p class="text-muted mb-0">
                    Gerencie as portas disponíveis
                </p>

            </div>

            <button
                class="btn btn-success"
                onclick="novaPorta()">

                <i class="bi bi-plus-circle"></i>

                Nova Porta

            </button>

        </div>

        <div class="card-custom">

            <div class="table-responsive">

                <table class="table table-hover">

                    <thead>

                        <tr>
                            <th>Nome</th>
                            <th>Lado</th>
                            <th>Qtd.</th>
                            <th>Status</th>
                            <th class="text-center">
                                Ações
                            </th>
                        </tr>

                    </thead>

                    <tbody id="portas-table-body">

                    </tbody>

                </table>

            </div>

        </div>

    </div>

    ${renderModalPorta()}

    `;
}


async function initPortas() {

    const tbody = document.getElementById(
        "portas-table-body"
    );

    if (tbody) {

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">

                    <span
                        class="spinner-border spinner-border-sm me-2">
                    </span>

                    Carregando portas...

                </td>
            </tr>
        `;

    }

    try {

        portasMock = await carregarPortasSheets();

        renderTabelaPortas();

    } catch (erro) {

        console.error(erro);

        mostrarToast(
            "Erro ao carregar portas.",
            "danger"
        );

    }

}

/*
=================================================
RENDER TABELA
=================================================
*/

function renderTabelaPortas() {

    const body =
        document.getElementById(
            "portas-table-body"
        );

    if (!body) return;

    body.innerHTML =
        portasMock.map(porta => `

            <tr>

                <td>
                    ${porta.nome}
                </td>

                <td>
                    ${formatarLado(
                        porta.permitido
                    )}
                </td>

                <td>
                    ${porta.quantidade}
                </td>

                <td>
                    ${renderStatus(
                        porta.ativo
                    )}
                </td>

                <td class="text-center">

                    <button
                        class="btn btn-warning btn-sm me-1"
                        onclick="editarPorta(${porta.id})">

                        <i class="bi bi-pencil"></i>

                    </button>

                    <button
                        type="button"
                        class="btn btn-sm ${porta.ativo ? "btn-danger" : "btn-success"}"
                        onclick="alterarStatusPortaCadastro(${Number(porta.id)})">


                        <i class="bi ${porta.ativo ? "bi-person-x" : "bi-person-check"}"></i>

                    </button>

                </td>

            </tr>

        `).join("");

}

/*
=================================================
LADO
=================================================
*/

function formatarLado(lado) {

    switch (lado) {

        case "irmao":

            return `
                <span class="badge-irmao">
                    Irmãos
                </span>
            `;

        case "irma":

            return `
                <span class="badge-irma">
                    Irmãs
                </span>
            `;

        case "ambos":

            return `
                <span class="badge bg-secondary">
                    Ambos
                </span>
            `;

        default:

            return "-";
    }

}

/*
=================================================
STATUS
=================================================
*/

function renderStatus(ativo) {

    return ativo
        ? `
            <span class="badge bg-success">
                Ativa
            </span>
          `
        : `
            <span class="badge bg-danger">
                Inativa
            </span>
          `;
}

/*
=================================================
MODAL
=================================================
*/

function renderModalPorta() {

    return `

    <div
        class="modal fade"
        id="modalPorta"
        tabindex="-1">

        <div class="modal-dialog">

            <div class="modal-content">

                <div class="modal-header">

                    <h5
                        class="modal-title"
                        id="modalPortaTitulo">

                        Nova Porta

                    </h5>

                    <button
                        class="btn-close"
                        data-bs-dismiss="modal">
                    </button>

                </div>

                <div class="modal-body">

                    <div class="mb-3">

                        <label>Nome</label>

                        <input
                            type="text"
                            id="portaNome"
                            class="form-control">

                    </div>

                    <div class="mb-3">

                        <label>Lado</label>

                        <select
                            id="portaLado"
                            class="form-select">

                            <option value="irmao">

                                Irmãos

                            </option>

                            <option value="irma">

                                Irmãs

                            </option>

        
                        </select>

                    </div>

                    <div class="mb-3">

                        <label>
                            Quantidade Porteiros Necessária
                        </label>

                        <input
                            type="number"
                            min="1"
                            value="1"
                            id="portaQuantidade"
                            class="form-control">

                    </div>

                    <div class="mb-3">

                        <label>
                            Observação
                        </label>

                        <textarea
                            id="portaObservacao"
                            class="form-control"></textarea>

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
                        id="btnSalvarPorta"
                        onclick="salvarPorta()">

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
MODAL
=================================================
*/

function abrirModalPorta() {

    const modal = new bootstrap.Modal(
        document.getElementById(
            "modalPorta"
        )
    );

    modal.show();

}

function novaPorta() {

    limparFormularioPorta();

    abrirModalPorta();

}



async function salvarPorta() {

    console.log("Botão Salvar Porta acionado.");

    const nomeCampo = document.getElementById("portaNome");
    const ladoCampo = document.getElementById("portaLado");
    const quantidadeCampo = document.getElementById("portaQuantidade");
    const observacaoCampo = document.getElementById("portaObservacao");
    const botao = document.getElementById("btnSalvarPorta");

    if (
        !nomeCampo ||
        !ladoCampo ||
        !quantidadeCampo ||
        !observacaoCampo ||
        !botao
    ) {
        console.error("Campos do modal não encontrados.");

        mostrarToast(
            "Erro: verifique os IDs do formulário.",
            "danger"
        );

        return;
    }

    const nome = nomeCampo.value.trim();
    const lado = ladoCampo.value;
    const quantidade = Number(quantidadeCampo.value);
    const observacao = observacaoCampo.value.trim();

    if (!nome) {
        mostrarToast("Informe o nome da porta.", "warning");
        return;
    }

    if (!["irmao", "irma", "ambos"].includes(lado)) {
        mostrarToast("Selecione um tipo válido.", "warning");
        return;
    }

    if (!Number.isInteger(quantidade) || quantidade < 1) {
        mostrarToast("Informe uma quantidade válida.", "warning");
        return;
    }

    if (botao.disabled) return;

    const editando = portaEditandoId !== null;

    const dados = {
        nome,
        permitido: lado,
        quantidade,
        observacao
    };

    if (editando) {
        dados.id = portaEditandoId;
    }

    try {

        botao.disabled = true;

        botao.innerHTML = `
            <span
                class="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true">
            </span>
            Salvando...
        `;

        console.log("Enviando dados da porta:", dados);

        const resposta = editando
            ? await atualizarPortaSheets(dados)
            : await salvarPortaSheets(dados);

        console.log("Resposta da API:", resposta);

        if (!resposta || resposta.success !== true) {
            throw new Error(
                resposta?.message ||
                "O Google Sheets não confirmou a gravação."
            );
        }

        portasMock = await carregarPortasSheets();

        renderTabelaPortas();

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalPorta")
        ).hide();

        portaEditandoId = null;

        mostrarToast(
            editando
                ? "Porta atualizada com sucesso!"
                : "Porta cadastrada com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error("ERRO AO SALVAR PORTA:", erro);

        mostrarToast(
            erro.message || "Erro ao salvar porta.",
            "danger"
        );

    } finally {

        botao.disabled = false;
        botao.textContent = "Salvar";

    }
}

function editarPorta(id) {

    const porta = portasMock.find(
        p => String(p.id) === String(id)
    );

    if (!porta) {
        mostrarToast("Porta não encontrada.", "danger");
        return;
    }

    portaEditandoId = porta.id;

    document.getElementById(
        "modalPortaTitulo"
    ).textContent = "Editar Porta";

    document.getElementById(
        "portaNome"
    ).value = porta.nome;

    document.getElementById(
        "portaLado"
    ).value = porta.permitido;

    document.getElementById(
        "portaQuantidade"
    ).value = porta.quantidade;

    document.getElementById(
        "portaObservacao"
    ).value = porta.observacao || "";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalPorta")
    ).show();

}




/*
=================================================
LIMPAR FORMULÁRIO
=================================================
*/

function limparFormularioPorta() {

    portaEditandoId = null;

    document.getElementById(
        "modalPortaTitulo"
    ).textContent =
        "Nova Porta";

    document.getElementById(
        "portaNome"
    ).value = "";

    document.getElementById(
        "portaLado"
    ).value = "irmao";

    document.getElementById(
        "portaQuantidade"
    ).value = 1;

    document.getElementById(
        "portaObservacao"
    ).value = "";

}

async function alterarStatusPortaCadastro(id) {

    const porta = portasMock.find(
        p => String(p.id) === String(id)
    );

    if (!porta) return;

    const ativo = porta.ativo === true;

    const acao = ativo ? "desativar" : "reativar";

    if (!confirm(
        `Deseja ${acao} "${porta.nome}"?`
    )) {
        return;
    }

    try {

        mostrarToast(
            ativo ? "Desativando porta..." : "Reativando porta...",
            "primary"
        );

        const resposta = ativo
            ? await desativarPortaSheets(id)
            : await reativarPortaSheets(id);

        if (resposta.success !== true) {
            throw new Error("Alteração não confirmada.");
        }

        portasMock = await carregarPortasSheets();

        renderTabelaPortas();

        mostrarToast(
            ativo
                ? "Porta desativada com sucesso!"
                : "Porta reativada com sucesso!",
            "success"
        );

    } catch (erro) {

        console.error(erro);

        mostrarToast(
            "Erro ao alterar situação da porta.",
            "danger"
        );

    }

}