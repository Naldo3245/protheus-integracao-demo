// pages/advpl.jsx
  import Layout from "../components/Layout";

  const advplCode = `/* ================================================================== */
/*  Função:   API_CreateOrder                                         */
/*  Objetivo: Receber pedido externo em JSON e gravar no Protheus     */
/* ================================================================== */
User Function API_CreateOrder()
    Local cBody       := FWGetRequestBody()   // JSON recebido
    Local oJson       := JsonObject():New()
    Local cExtId      := ""
    Local cCli        := ""
    Local aItems      := {}
    Local cIntOrderId := ""

    // Tenta parsear o JSON
    If !oJson:FromJson(cBody)
        Return FWSetResponse(400, '{"status":"ERROR","message":"JSON inválido"}')
    EndIf

    cExtId := oJson:Get("externalOrderId")
    cCli   := oJson:Get("customerCode")
    aItems := oJson:Get("items")

    // 1) Valida cliente (tabela SA1)
    DbSelectArea("SA1")
    DbSetOrder(1)
    If !DbSeek(cCli)
        Return FWSetResponse(400, '{"status":"ERROR","message":"Cliente não encontrado"}')
    EndIf

    // 2) Cria cabeçalho do pedido (SC5)
    DbSelectArea("SC5")
    RecLock("SC5", .T.)
    SC5->C5_FILIAL   := xFilial("SC5")
    SC5->C5_NUM      := GetNextOrder()     // Função que gera número interno
    SC5->C5_CLIENTE  := cCli
    SC5->C5_TIPO     := "N"
    SC5->C5_XSTATUS  := "RECEBIDO"        // Status inicial de integração
    SC5->C5_XEXTID   := cExtId            // Guarda ID externo
    MsUnlock()

    cIntOrderId := SC5->C5_NUM

    // 3) Inclui itens (SC6)
    DbSelectArea("SC6")
    AEval(aItems, {|oItem|
        Local cProd  := oItem:Get("productCode")
        Local nQtde  := oItem:Get("quantity")
        Local nPre   := oItem:Get("unitPrice")

        RecLock("SC6", .T.)
        SC6->C6_FILIAL  := xFilial("SC6")
        SC6->C6_NUM     := cIntOrderId
        SC6->C6_PRODUTO := cProd
        SC6->C6_QTDVEN  := nQtde
        SC6->C6_PRCVEN  := nPre
        MsUnlock()
    })

    // 4) Retorna resposta
    Return FWSetResponse(201, ;
        '{"status":"OK","internalOrderId":"' + cIntOrderId + '","initialStatus":"RECEBIDO"}' )

Return`;

  export default function AdvplPage() {
    return (
      <Layout>
        <h1 className="page-title">Exemplo de Código ADVPL</h1>
        <p className="page-subtitle">
          Exemplo conceitual de rotina ADVPL equivalente à API REST simulada neste projeto.
          O objetivo é demonstrar entendimento de fluxo, tabelas e integração.
        </p>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-tag">Protheus · ADVPL</div>
              <div className="card-title">API_CreateOrder()</div>
            </div>
          </div>
          <div className="card-body">
            <pre>{advplCode}</pre>

            <p className="section-text">
              Este código é conceitual, mas segue o padrão utilizado em projetos reais de
              integração com Protheus: leitura de JSON, validação de cliente, gravação em
              SC5/SC6 e retorno de um identificador interno do pedido.
            </p>
          </div>
        </div>
      </Layout>
    );
  }
