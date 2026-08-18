/* =========================================================
   TITA PETCARE — ÁREA DE GESTÃO
========================================================= */

document.addEventListener("DOMContentLoaded", async () => {

    const bookingsList =
        document.getElementById("bookingsList");

    const totalBookings =
        document.getElementById("totalBookings");

    const pendingBookings =
        document.getElementById("pendingBookings");

    const confirmedBookings =
        document.getElementById("confirmedBookings");

    const cancelledBookings =
        document.getElementById("cancelledBookings");

    const statusFilter =
        document.getElementById("statusFilter");

    const searchInput =
        document.getElementById("searchInput");

    const resultsCount =
        document.getElementById("resultsCount");

    const refreshButton =
        document.getElementById("refreshButton");

    const logoutButton =
        document.getElementById("logoutButton");


    /* =====================================================
       AVISO DE MARCAÇÕES PENDENTES
    ===================================================== */

    const pendingAlert =
        document.getElementById("pendingAlert");

    const pendingAlertTitle =
        document.getElementById("pendingAlertTitle");

    const pendingAlertText =
        document.getElementById("pendingAlertText");


    /* =====================================================
       CALENDÁRIO
    ===================================================== */

    const calendarGrid =
        document.getElementById("calendarGrid");

    const calendarMonthLabel =
        document.getElementById("calendarMonthLabel");

    const previousMonth =
        document.getElementById("previousMonth");

    const todayMonth =
        document.getElementById("todayMonth");

    const nextMonth =
        document.getElementById("nextMonth");


    /* =====================================================
       MODAL
    ===================================================== */

    const editModal =
        document.getElementById("editModal");

    const editBookingForm =
        document.getElementById("editBookingForm");

    const closeEditModal =
        document.getElementById("closeEditModal");

    const cancelEditButton =
        document.getElementById("cancelEditButton");

    const editFormMessage =
        document.getElementById("editFormMessage");

    const editId =
        document.getElementById("editId");

    const editNome =
        document.getElementById("editNome");

    const editTelefone =
        document.getElementById("editTelefone");

    const editEmail =
        document.getElementById("editEmail");

    const editAnimalNome =
        document.getElementById("editAnimalNome");

    const editAnimalTipo =
        document.getElementById("editAnimalTipo");

    const editQuantidade =
        document.getElementById("editQuantidade");

    const editIdade =
        document.getElementById("editIdade");

    const editServico =
        document.getElementById("editServico");

    const editDataInicio =
        document.getElementById("editDataInicio");

    const editDataFim =
        document.getElementById("editDataFim");

    const editMensagem =
        document.getElementById("editMensagem");


    /* =====================================================
       ESTADO
    ===================================================== */

    let marcacoes = [];

    const hojeInicial =
        new Date();

    let calendarioAno =
        hojeInicial.getFullYear();

    let calendarioMes =
        hojeInicial.getMonth();


    /* =====================================================
       SISTEMA DE NOTIFICAÇÃO EM TEMPO REAL
    ===================================================== */

    let realtimeChannel = null;

    let notificacaoTimer = null;


    /* =====================================================
       SESSÃO
    ===================================================== */

    const {
        data: {
            session
        }
    } =
        await supabaseClient.auth.getSession();


    if (!session) {

        window.location.href =
            "login.html";

        return;

    }


    /* =====================================================
       LOGOUT
    ===================================================== */

    logoutButton.addEventListener(
        "click",
        async () => {

            if (realtimeChannel) {

                await supabaseClient
                    .removeChannel(
                        realtimeChannel
                    );

            }


            await supabaseClient.auth.signOut();

            window.location.href =
                "login.html";

        }
    );


    /* =====================================================
       ATUALIZAR
    ===================================================== */

    refreshButton.addEventListener(
        "click",
        async () => {

            refreshButton.disabled =
                true;

            refreshButton.textContent =
                "A atualizar...";


            await carregarMarcacoes();


            refreshButton.disabled =
                false;

            refreshButton.textContent =
                "↻ Atualizar";

        }
    );


    /* =====================================================
       CARREGAR MARCAÇÕES
    ===================================================== */

    async function carregarMarcacoes() {

        bookingsList.innerHTML = `
            <div class="loading-state">
                A carregar marcações...
            </div>
        `;


        const {
            data,
            error
        } =
            await supabaseClient
                .from("marcacoes")
                .select("*")
                .order(
                    "data_inicio",
                    {
                        ascending: true
                    }
                );


        if (error) {

            console.error(
                "Erro ao carregar marcações:",
                error
            );


            bookingsList.innerHTML = `
                <div class="error-state">
                    Não foi possível carregar as marcações.
                </div>
            `;


            resultsCount.textContent =
                "Erro ao carregar";


            if (pendingAlert) {

                pendingAlert.classList.remove(
                    "is-empty"
                );

                pendingAlertTitle.textContent =
                    "Não foi possível verificar as marcações";

                pendingAlertText.textContent =
                    "Tente atualizar a página novamente.";

            }


            return;

        }


        marcacoes =
            data || [];


        atualizarEstatisticas();

        atualizarAvisoPendentes();

        mostrarMarcacoes();

        renderizarCalendario();

    }


    /* =====================================================
       ESTATÍSTICAS
    ===================================================== */

    function atualizarEstatisticas() {

        const total =
            marcacoes.length;


        const pendentes =
            marcacoes.filter(
                item =>
                    item.estado === "pendente"
            ).length;


        const confirmadas =
            marcacoes.filter(
                item =>
                    item.estado === "confirmada"
            ).length;


        const canceladas =
            marcacoes.filter(
                item =>
                    item.estado === "cancelada"
            ).length;


        totalBookings.textContent =
            total;

        pendingBookings.textContent =
            pendentes;

        confirmedBookings.textContent =
            confirmadas;

        cancelledBookings.textContent =
            canceladas;

    }


    /* =====================================================
       AVISO DE PENDENTES
    ===================================================== */

    function atualizarAvisoPendentes() {

        if (
            !pendingAlert ||
            !pendingAlertTitle ||
            !pendingAlertText
        ) {

            return;

        }


        const pendentes =
            marcacoes.filter(
                item =>
                    item.estado === "pendente"
            );


        const quantidade =
            pendentes.length;


        if (quantidade === 0) {

            pendingAlert.classList.add(
                "is-empty"
            );


            pendingAlertTitle.textContent =
                "Tudo em dia";


            pendingAlertText.textContent =
                "Não existem marcações pendentes neste momento.";


            pendingAlert.setAttribute(
                "aria-disabled",
                "true"
            );


            return;

        }


        pendingAlert.classList.remove(
            "is-empty"
        );


        pendingAlert.removeAttribute(
            "aria-disabled"
        );


        if (quantidade === 1) {

            pendingAlertTitle.textContent =
                "Tem 1 marcação pendente";


            pendingAlertText.textContent =
                "Existe um pedido que aguarda confirmação.";

        } else {

            pendingAlertTitle.textContent =
                `Tem ${quantidade} marcações pendentes`;


            pendingAlertText.textContent =
                "Existem pedidos que aguardam confirmação.";

        }

    }


    /* =====================================================
       CLIQUE NA NOTIFICAÇÃO DE PENDENTES
    ===================================================== */

    if (pendingAlert) {

        pendingAlert.addEventListener(
            "click",
            () => {

                const quantidadePendentes =
                    marcacoes.filter(
                        item =>
                            item.estado === "pendente"
                    ).length;


                if (
                    quantidadePendentes === 0
                ) {

                    return;

                }


                statusFilter.value =
                    "pendente";


                searchInput.value =
                    "";


                mostrarMarcacoes();


                bookingsList.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }
        );


        pendingAlert.addEventListener(
            "keydown",
            event => {

                if (
                    event.key !== "Enter" &&
                    event.key !== " "
                ) {

                    return;

                }


                event.preventDefault();

                pendingAlert.click();

            }
        );

    }


    /* =====================================================
       NOTIFICAÇÃO DE NOVA MARCAÇÃO
    ===================================================== */

    function mostrarNotificacaoNovaMarcacao(
        marcacao
    ) {

        let notificacao =
            document.getElementById(
                "liveBookingNotification"
            );


        if (!notificacao) {

            notificacao =
                document.createElement(
                    "div"
                );

            notificacao.id =
                "liveBookingNotification";

            document.body.appendChild(
                notificacao
            );

        }


        const nome =
            escapeHTML(
                marcacao?.nome ||
                "Novo cliente"
            );


        const animal =
            escapeHTML(
                marcacao?.animal_nome ||
                "um animal"
            );


        notificacao.innerHTML = `

            <div
                style="
                    display:flex;
                    align-items:flex-start;
                    gap:14px;
                "
            >

                <div
                    style="
                        width:42px;
                        height:42px;
                        flex-shrink:0;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        border-radius:12px;
                        background:#fff4d8;
                        font-size:20px;
                    "
                >
                    🔔
                </div>


                <div
                    style="
                        flex:1;
                        min-width:0;
                    "
                >

                    <strong
                        style="
                            display:block;
                            margin-bottom:4px;
                            color:#27332c;
                            font-size:14px;
                        "
                    >
                        Nova marcação recebida
                    </strong>


                    <span
                        style="
                            display:block;
                            color:#68736c;
                            font-size:12px;
                            line-height:1.5;
                        "
                    >
                        ${nome} enviou uma nova
                        marcação para ${animal}.
                    </span>


                    <button
                        type="button"
                        id="liveBookingNotificationButton"
                        style="
                            margin-top:10px;
                            padding:7px 11px;
                            border:0;
                            border-radius:8px;
                            background:#3f5f4b;
                            color:#fff;
                            font-size:11px;
                            font-weight:600;
                            cursor:pointer;
                        "
                    >
                        Ver marcação →
                    </button>

                </div>


                <button
                    type="button"
                    id="closeLiveBookingNotification"
                    aria-label="Fechar notificação"
                    style="
                        width:28px;
                        height:28px;
                        flex-shrink:0;
                        border:0;
                        border-radius:50%;
                        background:#f3f1ed;
                        color:#555;
                        font-size:16px;
                        cursor:pointer;
                    "
                >
                    ×
                </button>

            </div>

        `;


        Object.assign(
            notificacao.style,
            {

                position:
                    "fixed",

                top:
                    "24px",

                right:
                    "24px",

                zIndex:
                    "5000",

                width:
                    "min(390px, calc(100vw - 30px))",

                padding:
                    "16px",

                border:
                    "1px solid #e2c27a",

                borderRadius:
                    "16px",

                background:
                    "#ffffff",

                boxShadow:
                    "0 18px 50px rgba(39, 51, 44, 0.18)",

                transform:
                    "translateY(-15px)",

                opacity:
                    "0",

                transition:
                    "opacity 0.25s ease, transform 0.25s ease"

            }
        );


        requestAnimationFrame(
            () => {

                notificacao.style.opacity =
                    "1";

                notificacao.style.transform =
                    "translateY(0)";

            }
        );


        const botaoVer =
            document.getElementById(
                "liveBookingNotificationButton"
            );


        const botaoFechar =
            document.getElementById(
                "closeLiveBookingNotification"
            );


        if (botaoVer) {

            botaoVer.addEventListener(
                "click",
                () => {

                    statusFilter.value =
                        "pendente";

                    searchInput.value =
                        "";

                    mostrarMarcacoes();

                    notificacao.remove();

                    bookingsList.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }
            );

        }


        if (botaoFechar) {

            botaoFechar.addEventListener(
                "click",
                () => {

                    notificacao.remove();

                }
            );

        }


        if (notificacaoTimer) {

            clearTimeout(
                notificacaoTimer
            );

        }


        notificacaoTimer =
            setTimeout(
                () => {

                    if (
                        notificacao &&
                        notificacao.parentNode
                    ) {

                        notificacao.remove();

                    }

                },
                10000
            );

    }


    /* =====================================================
       REALTIME — NOVAS MARCAÇÕES
    ===================================================== */

    function iniciarRealtime() {

        if (realtimeChannel) {

            return;

        }


        realtimeChannel =
            supabaseClient
                .channel(
                    "tita-petcare-marcacoes"
                )

                .on(
                    "postgres_changes",
                    {
                        event:
                            "INSERT",

                        schema:
                            "public",

                        table:
                            "marcacoes"
                    },

                    async payload => {

                        console.log(
                            "Nova marcação recebida em tempo real:",
                            payload
                        );


                        const novaMarcacao =
                            payload.new;


                        mostrarNotificacaoNovaMarcacao(
                            novaMarcacao
                        );


                        await carregarMarcacoes();

                    }
                )

                .on(
                    "postgres_changes",
                    {
                        event:
                            "UPDATE",

                        schema:
                            "public",

                        table:
                            "marcacoes"
                    },

                    async payload => {

                        console.log(
                            "Marcação atualizada em tempo real:",
                            payload
                        );


                        await carregarMarcacoes();

                    }
                )

                .on(
                    "postgres_changes",
                    {
                        event:
                            "DELETE",

                        schema:
                            "public",

                        table:
                            "marcacoes"
                    },

                    async payload => {

                        console.log(
                            "Marcação apagada em tempo real:",
                            payload
                        );


                        await carregarMarcacoes();

                    }
                )

                .subscribe(
                    status => {

                        console.log(
                            "Estado Realtime:",
                            status
                        );

                    }
                );

    }


    /* =====================================================
       CALENDÁRIO
    ===================================================== */

    function estaNoMesAtual() {

        const agora =
            new Date();


        return (
            calendarioAno ===
                agora.getFullYear()
            &&
            calendarioMes ===
                agora.getMonth()
        );

    }


    function renderizarCalendario() {

        if (
            !calendarGrid ||
            !calendarMonthLabel
        ) {

            return;

        }


        const primeiroDia =
            new Date(
                calendarioAno,
                calendarioMes,
                1
            );


        const ultimoDia =
            new Date(
                calendarioAno,
                calendarioMes + 1,
                0
            );


        const diasNoMes =
            ultimoDia.getDate();


        let primeiroDiaSemana =
            primeiroDia.getDay();


        primeiroDiaSemana =
            primeiroDiaSemana === 0
                ? 6
                : primeiroDiaSemana - 1;


        const nomeMes =
            primeiroDia.toLocaleDateString(
                "pt-PT",
                {
                    month: "long",
                    year: "numeric"
                }
            );


        calendarMonthLabel.textContent =
            capitalizar(
                nomeMes
            );


        if (todayMonth) {

            todayMonth.textContent =
                estaNoMesAtual()
                    ? "Este mês"
                    : "Voltar a hoje";

        }


        calendarGrid.innerHTML =
            "";


        for (
            let i = 0;
            i < primeiroDiaSemana;
            i++
        ) {

            const vazio =
                document.createElement(
                    "div"
                );


            vazio.className =
                "calendar-day empty";


            calendarGrid.appendChild(
                vazio
            );

        }


        for (
            let dia = 1;
            dia <= diasNoMes;
            dia++
        ) {

            const dataAtual =
                new Date(
                    calendarioAno,
                    calendarioMes,
                    dia
                );


            const dataString =
                formatarDataISO(
                    dataAtual
                );


            const diaElement =
                document.createElement(
                    "div"
                );


            diaElement.className =
                "calendar-day";


            const hoje =
                formatarDataISO(
                    new Date()
                );


            if (
                dataString ===
                hoje
            ) {

                diaElement.classList.add(
                    "today"
                );

            }


            diaElement.innerHTML = `
                <div class="calendar-day-number">
                    ${dia}
                </div>
            `;


            const reservasDoDia =
                obterReservasDoDia(
                    dataString
                );


            reservasDoDia
                .slice(0, 3)
                .forEach(
                    marcacao => {

                        const button =
                            document.createElement(
                                "button"
                            );


                        button.type =
                            "button";


                        button.className =
                            `calendar-booking ${obterClasseEstadoCalendario(
                                marcacao.estado
                            )}`;


                        button.textContent =
                            marcacao.animal_nome
                                ? `${marcacao.nome} · ${marcacao.animal_nome}`
                                : marcacao.nome;


                        button.title =
                            `${marcacao.nome} — ${formatarEstado(
                                marcacao.estado
                            )}`;


                        button.addEventListener(
                            "click",
                            () => {

                                abrirEdicao(
                                    marcacao.id
                                );

                            }
                        );


                        diaElement.appendChild(
                            button
                        );

                    }
                );


            if (
                reservasDoDia.length >
                3
            ) {

                const mais =
                    document.createElement(
                        "div"
                    );


                mais.className =
                    "calendar-more";


                mais.textContent =
                    `+ ${
                        reservasDoDia.length - 3
                    } mais`;


                diaElement.appendChild(
                    mais
                );

            }


            calendarGrid.appendChild(
                diaElement
            );

        }

    }


    function obterReservasDoDia(
        dataString
    ) {

        return marcacoes.filter(
            marcacao => {

                if (
                    !marcacao.data_inicio ||
                    !marcacao.data_fim
                ) {

                    return false;

                }


                return (
                    dataString >=
                        marcacao.data_inicio
                    &&
                    dataString <=
                        marcacao.data_fim
                );

            }
        );

    }


    /* =====================================================
       NAVEGAÇÃO DO CALENDÁRIO
    ===================================================== */

    previousMonth.addEventListener(
        "click",
        () => {

            calendarioMes--;


            if (
                calendarioMes < 0
            ) {

                calendarioMes = 11;

                calendarioAno--;

            }


            renderizarCalendario();

        }
    );


    nextMonth.addEventListener(
        "click",
        () => {

            calendarioMes++;


            if (
                calendarioMes > 11
            ) {

                calendarioMes = 0;

                calendarioAno++;

            }


            renderizarCalendario();

        }
    );


    todayMonth.addEventListener(
        "click",
        () => {

            const agora =
                new Date();


            calendarioAno =
                agora.getFullYear();


            calendarioMes =
                agora.getMonth();


            renderizarCalendario();

        }
    );


    /* =====================================================
       LISTA DE MARCAÇÕES
    ===================================================== */

    function mostrarMarcacoes() {

        const filtro =
            statusFilter.value;


        const pesquisa =
            searchInput.value
                .trim()
                .toLowerCase();


        let lista =
            [...marcacoes];


        if (
            filtro !==
            "todas"
        ) {

            lista =
                lista.filter(
                    item =>
                        item.estado ===
                        filtro
                );

        }


        if (
            pesquisa
        ) {

            lista =
                lista.filter(
                    item => {

                        const nome =
                            String(
                                item.nome || ""
                            ).toLowerCase();


                        const email =
                            String(
                                item.email || ""
                            ).toLowerCase();


                        const animal =
                            String(
                                item.animal_nome || ""
                            ).toLowerCase();


                        const telefone =
                            String(
                                item.telefone || ""
                            ).toLowerCase();


                        return (
                            nome.includes(
                                pesquisa
                            )
                            ||
                            email.includes(
                                pesquisa
                            )
                            ||
                            animal.includes(
                                pesquisa
                            )
                            ||
                            telefone.includes(
                                pesquisa
                            )
                        );

                    }
                );

        }


        const prioridade = {

            pendente: 0,

            confirmada: 1,

            cancelada: 2

        };


        lista.sort(
            (a, b) => {

                const estadoA =
                    a.estado ||
                    "pendente";


                const estadoB =
                    b.estado ||
                    "pendente";


                const prioridadeA =
                    prioridade[
                        estadoA
                    ] ?? 99;


                const prioridadeB =
                    prioridade[
                        estadoB
                    ] ?? 99;


                if (
                    prioridadeA !==
                    prioridadeB
                ) {

                    return (
                        prioridadeA -
                        prioridadeB
                    );

                }


                const dataA =
                    a.data_inicio
                        ? new Date(
                            `${a.data_inicio}T00:00:00`
                        ).getTime()
                        : Infinity;


                const dataB =
                    b.data_inicio
                        ? new Date(
                            `${b.data_inicio}T00:00:00`
                        ).getTime()
                        : Infinity;


                return (
                    dataA -
                    dataB
                );

            }
        );


        resultsCount.textContent =
            lista.length === 1
                ? "1 marcação encontrada"
                : `${lista.length} marcações encontradas`;


        if (
            lista.length === 0
        ) {

            bookingsList.innerHTML = `
                <div class="empty-state">
                    Não foram encontradas
                    marcações com estes critérios.
                </div>
            `;


            return;

        }


        bookingsList.innerHTML =
            lista
                .map(
                    criarCartaoMarcacao
                )
                .join("");


        adicionarEventos();

    }


    /* =====================================================
       CARTÃO DA RESERVA
    ===================================================== */

    function criarCartaoMarcacao(
        marcacao
    ) {

        const estado =
            marcacao.estado ||
            "pendente";


        const pendente =
            estado ===
            "pendente";


        return `

            <article
                class="booking-card ${
                    pendente
                        ? "pending-highlight"
                        : ""
                }"
            >

                <div class="booking-top">

                    <div>

                        <h2 class="booking-name">

                            ${escapeHTML(
                                marcacao.nome ||
                                ""
                            )}

                        </h2>


                        <p class="booking-email">

                            ${escapeHTML(
                                marcacao.email ||
                                ""
                            )}

                        </p>


                        ${
                            pendente
                                ? `
                                    <div
                                        class="pending-notice"
                                    >

                                        <span
                                            class="pending-dot"
                                        ></span>

                                        A aguardar confirmação

                                    </div>
                                `
                                : ""
                        }

                    </div>


                    <span
                        class="
                            booking-status
                            status-${escapeHTML(
                                estado
                            )}
                        "
                    >
                        ${formatarEstado(
                            estado
                        )}
                    </span>

                </div>


                <div class="booking-details">

                    <div class="booking-detail">

                        <strong>
                            Telefone
                        </strong>

                        <span>
                            ${escapeHTML(
                                marcacao.telefone ||
                                "-"
                            )}
                        </span>

                    </div>


                    <div class="booking-detail">

                        <strong>
                            Animal
                        </strong>

                        <span>

                            ${escapeHTML(
                                marcacao.animal_nome ||
                                "-"
                            )}

                            ${
                                marcacao.animal_tipo
                                    ? `
                                        (
                                        ${formatarTipoAnimal(
                                            marcacao.animal_tipo
                                        )}
                                        )
                                      `
                                    : ""
                            }

                        </span>

                    </div>


                    <div class="booking-detail">

                        <strong>
                            Quantidade
                        </strong>

                        <span>
                            ${escapeHTML(
                                String(
                                    marcacao.quantidade ||
                                    "-"
                                )
                            )}
                        </span>

                    </div>


                    <div class="booking-detail">

                        <strong>
                            Idade
                        </strong>

                        <span>
                            ${escapeHTML(
                                marcacao.idade ||
                                "-"
                            )}
                        </span>

                    </div>


                    <div class="booking-detail">

                        <strong>
                            Serviço
                        </strong>

                        <span>
                            ${formatarServico(
                                marcacao.servico
                            )}
                        </span>

                    </div>


                    <div class="booking-detail">

                        <strong>
                            Período
                        </strong>

                        <span>

                            ${formatarData(
                                marcacao.data_inicio
                            )}

                            →

                            ${formatarData(
                                marcacao.data_fim
                            )}

                        </span>

                    </div>

                </div>


                ${
                    marcacao.mensagem
                        ? `
                            <div
                                class="booking-message"
                            >

                                <strong>
                                    Observações
                                </strong>

                                <p>
                                    ${escapeHTML(
                                        marcacao.mensagem
                                    )}
                                </p>

                            </div>
                        `
                        : ""
                }


                <div class="booking-actions">

                    ${
                        estado !==
                        "confirmada"
                            ? `
                                <button
                                    type="button"
                                    class="confirm-button"
                                    data-action="confirmar"
                                    data-id="${escapeHTML(
                                        String(
                                            marcacao.id
                                        )
                                    )}"
                                >
                                    Confirmar
                                </button>
                            `
                            : ""
                    }


                    ${
                        estado !==
                        "cancelada"
                            ? `
                                <button
                                    type="button"
                                    class="cancel-button"
                                    data-action="cancelar"
                                    data-id="${escapeHTML(
                                        String(
                                            marcacao.id
                                        )
                                    )}"
                                >
                                    Cancelar
                                </button>
                            `
                            : ""
                    }


                    <button
                        type="button"
                        class="edit-button"
                        data-action="editar"
                        data-id="${escapeHTML(
                            String(
                                marcacao.id
                            )
                        )}"
                    >
                        Editar
                    </button>


                    <button
                        type="button"
                        class="delete-button"
                        data-action="apagar"
                        data-id="${escapeHTML(
                            String(
                                marcacao.id
                            )
                        )}"
                    >
                        Apagar
                    </button>

                </div>

            </article>

        `;

    }


    /* =====================================================
       EVENTOS
    ===================================================== */

    function adicionarEventos() {

        const botoes =
            bookingsList.querySelectorAll(
                "[data-action]"
            );


        botoes.forEach(
            botao => {

                botao.addEventListener(
                    "click",
                    async () => {

                        const id =
                            botao.dataset.id;


                        const action =
                            botao.dataset.action;


                        if (
                            action ===
                            "confirmar"
                        ) {

                            await alterarEstado(
                                id,
                                "confirmada"
                            );

                        }


                        if (
                            action ===
                            "cancelar"
                        ) {

                            await alterarEstado(
                                id,
                                "cancelada"
                            );

                        }


                        if (
                            action ===
                            "editar"
                        ) {

                            abrirEdicao(
                                id
                            );

                        }


                        if (
                            action ===
                            "apagar"
                        ) {

                            await apagarMarcacao(
                                id
                            );

                        }

                    }
                );

            }
        );

    }


    /* =====================================================
       EDITAR
    ===================================================== */

    function abrirEdicao(
        id
    ) {

        const marcacao =
            marcacoes.find(
                item =>
                    String(
                        item.id
                    ) ===
                    String(
                        id
                    )
            );


        if (
            !marcacao
        ) {

            return;

        }


        editId.value =
            marcacao.id ||
            "";

        editNome.value =
            marcacao.nome ||
            "";

        editTelefone.value =
            marcacao.telefone ||
            "";

        editEmail.value =
            marcacao.email ||
            "";

        editAnimalNome.value =
            marcacao.animal_nome ||
            "";

        editAnimalTipo.value =
            marcacao.animal_tipo ||
            "outro";

        editQuantidade.value =
            marcacao.quantidade ||
            "1";

        editIdade.value =
            marcacao.idade ||
            "";

        editServico.value =
            marcacao.servico ||
            "outro";

        editDataInicio.value =
            marcacao.data_inicio ||
            "";

        editDataFim.value =
            marcacao.data_fim ||
            "";

        editMensagem.value =
            marcacao.mensagem ||
            "";


        limparMensagem();


        editModal.classList.add(
            "is-open"
        );


        editModal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.style.overflow =
            "hidden";

    }


    /* =====================================================
       FECHAR EDIÇÃO
    ===================================================== */

    function fecharEdicao() {

        editModal.classList.remove(
            "is-open"
        );


        editModal.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.style.overflow =
            "";


        limparMensagem();

    }


    closeEditModal.addEventListener(
        "click",
        fecharEdicao
    );


    cancelEditButton.addEventListener(
        "click",
        fecharEdicao
    );


    editModal.addEventListener(
        "click",
        event => {

            if (
                event.target.hasAttribute(
                    "data-close-modal"
                )
            ) {

                fecharEdicao();

            }

        }
    );


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
                &&
                editModal.classList.contains(
                    "is-open"
                )
            ) {

                fecharEdicao();

            }

        }
    );


    /* =====================================================
       GUARDAR EDIÇÃO
    ===================================================== */

    editBookingForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            if (
                editDataFim.value <
                editDataInicio.value
            ) {

                mostrarMensagem(
                    "A data de fim não pode ser anterior à data de início.",
                    "error"
                );

                return;

            }


            const saveButton =
                editBookingForm.querySelector(
                    ".edit-save-button"
                );


            saveButton.disabled =
                true;

            saveButton.textContent =
                "A guardar...";


            const {
                error
            } =
                await supabaseClient
                    .from(
                        "marcacoes"
                    )
                    .update({

                        nome:
                            editNome.value.trim(),

                        telefone:
                            editTelefone.value.trim(),

                        email:
                            editEmail.value.trim(),

                        animal_nome:
                            editAnimalNome.value.trim(),

                        animal_tipo:
                            editAnimalTipo.value,

                        quantidade:
                            editQuantidade.value,

                        idade:
                            editIdade.value.trim()
                            || null,

                        servico:
                            editServico.value,

                        data_inicio:
                            editDataInicio.value,

                        data_fim:
                            editDataFim.value,

                        mensagem:
                            editMensagem.value.trim()
                            || null

                    })
                    .eq(
                        "id",
                        editId.value
                    );


            if (
                error
            ) {

                console.error(
                    "Erro ao editar:",
                    error
                );


                mostrarMensagem(
                    "Não foi possível guardar as alterações.",
                    "error"
                );


                saveButton.disabled =
                    false;

                saveButton.textContent =
                    "Guardar alterações";

                return;

            }


            mostrarMensagem(
                "Alterações guardadas com sucesso.",
                "success"
            );


            await carregarMarcacoes();


            saveButton.disabled =
                false;

            saveButton.textContent =
                "Guardar alterações";


            setTimeout(
                fecharEdicao,
                700
            );

        }
    );


    /* =====================================================
       ALTERAR ESTADO
    ===================================================== */

    async function alterarEstado(
        id,
        novoEstado
    ) {

        const confirmacao =
            confirm(
                `Tem a certeza de que pretende marcar esta reserva como "${formatarEstado(novoEstado)}"?`
            );


        if (
            !confirmacao
        ) {

            return;

        }


        const {
            error
        } =
            await supabaseClient
                .from(
                    "marcacoes"
                )
                .update({
                    estado:
                        novoEstado
                })
                .eq(
                    "id",
                    id
                );


        if (
            error
        ) {

            console.error(
                "Erro ao alterar estado:",
                error
            );


            alert(
                "Não foi possível alterar a marcação."
            );


            return;

        }


        await carregarMarcacoes();

    }


    /* =====================================================
       APAGAR
    ===================================================== */

    async function apagarMarcacao(
        id
    ) {

        const confirmacao =
            confirm(
                "Tem a certeza de que pretende apagar esta marcação?"
            );


        if (
            !confirmacao
        ) {

            return;

        }


        const {
            error
        } =
            await supabaseClient
                .from(
                    "marcacoes"
                )
                .delete()
                .eq(
                    "id",
                    id
                );


        if (
            error
        ) {

            console.error(
                "Erro ao apagar:",
                error
            );


            alert(
                "Não foi possível apagar a marcação."
            );


            return;

        }


        await carregarMarcacoes();

    }


    /* =====================================================
       MENSAGENS
    ===================================================== */

    function mostrarMensagem(
        texto,
        tipo
    ) {

        editFormMessage.textContent =
            texto;


        editFormMessage.className =
            `edit-form-message show ${tipo}`;

    }


    function limparMensagem() {

        editFormMessage.textContent =
            "";


        editFormMessage.className =
            "edit-form-message";

    }


    /* =====================================================
       FORMATAÇÃO
    ===================================================== */

    function formatarData(
        data
    ) {

        if (
            !data
        ) {

            return "-";

        }


        return new Date(
            `${data}T00:00:00`
        ).toLocaleDateString(
            "pt-PT"
        );

    }


    function formatarDataISO(
        data
    ) {

        const ano =
            data.getFullYear();


        const mes =
            String(
                data.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const dia =
            String(
                data.getDate()
            ).padStart(
                2,
                "0"
            );


        return `${ano}-${mes}-${dia}`;

    }


    function formatarEstado(
        estado
    ) {

        const estados = {

            pendente:
                "Pendente",

            confirmada:
                "Confirmada",

            cancelada:
                "Cancelada"

        };


        return (
            estados[estado] ||
            estado
        );

    }


    function obterClasseEstadoCalendario(
        estado
    ) {

        const classes = {

            pendente:
                "pending",

            confirmada:
                "confirmed",

            cancelada:
                "cancelled"

        };


        return (
            classes[estado] ||
            "pending"
        );

    }


    function formatarTipoAnimal(
        tipo
    ) {

        const tipos = {

            cao:
                "Cão",

            gato:
                "Gato",

            outro:
                "Outro"

        };


        return (
            tipos[tipo] ||
            tipo
        );

    }


    function formatarServico(
        servico
    ) {

        const servicos = {

            "pet-sitting":
                "Pet Sitting",

            passeios:
                "Passeios",

            visitas:
                "Visitas ao domicílio",

            companhia:
                "Companhia e cuidados",

            outro:
                "Outro"

        };


        return escapeHTML(
            servicos[servico] ||
            servico ||
            "-"
        );

    }


    function capitalizar(
        texto
    ) {

        if (
            !texto
        ) {

            return "";

        }


        return (
            texto.charAt(0).toUpperCase() +
            texto.slice(1)
        );

    }


    /* =====================================================
       SEGURANÇA HTML
    ===================================================== */

    function escapeHTML(
        value
    ) {

        return String(
            value
        )

            .replaceAll(
                "&",
                "&amp;"
            )

            .replaceAll(
                "<",
                "&lt;"
            )

            .replaceAll(
                ">",
                "&gt;"
            )

            .replaceAll(
                '"',
                "&quot;"
            )

            .replaceAll(
                "'",
                "&#039;"
            );

    }


    /* =====================================================
       FILTROS
    ===================================================== */

    statusFilter.addEventListener(
        "change",
        mostrarMarcacoes
    );


    searchInput.addEventListener(
        "input",
        mostrarMarcacoes
    );


    /* =====================================================
       INICIAR
    ===================================================== */

    await carregarMarcacoes();

    iniciarRealtime();


});