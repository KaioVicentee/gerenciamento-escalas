/*
=================================================
EXPORTAR PDF - LAYOUT MODELO EXCEL
=================================================
*/


/*
=================================================
UTILITÁRIOS
=================================================
*/

function pdfIdIgual(a, b) {
    return String(a) === String(b);
}


function pdfRegistroAtivo(registro) {

    return (
        registro.ativo === undefined ||
        registro.ativo === true ||
        String(registro.ativo).toLowerCase() === "true"
    );

}


function pdfNormalizarGrupo(valor) {

    return String(valor || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

}


function pdfPorteiroPertenceGrupo(porteiro, grupo) {

    const valor = pdfNormalizarGrupo(
        porteiro.irmao_irma
    );

    if (grupo === "ambos") {
        return ["irmao", "irmaos", "irma", "irmas"]
            .includes(valor);
    }

    if (grupo === "irmao") {
        return ["irmao", "irmaos"].includes(valor);
    }

    if (grupo === "irma") {
        return ["irma", "irmas"].includes(valor);
    }

    return false;
}


function pdfNomeMes(mes) {

    const nomes = [
        "JANEIRO", "FEVEREIRO", "MARÇO",
        "ABRIL", "MAIO", "JUNHO",
        "JULHO", "AGOSTO", "SETEMBRO",
        "OUTUBRO", "NOVEMBRO", "DEZEMBRO"
    ];

    const [ano, numero] = mes.split("-");

    return `${nomes[Number(numero) - 1]}/${ano.slice(-2)}`;
}


function pdfDiaSemana(data) {

    const [ano, mes, dia] = data.split("-").map(Number);

    const nomes = [
        "DOMINGO", "SEGUNDA", "TERÇA",
        "QUARTA", "QUINTA", "SEXTA", "SÁBADO"
    ];

    return nomes[
        new Date(ano, mes - 1, dia).getDay()
    ];
}


/*
=================================================
CORES DOS PORTEIROS
=================================================
*/

const PDF_CORES = [
    [146, 208, 80],
    [255, 102, 102],
    [102, 204, 255],
    [255, 204, 0],
    [180, 150, 220],
    [255, 153, 204],
    [153, 204, 204],
    [255, 178, 102],
    [192, 192, 192],
    [204, 255, 102],
    [102, 153, 204],
    [255, 153, 102]
];


function pdfCorPorteiro(id) {

    const texto = String(id);

    let hash = 0;

    for (let i = 0; i < texto.length; i++) {
        hash = (hash * 31 + texto.charCodeAt(i)) >>> 0;
    }

    return PDF_CORES[hash % PDF_CORES.length];
}


function pdfCorTexto(cor) {

    const brilho =
        (cor[0] * 299 +
         cor[1] * 587 +
         cor[2] * 114) / 1000;

    return brilho < 140
        ? [255, 255, 255]
        : [0, 0, 0];
}


/*
=================================================
CARREGAR ESCALAS
=================================================
*/

async function carregarEscalasMesPdf(mes, tipoEvento) {

    const resposta = await carregarAgendaSheets(mes);

    const dados = resposta.resultado ?? resposta;

    if (!Array.isArray(dados.eventos)) {
        throw new Error("Resposta inválida da agenda.");
    }

    const eventos = dados.eventos.filter(evento => {

        if (!pdfRegistroAtivo(evento)) return false;

        if (!String(evento.data).startsWith(mes + "-")) {
            return false;
        }

        if (tipoEvento === "extras") {
            return evento.tipo === "extra";
        }

        if (tipoEvento === "fixos") {
            return evento.tipo !== "extra";
        }

        return true;
    });

    const resultados = await Promise.all(
        eventos.map(async evento => {

            const respostaEscala =
                await carregarEscalaSheets(evento.id);

            const escala = respostaEscala.escala;

            if (!escala || !Array.isArray(escala.portas)) {
                return null;
            }

            return {
                evento,
                portas: escala.portas
            };
        })
    );

    return resultados
        .filter(Boolean)
        .sort((a, b) => {

            const chaveA =
                `${a.evento.data}T${a.evento.horario || "00:00"}`;

            const chaveB =
                `${b.evento.data}T${b.evento.horario || "00:00"}`;

            return chaveA.localeCompare(chaveB);
        });
}


/*
=================================================
GERAR PDF
=================================================
*/

async function gerarPdf(
    mes,
    grupo,
    portaSelecionada = "todas",
    tipoEvento = "todos"
) {

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
        alert("Selecione um mês válido.");
        return;
    }

    if (!["irmao", "irma", "ambos"].includes(grupo)) {
        alert("Selecione um grupo válido.");
        return;
    }

    if (!["todos", "fixos", "extras"].includes(tipoEvento)) {
        alert("Selecione um tipo de evento válido.");
        return;
    }

    const botao = document.querySelector(
        '#mesExportarPdf'
    )?.closest(".card-custom")?.querySelector("button");

    if (botao) {
        botao.disabled = true;
        botao.textContent = "Gerando PDF...";
    }

    try {

        if (!window.jspdf?.jsPDF) {
            throw new Error("Biblioteca jsPDF não carregada.");
        }

        const { jsPDF } = window.jspdf;

        /*
        =========================================
        CONSULTAR DADOS
        =========================================
        */

        const [escalas, porteiros, portas] =
            await Promise.all([
                carregarEscalasMesPdf(mes, tipoEvento),
                carregarPorteirosSheets(),
                carregarPortasSheets()
            ]);

        if (!Array.isArray(porteiros) || !Array.isArray(portas)) {
            throw new Error("Cadastros inválidos.");
        }

        /*
        =========================================
        DEFINIR GRUPOS
        =========================================
        */

        const grupoSelecionado = String(grupo).trim().toLowerCase();
            let grupos = [];
            if (grupoSelecionado === "irma") {
                grupos = ["irma"];
            } else if (grupoSelecionado === "irmao") {
                grupos = ["irmao"];
            } else if (grupoSelecionado === "ambos") {
                grupos = ["irma", "irmao"];
            } else {
                throw new Error("Grupo inválido para exportação.");
            }

        /*
        =========================================
        DEFINIR PORTAS
        =========================================
        */

        const portasSelecionadas = portas.filter(porta => {

            if (
                portaSelecionada !== "todas" &&
                !pdfIdIgual(porta.id, portaSelecionada)
            ) {
                return false;
            }

            if (!pdfRegistroAtivo(porta)) {
                return false;
            }

            const permitido = pdfNormalizarGrupo(
                porta.permitido
            );

            if (grupoSelecionado === "ambos") {
                return true;
            }

            if (
                ["ambos", "todos", "misto"].includes(permitido)
            ) {
                return true;
            }

            if (grupoSelecionado === "irma") {
                return ["irma", "irmas"].includes(permitido);
            }

            if (grupoSelecionado === "irmao") {
                return ["irmao", "irmaos"].includes(permitido);
            }

            return false;
        });
        

        if (!portasSelecionadas.length) {
            alert("Nenhuma porta encontrada.");
            return;
        }

        const colunas = grupos.flatMap(grupoAtual =>
            portasSelecionadas.map(porta => ({
                grupo: grupoAtual,
                porta: porta
            }))
    );

        


        /*
        =========================================
        PREPARAR LINHAS
        =========================================
        */

        const linhas = [];

        const estilosCelulas = {};

        escalas.forEach(registro => {

            const evento = registro.evento;

            const data = String(evento.data);

            const dia = data.slice(-2);

            const diaSemana = pdfDiaSemana(data);

            const nomeEvento = String(evento.nome || "");

            

            const pessoasPorColuna = colunas.map(coluna => {

                const escalaPorta = registro.portas.find(
                    item => pdfIdIgual(
                        item.portaId,
                        coluna.porta.id
                    )
                );

                if (!escalaPorta) return [];

                const ids = Array.isArray(escalaPorta.porteiros)
                    ? escalaPorta.porteiros
                    : [];

                return ids.map(id => {

                    return porteiros.find(p =>
                        pdfIdIgual(p.id, id) &&
                        pdfPorteiroPertenceGrupo(
                            p,
                            coluna.grupo
                        )
                    );

                }).filter(Boolean);

            });

            const quantidadeLinhas = Math.max(
                1,
                ...pessoasPorColuna.map(lista => lista.length)
            );

            for (
                let indice = 0;
                indice < quantidadeLinhas;
                indice++
            ) {

                const linha = [];

                

                linha.push(
                    indice === 0 ? diaSemana : ""
                );

                linha.push(
                    indice === 0 ? dia : ""
               );
               linha.push(
                indice === 0 ? nomeEvento : ""
                );
                linha.push(
                    indice === 0
                        ? String(evento.horario || "")
                        : ""
                );

               

                pessoasPorColuna.forEach(lista => {

                    const pessoa = lista[indice];

                    linha.push(
                        pessoa ? pessoa.nome : ""
                    );

                });

                const numeroLinha = linhas.length;

                pessoasPorColuna.forEach((lista, colunaIndex) => {

                    const pessoa = lista[indice];

                    if (!pessoa) return;

                    estilosCelulas[
                       `${numeroLinha}-${colunaIndex + 4}`
                    ] = {
                        cor: pdfCorPorteiro(pessoa.id)
                    };

                });

                linhas.push({
                    valores: linha,
                    evento: indice === 0 ? nomeEvento : "",
                    especial: evento.tipo === "extra"
                });

            }

        });

        if (!linhas.length) {
            alert("Nenhuma escala encontrada para os filtros selecionados.");
            return;
        }

        /*
        =========================================
        CRIAR PDF
        =========================================
        */

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        /*
        =========================================
        CABEÇALHO
        =========================================
        */

        pdf.setFont("helvetica", "bold");

        pdf.setFontSize(16);

        pdf.text(
            "ESCALA DE PORTEIROS",
            148.5,
            12,
            { align: "center" }
        );

        pdf.setFontSize(11);

        pdf.text(
            pdfNomeMes(mes),
            148.5,
            19,
            { align: "center" }
        );

        /*
        =========================================
        CABEÇALHOS DA TABELA
        =========================================
        */

        const cabecalho = [
            "DIA",
            "DATA",
            "EVENTO",
            "HORÁRIO",
            ...colunas.map(coluna => {

                const tituloGrupo =
                    coluna.grupo === "irma"
                        ? "IRMÃS"
                        : "IRMÃOS";

                return `${tituloGrupo}\n${coluna.porta.nome}`;

            })
        ];

        /*
        =========================================
        GERAR TABELA
        =========================================
        */

        pdf.autoTable({

            startY: 25,

            head: [cabecalho],

            body: linhas.map(linha => linha.valores),

            theme: "grid",

            margin: {
                left: 5,
                right: 5,
                bottom: 12
            },

            styles: {
                font: "helvetica",
                fontSize: 6.5,
                cellPadding: 1.5,
                halign: "center",
                valign: "middle",
                lineColor: [0, 0, 0],
                lineWidth: 0.15,
                textColor: [0, 0, 0],
                overflow: "linebreak"
            },
            columnStyles: {
                0: { cellWidth: 19 },
                1: { cellWidth: 12 },
                2: { cellWidth: 35 },
                3: { cellWidth: 16 }
            },

            headStyles: {
                fillColor: [230, 230, 230],
                textColor: [0, 0, 0],
                fontStyle: "bold",
                halign: "center"
            },

            didParseCell: function(data) {

                if (data.section !== "body") return;

                const chave =
                    `${data.row.index}-${data.column.index}`;

                const estilo = estilosCelulas[chave];

                if (estilo) {

                    data.cell.styles.fillColor = estilo.cor;

                    data.cell.styles.textColor =
                        pdfCorTexto(estilo.cor);

                    data.cell.styles.fontStyle = "bold";
                }

            

            },

            didDrawPage: function(data) {

                const pagina = pdf.internal.getCurrentPageInfo()
                    .pageNumber;

                pdf.setFontSize(8);

                pdf.setTextColor(100);

                pdf.text(
                    `Página ${pagina}`,
                    287,
                    204,
                    { align: "right" }
                );

                pdf.setTextColor(0);
            }

        });

        /*
        =========================================
        SALVAR
        =========================================
        */

        const [ano, mesNumero] = mes.split("-");
        const nomesMeses = [
            "Janeiro",
            "Fevereiro",
            "Março",
            "Abril",
            "Maio",
            "Junho",
            "Julho",
            "Agosto",
            "Setembro",
            "Outubro",
            "Novembro",
            "Dezembro"
        ];
        const nomeMes = nomesMeses[Number(mesNumero) - 1];
        const nomeGrupo = {
            irmao: "Irmaos",
            irma: "Irmas",
            ambos: "Ambos"
            }[grupo];

        const nomeArquivo = `escalas-${nomeMes}-${ano}-${nomeGrupo}.pdf`;
        pdf.save(nomeArquivo);

        if (typeof mostrarToast === "function") {
            mostrarToast("PDF gerado com sucesso.");
        }

    } catch (erro) {

        console.error("Erro ao gerar PDF:", erro);

        alert(
            "Erro ao gerar PDF: " + erro.message
        );

    } finally {

        if (botao) {

            botao.disabled = false;

            botao.innerHTML = `
                <i class="bi bi-file-earmark-arrow-down me-2"></i>
                Gerar PDF
            `;
        }

    }

}