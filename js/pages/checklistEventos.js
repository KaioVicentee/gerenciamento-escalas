const ITENS_CHECKLIST = [
    "Porteiros (irmãos)",
    "Aux. Portas (irmãs)",
    "Sanitário irmãos",
    "Sanitário irmãs",
    "Estacionamento",
    "Som",
    "Cozinha",
    "Alimentação",
    "Copos de Água",
    "Voluntários P/ Servir",
    "Compradores",
    "Livro Voluntários",
    "Horário Ar Condicionado",
    "Libras",
    "Projetor"
];

let eventoChecklistAtual = null;
let dadosChecklistAtual = [];

function escaparChecklist(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[caractere]));
}

async function abrirChecklistEvento(id) {

    const evento = eventosMock.find(
        e => String(e.id) === String(id)
    );

    if (!evento || evento.tipo !== "extra") return;

    eventoChecklistAtual = evento.id;

    document.getElementById("nomeEventoChecklist").textContent =
        evento.nome;

    const tbody = document.getElementById("listaChecklistEvento");

    tbody.innerHTML = `
        <tr>
            <td colspan="3" class="text-center py-4">
                Carregando checklist...
            </td>
        </tr>
    `;

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalChecklistEvento")
    ).show();

    try {

        const resposta = await carregarChecklistSheets(evento.id);

        if (String(eventoChecklistAtual) !== String(evento.id)) {
            return;
        }

        dadosChecklistAtual = resposta.checklist;

        renderizarChecklistEvento();

    } catch (erro) {

        console.error(erro);

        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="text-danger text-center py-4">
                    Não foi possível carregar o checklist.
                </td>
            </tr>
        `;

        alert(erro.message);

    }
}

function renderizarChecklistEvento() {

    const tbody = document.getElementById("listaChecklistEvento");

    tbody.innerHTML = dadosChecklistAtual.map((registro, index) => `
        <tr>
            <td>${escaparChecklist(registro.item)}</td>

            <td>
                <select
                    class="form-select form-select-sm checklist-status"
                    data-index="${index}">

                    ${["Pendente", "Ok", "Não Aplicável"].map(status => `
                        <option
                            value="${status}"
                            ${registro.status === status ? "selected" : ""}>
                            ${status}
                        </option>
                    `).join("")}

                </select>
            </td>

            <td>
                <input
                    type="text"
                    class="form-control form-control-sm checklist-obs"
                    data-index="${index}"
                    value="${escaparChecklist(registro.observacao)}"
                    placeholder="Observações">
            </td>
        </tr>
    `).join("");
}

async function salvarChecklistEvento() {

    if (eventoChecklistAtual === null) return;

    const linhas = [
        ...document.querySelectorAll(
            "#listaChecklistEvento tr"
        )
    ];

    const checklist = linhas
        .filter(linha =>
            linha.querySelector(".checklist-status") &&
            linha.querySelector(".checklist-obs")
        )
        .map(linha => {

            const status = linha.querySelector(
                ".checklist-status"
            );

            const observacao = linha.querySelector(
                ".checklist-obs"
            );

            const index = Number(status.dataset.index);

            return {
                item: ITENS_CHECKLIST[index],
                status: status.value,
                observacao: observacao.value.trim()
            };

        });

    if (checklist.length === 0) {
        alert("Aguarde o carregamento do checklist.");
        return;
    }

    const botaoSalvar = document.querySelector(
        '#modalChecklistEvento .modal-footer .btn-primary'
    );

    if (botaoSalvar) {
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";
    }

    try {

        await salvarChecklistSheets({
            eventoId: eventoChecklistAtual,
            checklist
        });

        dadosChecklistAtual = checklist;

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalChecklistEvento")
        ).hide();

        alert("Checklist atualizado com sucesso!");

    } catch (erro) {

        console.error(erro);

        alert(
            "Erro ao salvar checklist: " + erro.message
        );

    } finally {

        if (botaoSalvar) {
            botaoSalvar.disabled = false;
            botaoSalvar.innerHTML = `
                <i class="bi bi-save me-1"></i>
                Salvar Checklist
            `;
        }

    }

}